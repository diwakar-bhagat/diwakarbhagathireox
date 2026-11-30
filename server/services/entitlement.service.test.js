import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PASSES,
  FREE_INTERVIEWS_ON_SIGNUP,
  DAILY_INTERVIEW_CAP,
  freeInterviewsLeft,
  hasActivePass,
  describeEntitlement,
  consumeInterview,
  grantPass,
  listPlans,
  EntitlementError,
  passGrantUpdate,
  entitlementErrorResponse,
} from "./entitlement.service.js";

const now = new Date("2026-12-01T10:00:00Z");
const HOUR = 60 * 60 * 1000;
const activePass = { passType: "day", passExpiresAt: new Date(now.getTime() + HOUR), freeInterviewsLeft: 2 };

test("constants match the pricing decision", () => {
  assert.equal(FREE_INTERVIEWS_ON_SIGNUP, 2);
  assert.equal(DAILY_INTERVIEW_CAP, 10);
  assert.equal(PASSES.week.durationMs, 7 * 24 * HOUR);
});

test("an active pass starts an interview from the pass", () => {
  const r = consumeInterview(activePass, now, 0);
  assert.equal(r.source, "pass");
  assert.deepEqual(r.update, {});
});

test("a pass expired by 1 ms falls back to free interviews", () => {
  const user = { passType: "day", passExpiresAt: new Date(now.getTime() - 1), freeInterviewsLeft: 1 };
  assert.equal(hasActivePass(user, now), false);
  const r = consumeInterview(user, now, 0);
  assert.equal(r.source, "free");
  assert.deepEqual(r.update, { freeInterviewsLeft: 0 });
});

test("no pass and no free interviews is refused", () => {
  assert.throws(
    () => consumeInterview({ freeInterviewsLeft: 0 }, now, 0),
    (e) => e instanceof EntitlementError && e.code === "NO_ENTITLEMENT",
  );
});

test("the daily cap applies while on a pass", () => {
  assert.throws(
    () => consumeInterview(activePass, now, 10),
    (e) => e instanceof EntitlementError && e.code === "DAILY_CAP",
  );
  assert.equal(consumeInterview(activePass, now, 9).source, "pass");
});

test("legacy credits convert to free interviews at 50 each", () => {
  assert.equal(freeInterviewsLeft({ credits: 100 }), 2);
  assert.equal(freeInterviewsLeft({ credits: 350 }), 7);
  assert.equal(freeInterviewsLeft({ credits: 49 }), 0);
  assert.equal(freeInterviewsLeft({ freeInterviewsLeft: 0, credits: 100 }), 0);
});

test("a legacy user's first free interview persists the migrated count", () => {
  const r = consumeInterview({ credits: 100 }, now, 0);
  assert.deepEqual(r.update, { freeInterviewsLeft: 1 });
});

test("a legacy user starting on a pass gets their free count persisted unchanged", () => {
  const r = consumeInterview({ credits: 100, passType: "day", passExpiresAt: activePass.passExpiresAt }, now, 0);
  assert.equal(r.source, "pass");
  assert.deepEqual(r.update, { freeInterviewsLeft: 2 });
});

test("grantPass starts now and lasts the pass length", () => {
  assert.deepEqual(grantPass("week", now), {
    passType: "week",
    passExpiresAt: new Date(now.getTime() + 7 * 24 * HOUR),
  });
  assert.throws(() => grantPass("year", now));
});

test("listPlans is day, week, month with their prices", () => {
  const plans = listPlans();
  assert.deepEqual(plans.map((p) => p.id), ["day", "week", "month"]);
  assert.deepEqual(plans.map((p) => p.amount), [99, 499, 999]);
});

test("describeEntitlement for a free user", () => {
  assert.deepEqual(describeEntitlement({ credits: 100 }, now, 0), {
    passType: null,
    passExpiresAt: null,
    freeInterviewsLeft: 2,
    dailyRemaining: null,
    canStart: true,
    reason: null,
  });
});

test("describeEntitlement on a pass at the cap", () => {
  const d = describeEntitlement(activePass, now, 10);
  assert.equal(d.passType, "day");
  assert.equal(d.dailyRemaining, 0);
  assert.equal(d.canStart, false);
  assert.equal(d.reason, "DAILY_CAP");
});

test("describeEntitlement hides an expired pass", () => {
  const d = describeEntitlement({ passType: "day", passExpiresAt: new Date(now.getTime() - 1), freeInterviewsLeft: 0 }, now, 0);
  assert.equal(d.passType, null);
  assert.equal(d.canStart, false);
  assert.equal(d.reason, "NO_ENTITLEMENT");
});

test("a pass payment grants the pass from now", () => {
  assert.deepEqual(passGrantUpdate({ passType: "day" }, now), {
    $set: { passType: "day", passExpiresAt: new Date(now.getTime() + 24 * HOUR) },
  });
});

test("a payment made before passes adds credits, and free interviews for already-migrated users", () => {
  assert.deepEqual(passGrantUpdate({ credits: 150 }, now), [
    {
      $set: {
        credits: { $add: [{ $ifNull: ["$credits", 0] }, 150] },
        freeInterviewsLeft: {
          $cond: [
            { $eq: [{ $type: "$freeInterviewsLeft" }, "missing"] },
            "$$REMOVE",
            { $add: ["$freeInterviewsLeft", 3] },
          ],
        },
      },
    },
  ]);
});

test("no entitlement maps to a 402 that points at passes", () => {
  assert.deepEqual(entitlementErrorResponse(new EntitlementError("NO_ENTITLEMENT")), {
    status: 402,
    body: { error: "NO_ENTITLEMENT", message: "You've used your free interviews. Get a pass to keep practising." },
  });
});

test("the daily cap maps to a 402 that names the cap", () => {
  assert.deepEqual(entitlementErrorResponse(new EntitlementError("DAILY_CAP")), {
    status: 402,
    body: {
      error: "DAILY_CAP",
      message: "You've started 10 interviews in the last 24 hours. You can start another once the oldest is 24 hours old.",
    },
  });
});

test("a free interview only writes if the count is still what was read", () => {
  assert.deepEqual(consumeInterview({ freeInterviewsLeft: 1 }, now, 0).expect, { freeInterviewsLeft: 1 });
  assert.deepEqual(consumeInterview({ credits: 100 }, now, 0).expect, { freeInterviewsLeft: { $exists: false } });
});

test("a pass interview has no write condition", () => {
  assert.equal(consumeInterview(activePass, now, 0).expect, null);
});
