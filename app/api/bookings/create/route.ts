import { NextResponse } from "next/server";
import { adminDb, FieldValue, isAdminConfigured } from "@/lib/firebaseAdmin";
import { generateBookingId } from "@/lib/bookingId";
import { createOrder, isRazorpayConfigured, razorpayKeyId, RazorpayError } from "@/lib/razorpay";
import { ALL_SEVAS } from "@/lib/sevaData";
import { isValidIndianPhone, normalizePhone } from "@/lib/utils";
import { check, clientIp, tooManyRequests } from "@/lib/rateLimit";
import { isBot } from "@/lib/honeypot";
import { cleanSankalpa, offersSankalpa } from "@/lib/sankalpa";

/**
 * Create a *pending* booking and the Razorpay order the devotee pays it with.
 *
 * Nothing here proves a payment happened. The booking flips to `success` only
 * once Razorpay's signature checks out — in /api/razorpay/verify when the
 * checkout returns, or in /api/razorpay/webhook if the tab was closed first.
 *
 * The order's amount is fixed here from the temple's own prices, so the
 * browser has no way to pay less than the sevas cost.
 */

type SevaLine = { sevaId: string; name: string; price: number };

type CreateBody = {
  userName?: string;
  phone?: string;
  email?: string;
  sevaIds?: string[];
  eventDate?: string;
  nakshatra?: unknown;
  rashi?: unknown;
  gotra?: unknown;
};

const MAX_SEVAS_PER_BOOKING = 20;

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

/** Furthest date a seva may be booked for. */
function maxEventDateISO() {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return date.toISOString().split("T")[0];
}

/**
 * Each call writes a Firestore document, so an unthrottled loop is both a bill
 * and a mess for whoever reconciles bookings that morning. Six in ten minutes
 * is generous for a devotee booking sevas and useless for a script.
 */
const RATE_LIMIT = 6;
const RATE_WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: Request) {
  const limit = await check(`booking-create:${clientIp(req)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!limit.ok) {
    return tooManyRequests(
      limit,
      "Too many booking attempts from this device. Please wait a few minutes and try again."
    );
  }

  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      {
        error: "Online payment is not set up for this temple yet.",
        reason: "payments_not_configured",
        detail: "NEXT_PUBLIC_RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set on the server.",
      },
      { status: 503 }
    );
  }

  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error: "Bookings cannot be saved right now.",
        reason: "admin_not_configured",
        detail: "FIREBASE_SERVICE_ACCOUNT is not set on the server.",
      },
      { status: 503 }
    );
  }

  let body: CreateBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body", reason: "bad_json" }, { status: 400 });
  }

  if (isBot(body)) {
    return NextResponse.json({ error: "Could not start. Please try again.", reason: "rejected" }, { status: 400 });
  }

  // Cap every free-text field before it reaches Firestore. Without this a
  // caller can post a megabyte name and have it stored, rendered in the admin
  // table and pasted into a WhatsApp message.
  const userName = (body.userName || "").trim().slice(0, 80);
  const email = (body.email || "").trim().slice(0, 120);
  const eventDate = (body.eventDate || "").trim();
  const sevaIds = (Array.isArray(body.sevaIds) ? body.sevaIds : [])
    .filter((id): id is string => typeof id === "string")
    .map((id) => id.trim().slice(0, 64));

  if (!userName || !body.phone || !eventDate || sevaIds.length === 0) {
    return NextResponse.json(
      { error: "Please fill in your name, mobile number, date and at least one seva.", reason: "incomplete" },
      { status: 400 }
    );
  }

  if (sevaIds.length > MAX_SEVAS_PER_BOOKING) {
    return NextResponse.json(
      { error: "Too many sevas in one booking.", reason: "too_many_sevas" },
      { status: 400 }
    );
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json(
      { error: "That email address doesn't look right.", reason: "bad_email" },
      { status: 400 }
    );
  }

  if (typeof body.phone !== "string" || !isValidIndianPhone(body.phone)) {
    return NextResponse.json(
      { error: "Please enter a valid 10-digit mobile number.", reason: "bad_phone" },
      { status: 400 }
    );
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || eventDate < todayISO()) {
    return NextResponse.json(
      { error: "Please choose a date that is not in the past.", reason: "bad_date" },
      { status: 400 }
    );
  }

  // A seva a year out is a data-entry slip, not a booking.
  if (eventDate > maxEventDateISO()) {
    return NextResponse.json(
      { error: "Sevas can be booked up to one year ahead.", reason: "date_too_far" },
      { status: 400 }
    );
  }

  try {
    const db = adminDb();

    // Prices are resolved here, never taken from the browser — the amount on
    // the Razorpay order is what the devotee actually gets charged.
    const resolved = await resolveSevas(db, sevaIds);
    if ("error" in resolved) {
      return NextResponse.json({ error: resolved.error, reason: resolved.reason }, { status: 400 });
    }

    const sevas = resolved.sevas;
    const totalAmount = sevas.reduce((sum, s) => sum + s.price, 0);

    // Razorpay rejects orders under 100 paise.
    if (totalAmount < 1) {
      return NextResponse.json(
        { error: "This offering has no payable amount.", reason: "zero_amount" },
        { status: 400 }
      );
    }

    // Only stored for bookings that actually offered the fields.
    const sankalpa = offersSankalpa(sevas) ? cleanSankalpa(body) : { nakshatra: "", rashi: "", gotra: "" };

    const bookingId = generateBookingId();
    // The document id is chosen up front so the order's notes can carry it —
    // that is how the webhook finds this booking without a query.
    const ref = db.collection("bookings").doc();
    const order = await createOrder({
      amount: totalAmount,
      bookingId,
      notes: { bookingId, bookingDocId: ref.id },
    });

    const booking = {
      bookingId,
      userName,
      phone: normalizePhone(body.phone),
      email,
      sevas,
      totalAmount,
      bookingDate: todayISO(),
      eventDate,
      ...(sankalpa.nakshatra && { nakshatra: sankalpa.nakshatra }),
      ...(sankalpa.rashi && { rashi: sankalpa.rashi }),
      ...(sankalpa.gotra && { gotra: sankalpa.gotra }),
      paymentStatus: "pending" as const,
      paymentMethod: "razorpay" as const,
      razorpayOrderId: order.id,
      source: "checkout" as const,
      createdAt: FieldValue.serverTimestamp(),
    };

    await ref.set(booking);

    return NextResponse.json({
      ok: true,
      id: ref.id,
      bookingId,
      totalAmount,
      sevas,
      razorpayOrderId: order.id,
      razorpayKeyId: razorpayKeyId(),
    });
  } catch (err) {
    if (err instanceof RazorpayError) {
      // A 401 means Razorpay rejected the key pair itself — the most common
      // reason checkout never opens, so name it rather than "try again".
      console.error("Razorpay order creation failed:", err.statusCode, err.message);
      return NextResponse.json(
        {
          error: "Could not start the payment. Please try again in a moment.",
          reason: err.statusCode === 401 ? "razorpay_auth_failed" : "razorpay_error",
        },
        { status: 502 }
      );
    }
    console.error("Failed to create pending booking:", err);
    return NextResponse.json(
      { error: "Could not start the booking. Please try again.", reason: "write_failed" },
      { status: 500 }
    );
  }
}

type ResolveResult = { sevas: SevaLine[] } | { error: string; reason: string };

/**
 * Turn the ids the browser sent into priced seva lines using the temple's own
 * data: the Firestore `sevas` collection first, then the static board in
 * lib/sevaData.ts. Also rejects anything closed or fully booked, so a stale tab
 * cannot book a seva that has since filled up.
 *
 * The Firestore reads are issued together rather than one per loop iteration —
 * a 10-seva basket used to cost 10 sequential round trips before the devotee
 * could pay.
 */
async function resolveSevas(
  db: FirebaseFirestore.Firestore,
  sevaIds: string[]
): Promise<ResolveResult> {
  const unique = Array.from(new Set(sevaIds));
  const snaps = await Promise.all(
    unique.map((id) => db.collection("sevas").doc(id).get())
  );

  const lines: SevaLine[] = [];

  for (let i = 0; i < unique.length; i++) {
    const id = unique[i];
    const snap = snaps[i];

    if (snap.exists) {
      const data = snap.data() as {
        name?: string;
        price?: number;
        isActive?: boolean;
        maxBookings?: number;
        currentBookings?: number;
      };

      if (data.isActive === false) {
        return { error: `"${data.name || id}" is not available right now.`, reason: "seva_inactive" };
      }

      if (data.maxBookings && data.maxBookings > 0 && (data.currentBookings || 0) >= data.maxBookings) {
        return { error: `"${data.name || id}" is fully booked.`, reason: "seva_full" };
      }

      const price = Number(data.price);
      if (!Number.isFinite(price) || price < 0) {
        return { error: `"${data.name || id}" has no valid price set.`, reason: "seva_bad_price" };
      }

      lines.push({ sevaId: id, name: data.name || id, price });
      continue;
    }

    const staticSeva = ALL_SEVAS.find((s) => s.id === id);
    if (!staticSeva) {
      return { error: "One of the selected sevas is no longer available.", reason: "unknown_seva" };
    }

    lines.push({ sevaId: id, name: staticSeva.nameEn, price: staticSeva.price });
  }

  return { sevas: lines };
}
