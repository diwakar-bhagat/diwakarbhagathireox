// Single source of truth for what a user may start and what a purchase grants.
// Pure functions: controllers load the user, call these, and persist `update`.

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export const PASSES = {
  day: { amount: 99, durationMs: DAY_MS, label: "Day pass" },
  week: { amount: 499, durationMs: 7 * DAY_MS, label: "Week pass" },
  month: { amount: 999, durationMs: 30 * DAY_MS, label: "Month pass" },
};

export const FREE_INTERVIEWS_ON_SIGNUP = 2;
export const DAILY_INTERVIEW_CAP = 10;
export const LEGACY_CREDITS_PER_INTERVIEW = 50;

export class EntitlementError extends Error {
  constructor(code) {
    super(code);
    this.name = "EntitlementError";
    this.code = code;
  }
}

const hasStoredFreeCount = (user) => typeof user?.freeInterviewsLeft === "number";

// Users created before passes have only credits; convert those once.
export function freeInterviewsLeft(user) {
  if (hasStoredFreeCount(user)) return user.freeInterviewsLeft;
  return Math.floor((Number(user?.credits) || 0) / LEGACY_CREDITS_PER_INTERVIEW);
}

export function hasActivePass(user, now) {
  return Boolean(user?.passExpiresAt) && new Date(user.passExpiresAt).getTime() > now.getTime();
}

export function describeEntitlement(user, now, startedLast24h) {
  const onPass = hasActivePass(user, now);
  const free = freeInterviewsLeft(user);
  const dailyRemaining = onPass ? Math.max(0, DAILY_INTERVIEW_CAP - startedLast24h) : null;

  let reason = null;
  if (onPass && dailyRemaining === 0) reason = "DAILY_CAP";
  if (!onPass && free <= 0) reason = "NO_ENTITLEMENT";

  return {
    passType: onPass ? user.passType : null,
    passExpiresAt: onPass ? new Date(user.passExpiresAt) : null,
    freeInterviewsLeft: free,
    dailyRemaining,
    canStart: reason === null,
    reason,
  };
}

export function consumeInterview(user, now, startedLast24h) {
  const { canStart, reason, passType, freeInterviewsLeft: free } = describeEntitlement(user, now, startedLast24h);
  if (!canStart) throw new EntitlementError(reason);

  if (passType) {
    return { source: "pass", update: hasStoredFreeCount(user) ? {} : { freeInterviewsLeft: free }, expect: null };
  }
  // `expect` is a compare-and-set condition: two concurrent starts can't both spend the last free interview.
  const expect = hasStoredFreeCount(user) ? { freeInterviewsLeft: free } : { freeInterviewsLeft: { $exists: false } };
  return { source: "free", update: { freeInterviewsLeft: free - 1 }, expect };
}

export function grantPass(passType, now) {
  const pass = PASSES[passType];
  if (!pass) throw new Error(`Unknown pass type: ${passType}`);
  return { passType, passExpiresAt: new Date(now.getTime() + pass.durationMs) };
}

export function listPlans() {
  return Object.entries(PASSES).map(([id, p]) => ({ id, label: p.label, amount: p.amount, durationMs: p.durationMs }));
}

// Payments made before passes carry credits; newer ones carry a passType.
// A credit payment confirmed after the user migrated must also add free
// interviews, or the money is lost; unmigrated users convert on first read.
export function passGrantUpdate(payment, now) {
  if (payment?.passType) return { $set: grantPass(payment.passType, now) };
  const credits = Number(payment?.credits) || 0;
  return [
    {
      $set: {
        credits: { $add: [{ $ifNull: ["$credits", 0] }, credits] },
        freeInterviewsLeft: {
          $cond: [
            { $eq: [{ $type: "$freeInterviewsLeft" }, "missing"] },
            "$$REMOVE",
            { $add: ["$freeInterviewsLeft", Math.floor(credits / LEGACY_CREDITS_PER_INTERVIEW)] },
          ],
        },
      },
    },
  ];
}

const ENTITLEMENT_MESSAGES = {
  NO_ENTITLEMENT: "You've used your free interviews. Get a pass to keep practising.",
  DAILY_CAP: `You've started ${DAILY_INTERVIEW_CAP} interviews in the last 24 hours. You can start another once the oldest is 24 hours old.`,
};

export function entitlementErrorResponse(error) {
  return { status: 402, body: { error: error.code, message: ENTITLEMENT_MESSAGES[error.code] } };
}
