import Interview from "../models/interview.model.js";
import User from "../models/user.model.js";
import { describeEntitlement, consumeInterview, EntitlementError } from "./entitlement.service.js";

const DAY_MS = 24 * 60 * 60 * 1000;

// "Started" means the interview consumed a pass or free interview (chargedAt is set then).
export async function countInterviewsStartedSince(userId, since) {
  return Interview.countDocuments({ userId, chargedAt: { $gte: since } });
}

export async function loadEntitlement(user, now = new Date()) {
  const started = await countInterviewsStartedSince(user._id, new Date(now.getTime() - DAY_MS));
  return describeEntitlement(user, now, started);
}

// The user document as the client expects it, plus what they may start now.
export async function userWithEntitlement(user, now = new Date()) {
  return { ...user.toObject(), entitlement: await loadEntitlement(user, now) };
}

// Spends one interview for `user`. Throws EntitlementError if they can't start one.
// Returns `revert` to undo the spend if the interview fails to save.
export async function spendInterview(user, now = new Date()) {
  const started = await countInterviewsStartedSince(user._id, new Date(now.getTime() - DAY_MS));
  const { source, update, expect } = consumeInterview(user, now, started);
  if (!Object.keys(update).length) return { source, revert: async () => {} };

  const previous = user.freeInterviewsLeft;
  const result = await User.updateOne({ _id: user._id, ...(expect ?? {}) }, { $set: update });
  if (expect && result.modifiedCount === 0) throw new EntitlementError("NO_ENTITLEMENT");
  user.freeInterviewsLeft = update.freeInterviewsLeft;

  const restore = previous === undefined
    ? { $unset: { freeInterviewsLeft: 1 } }
    : { $set: { freeInterviewsLeft: previous } };
  return { source, revert: () => User.updateOne({ _id: user._id }, restore) };
}
