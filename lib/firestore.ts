"use client";
/**
 * Firestore helper functions for all collections.
 * Wrapped in try-catch for stability and detailed logging.
 */
import {
  collection,
  addDoc,
  getDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Seva {
  id?: string;
  name: string;
  description: string;
  price: number;
  type: "basic" | "special";
  /** Special seva only — ISO date string (YYYY-MM-DD) */
  availableFrom?: string;
  availableTo?: string;
  /** The actual date the seva takes place */
  eventDate?: string;
  /** Whether the seva is shown at all */
  isActive?: boolean;
  /** Maximum number of bookings allowed (0 or undefined = unlimited) */
  maxBookings?: number;
  /** Current count of successful bookings */
  currentBookings?: number;
}

export interface BookingSeva {
  sevaId: string;
  name: string;
  price: number;
}

export interface Booking {
  id?: string;
  bookingId: string;
  userName: string;
  phone: string;
  email?: string;
  sevas: BookingSeva[];
  /** Optional sankalpa details, offered for sevas of ₹1,000 and above. */
  nakshatra?: string;
  rashi?: string;
  gotra?: string;
  totalAmount: number;
  /** Date the user submitted the booking (today's date) */
  bookingDate: string;
  /** Primary event date (usually from the first seva or user-chosen) */
  eventDate: string;
  paymentStatus: "pending" | "success" | "failed";
  /**
   * How the devotee paid. "upi-manual" is legacy: bookings from the old
   * pay-by-UPI-link flow, which was replaced by Razorpay Checkout.
   */
  paymentMethod?: "razorpay" | "upi-manual";
  /** Set when the booking is created; the order the devotee pays. */
  razorpayOrderId?: string;
  /** Set when Razorpay's signature for that order has been verified. */
  razorpayPaymentId?: string;
  /**
   * The reference an ADMIN matched against the temple's bank statement, for a
   * booking marked paid by hand. This is a verified one; it goes on the receipt.
   */
  upiRef?: string;
  /**
   * Legacy, from the old pay-by-UPI-link flow; nothing writes the next three
   * any more. The reference the DEVOTEE typed on the pay screen. An unverified claim —
   * anyone can type twelve digits — kept in its own field so it can never be
   * mistaken for `upiRef` above. It exists to make an admin's reconciliation
   * quick, not to stand in for it.
   */
  devoteeUpiRef?: string;
  /** When the devotee said they had paid on the old pay screen. */
  devoteeMarkedPaidAt?: Timestamp;
  /**
   * True when the devotee confirmed payment without a reference number. The
   * temple must then match the credit by amount and timing alone, so these
   * are worth checking first.
   */
  needsManualMatch?: boolean;
  confirmedBy?: string;
  confirmedAt?: Timestamp;
  createdAt?: Timestamp;
}

export interface Announcement {
  id?: string;
  title: string;
  description: string;
  date: Timestamp | string;
  createdAt?: Timestamp;
}

export interface GalleryImage {
  id?: string;
  imageUrl: string;
  uploadedAt?: Timestamp;
}

// ─── Live subscriptions ───────────────────────────────────────────────────────

/**
 * Real-time reads, used by every page that displays temple content.
 *
 * These exist because the one-shot getters below only run on mount: a price
 * edited in /admin did not reach a devotee with the page already open, and did
 * not reach anyone at all until their next full page load. A temple changing a
 * seva fee expects the website to say so, not to say so eventually.
 *
 * Each returns its unsubscribe function — call it from the effect's cleanup or
 * the listener outlives the component.
 *
 * Sorting is done here rather than with orderBy() on purpose. Firestore's
 * orderBy silently EXCLUDES documents missing the field, so a seva or photo
 * saved without a timestamp would be invisible rather than merely last.
 */
function byTimestampDesc<T>(field: keyof T) {
  const millis = (row: T) => {
    const value = row[field] as Timestamp | undefined;
    return value?.toMillis?.() ?? 0;
  };
  return (a: T, b: T) => millis(b) - millis(a);
}

/** Live list of sevas. Returns an unsubscribe function. */
export function subscribeSevas(onData: (sevas: Seva[]) => void): () => void {
  return onSnapshot(
    collection(db, "sevas"),
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Seva))),
    (error) => console.error("Firestore Error (subscribeSevas):", error)
  );
}

/** Live list of announcements, newest first. Returns an unsubscribe function. */
export function subscribeAnnouncements(
  onData: (items: Announcement[]) => void
): () => void {
  return onSnapshot(
    collection(db, "announcements"),
    (snap) =>
      onData(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() } as Announcement))
          .sort(byTimestampDesc<Announcement>("createdAt"))
      ),
    (error) => console.error("Firestore Error (subscribeAnnouncements):", error)
  );
}

/** Live gallery, newest first. Returns an unsubscribe function. */
export function subscribeGalleryImages(
  onData: (images: GalleryImage[]) => void
): () => void {
  return onSnapshot(
    collection(db, "gallery"),
    (snap) =>
      onData(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() } as GalleryImage))
          .sort(byTimestampDesc<GalleryImage>("uploadedAt"))
      ),
    (error) => console.error("Firestore Error (subscribeGalleryImages):", error)
  );
}

// ─── Admins ───────────────────────────────────────────────────────────────────

/**
 * Is this email a temple admin?
 *
 * Looks up /admins/{email} by document id — the same shape firestore.rules
 * checks with exists(). The old version queried an `email` *field* instead,
 * so the UI could admit someone the rules would then reject on every write.
 */
export async function verifyAdmin(email: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, "admins", email));
    return snap.exists();
  } catch (error) {
    console.error("Firestore Error (verifyAdmin):", error);
    return false;
  }
}

// ─── Sevas ────────────────────────────────────────────────────────────────────

export async function getSevas(): Promise<Seva[]> {
  try {
    const snap = await getDocs(collection(db, "sevas"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Seva));
  } catch (error) {
    console.error("Firestore Error (getSevas):", error);
    return [];
  }
}

export async function addSeva(seva: Omit<Seva, "id">) {
  try {
    return await addDoc(collection(db, "sevas"), seva);
  } catch (error) {
    console.error("Firestore Error (addSeva):", error);
    throw error;
  }
}

export async function updateSeva(id: string, data: Partial<Seva>) {
  try {
    return await updateDoc(doc(db, "sevas", id), data);
  } catch (error) {
    console.error("Firestore Error (updateSeva):", error);
    throw error;
  }
}

export async function deleteSeva(id: string) {
  try {
    return await deleteDoc(doc(db, "sevas", id));
  } catch (error) {
    console.error("Firestore Error (deleteSeva):", error);
    throw error;
  }
}

// ─── Availability Logic ───────────────────────────────────────────────────────

export type SevaAvailability = "open" | "upcoming" | "closed" | "inactive" | "basic" | "full";

export function getSevaAvailability(seva: Seva): SevaAvailability {
  if (seva.isActive === false) return "inactive";

  // Check booking limit first
  if (seva.maxBookings && seva.maxBookings > 0) {
    const current = seva.currentBookings || 0;
    if (current >= seva.maxBookings) return "full";
  }

  if (seva.type === "basic") return "basic";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (seva.availableFrom) {
    const from = new Date(seva.availableFrom);
    if (today < from) return "upcoming";
  }
  if (seva.availableTo) {
    const to = new Date(seva.availableTo);
    to.setHours(23, 59, 59, 999);
    if (today > to) return "closed";
  }
  return "open";
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

// Bookings are created only on the server, using the Admin SDK. There is
// deliberately no client-side booking writer here — firestore.rules denies
// client writes to `bookings`.
//
// One route creates them: /api/bookings/create, which records the booking as
// `pending` alongside a Razorpay order. It turns `success` only when Razorpay's
// signature checks out, in /api/razorpay/verify or the webhook.

/** What /api/bookings/create hands back so the devotee can pay. */
export interface BookingOrder {
  id: string;
  bookingId: string;
  totalAmount: number;
  sevas: BookingSeva[];
  razorpayOrderId: string;
  /** The public half of the key pair, for Razorpay Checkout. */
  razorpayKeyId: string;
}

/**
 * Create a pending booking and the Razorpay order to pay it with.
 *
 * The booking is not paid at this point — that is decided server-side from
 * Razorpay's signature, never by this browser.
 */
export async function createBooking(payload: {
  userName: string;
  phone: string;
  email?: string;
  sevaIds: string[];
  eventDate: string;
  nakshatra?: string;
  rashi?: string;
  gotra?: string;
  /** Spam trap — see lib/honeypot.ts. */
  leaveBlank?: string;
}): Promise<BookingOrder> {
  const res = await fetch("/api/bookings/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const result = (await res.json().catch(() => ({}))) as {
    reason?: string;
    error?: string;
    detail?: string;
  };

  if (!res.ok) {
    // The server is not misbehaving here — it is telling us the temple has not
    // finished setting up. The devotee gets a clear message either way, so
    // logging it as an error only trips Next's red dev overlay over a
    // configuration gap. The detail is what actually names the missing
    // variable, so log that rather than an object the overlay renders as "{}".
    if (result.reason === "payments_not_configured" || result.reason === "admin_not_configured") {
      console.warn(
        `Booking unavailable — ${result.detail ?? result.reason}. ` +
          "See the System Health panel in /admin."
      );
      throw new Error(
        "Online booking isn't switched on yet. Please contact the temple office to book this seva."
      );
    }

    if (result.reason === "rate_limited") {
      throw new Error(result.error || "Too many attempts. Please wait a few minutes and try again.");
    }

    console.error(
      `Booking creation failed (HTTP ${res.status}): ${result.reason ?? "unknown"} — ${
        result.error ?? "no message"
      }`
    );
    throw new Error(result.error || "Could not start the booking. Please try again.");
  }

  return result as unknown as BookingOrder;
}

/**
 * Hand Razorpay's checkout response to the server, which checks the signature
 * and marks the booking paid. Throws if the payment could not be confirmed.
 */
export async function verifyPayment(payload: {
  id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<void> {
  const res = await fetch("/api/razorpay/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const result = (await res.json().catch(() => ({}))) as { error?: string; reason?: string };
    console.error(`Payment verification failed (HTTP ${res.status}): ${result.reason ?? "unknown"}`);
    throw new Error(result.error || "Your payment could not be confirmed yet.");
  }
}

/**
 * How long an unpaid booking counts as "awaiting payment". Every checkout a
 * devotee opens and closes leaves a pending booking behind; after this long
 * nobody is coming back to pay it, so the admin stops being asked about it.
 */
export const ABANDON_AFTER_MS = 2 * 60 * 60 * 1000;

/**
 * Pending, and old enough that nobody is coming back to pay it.
 *
 * Display-only on purpose: the booking stays `pending` in the database, so a
 * payment that does arrive late (the webhook) still confirms it normally.
 */
export function isAbandoned(b: Pick<Booking, "paymentStatus" | "createdAt" | "bookingDate">, now = Date.now()): boolean {
  if (b.paymentStatus !== "pending") return false;
  const created = b.createdAt?.toMillis?.();
  if (created) return now - created > ABANDON_AFTER_MS;
  // Very old records may lack createdAt; anything from before today qualifies.
  return Boolean(b.bookingDate) && b.bookingDate < new Date(now).toISOString().split("T")[0];
}

export async function getBookings(): Promise<Booking[]> {
  try {
    // Read unordered and sort here rather than with orderBy("createdAt").
    // Firestore's orderBy silently EXCLUDES documents that lack the field, so
    // any booking written before createdAt existed — or by a path that forgot
    // it — simply never appeared in the admin dashboard. A missing timestamp
    // should make a booking sort last, not make it invisible.
    const snap = await getDocs(collection(db, "bookings"));
    const bookings = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Booking));

    return bookings.sort((a, b) => {
      const at = a.createdAt?.toMillis?.() ?? 0;
      const bt = b.createdAt?.toMillis?.() ?? 0;
      if (at !== bt) return bt - at;
      // Same (or missing) timestamp: fall back to the booking date so the order
      // is at least stable between loads.
      return (b.bookingDate || "").localeCompare(a.bookingDate || "");
    });
  } catch (error) {
    console.error("Firestore Error (getBookings):", error);
    return [];
  }
}

/**
 * Find a devotee's bookings by booking id or phone number.
 *
 * Goes through /api/bookings/lookup rather than querying Firestore directly:
 * security rules can't scope a public read to "only rows matching my own
 * phone number", so the lookup has to happen on the server.
 */
export async function findBookings(queryStr: string): Promise<Booking[]> {
  try {
    const res = await fetch("/api/bookings/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: queryStr }),
    });

    const result = await res.json().catch(() => ({}));

    if (!res.ok) {
      console.error("Booking lookup failed:", result);
      throw new Error(result?.error || "Could not search bookings right now.");
    }

    return (result.bookings || []) as Booking[];
  } catch (error) {
    console.error("Error (findBookings):", error);
    throw error;
  }
}

// ─── Announcements ────────────────────────────────────────────────────────────

export async function getAnnouncements(): Promise<Announcement[]> {
  try {
    const q = query(collection(db, "announcements"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Announcement));
  } catch (error) {
    console.error("Firestore Error (getAnnouncements):", error);
    return [];
  }
}

export async function addAnnouncement(a: Omit<Announcement, "id">) {
  try {
    return await addDoc(collection(db, "announcements"), {
      ...a,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Firestore Error (addAnnouncement):", error);
    throw error;
  }
}

export async function updateAnnouncement(id: string, data: Partial<Announcement>) {
  try {
    return await updateDoc(doc(db, "announcements", id), data);
  } catch (error) {
    console.error("Firestore Error (updateAnnouncement):", error);
    throw error;
  }
}

export async function deleteAnnouncement(id: string) {
  try {
    return await deleteDoc(doc(db, "announcements", id));
  } catch (error) {
    console.error("Firestore Error (deleteAnnouncement):", error);
    throw error;
  }
}

// ─── Gallery ──────────────────────────────────────────────────────────────────

export async function getGalleryImages(): Promise<GalleryImage[]> {
  try {
    const q = query(collection(db, "gallery"), orderBy("uploadedAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as GalleryImage));
  } catch (error) {
    console.error("Firestore Error (getGalleryImages):", error);
    return [];
  }
}

export async function addGalleryImage(imageUrl: string) {
  try {
    return await addDoc(collection(db, "gallery"), {
      imageUrl,
      uploadedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Firestore Error (addGalleryImage):", error);
    throw error;
  }
}

export async function deleteGalleryImage(id: string) {
  try {
    return await deleteDoc(doc(db, "gallery", id));
  } catch (error) {
    console.error("Firestore Error (deleteGalleryImage):", error);
    throw error;
  }
}

// Seva booking counters are incremented server-side in /api/bookings/confirm
// with FieldValue.increment(), so a devotee's browser can never inflate them.

// ─── Donations ────────────────────────────────────────────────────────────────

/** What /api/donations/create hands back so the donor can pay. */
export interface DonationOrder {
  id: string;
  donationId: string;
  amount: number;
  purpose: string;
  razorpayOrderId: string;
  razorpayKeyId: string;
}

async function postJson<T>(url: string, payload: unknown, fallback: string): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = (await res.json().catch(() => ({}))) as { error?: string; reason?: string };
  if (!res.ok) {
    console.warn(`${url} failed (HTTP ${res.status}): ${result.reason ?? "unknown"}`);
    throw new Error(result.error || fallback);
  }
  return result as T;
}

export function createDonation(payload: {
  donorName: string;
  phone: string;
  email?: string;
  amount: number;
  purpose: string;
  /** Spam trap — see lib/honeypot.ts. */
  leaveBlank?: string;
}): Promise<DonationOrder> {
  return postJson("/api/donations/create", payload, "Could not start the donation. Please try again.");
}

export async function verifyDonation(payload: {
  id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<void> {
  await postJson("/api/donations/verify", payload, "Your donation could not be confirmed yet.");
}
