import { test } from "node:test";
import assert from "node:assert/strict";
import { darshanStatus, daysBetween } from "../lib/darshan.ts";

const ist = (t: string) => darshanStatus(new Date(`2026-12-28T${t}:00+05:30`));

test("darshan status follows India time through the day", () => {
  assert.deepEqual(ist("05:00"), { open: false, label: "Closed now, opens at 6:30 AM" });
  assert.deepEqual(ist("06:30"), { open: true, label: "Open for darshan until 12:30 PM" });
  assert.equal(ist("12:29").open, true);
  assert.deepEqual(ist("12:30"), { open: false, label: "Closed now, opens at 5:30 PM" });
  assert.deepEqual(ist("20:29"), { open: true, label: "Open for darshan until 8:30 PM" });
  assert.deepEqual(ist("20:30"), { open: false, label: "Closed now, opens tomorrow at 6:30 AM" });
  assert.equal(ist("00:10").label, "Closed now, opens at 6:30 AM");
});

test("daysBetween counts across a year end", () => {
  assert.equal(daysBetween("2026-12-28", "2027-01-11"), 14);
  assert.equal(daysBetween("2027-01-11", "2027-01-11"), 0);
});
