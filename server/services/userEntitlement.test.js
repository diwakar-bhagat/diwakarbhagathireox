import { test, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import User from "../models/user.model.js";
import { spendInterview, loadEntitlement } from "./userEntitlement.js";
import { EntitlementError } from "./entitlement.service.js";

const now = new Date("2026-12-01T10:00:00Z");
const HOUR = 60 * 60 * 1000;
const onPass = (recentStarts) => ({
  _id: "u1",
  passType: "day",
  passExpiresAt: new Date(now.getTime() + HOUR),
  freeInterviewsLeft: 2,
  recentStarts,
});

afterEach(() => mock.restoreAll());

test("each start is recorded on the user, so deleting the interview can't reset the cap", async () => {
  const update = mock.method(User, "updateOne", async () => ({ modifiedCount: 1 }));
  const old = new Date(now.getTime() - 25 * HOUR);
  const user = onPass([old, new Date(now.getTime() - HOUR)]);
  await spendInterview(user, now);
  const [, set] = update.mock.calls[0].arguments;
  assert.deepEqual(set.$set.recentStarts, [new Date(now.getTime() - HOUR), now]);
});

test("the 11th start in 24 hours on a pass is refused without a database count", async () => {
  mock.method(User, "updateOne", async () => ({ modifiedCount: 1 }));
  const ten = Array.from({ length: 10 }, (_, i) => new Date(now.getTime() - (i + 1) * 60_000));
  await assert.rejects(spendInterview(onPass(ten), now), (e) => e instanceof EntitlementError && e.code === "DAILY_CAP");
});

test("a free interview already spent by a concurrent start is refused", async () => {
  mock.method(User, "updateOne", async () => ({ modifiedCount: 0 }));
  await assert.rejects(
    spendInterview({ _id: "u1", freeInterviewsLeft: 1, recentStarts: [] }, now),
    (e) => e instanceof EntitlementError && e.code === "NO_ENTITLEMENT",
  );
});

test("revert restores the free count and the recorded starts", async () => {
  const update = mock.method(User, "updateOne", async () => ({ modifiedCount: 1 }));
  const before = [new Date(now.getTime() - HOUR)];
  const spent = await spendInterview({ _id: "u1", freeInterviewsLeft: 1, recentStarts: before }, now);
  await spent.revert();
  const [, restore] = update.mock.calls[1].arguments;
  assert.deepEqual(restore.$set, { freeInterviewsLeft: 1, recentStarts: before });
});

test("entitlement uses the recorded starts", async () => {
  const nine = Array.from({ length: 9 }, (_, i) => new Date(now.getTime() - (i + 1) * 60_000));
  const e = await loadEntitlement(onPass(nine), now);
  assert.equal(e.dailyRemaining, 1);
});
