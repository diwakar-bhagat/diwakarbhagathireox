import User from "../models/user.model.js";
import { describeEntitlement, consumeInterview, EntitlementError } from "./entitlement.service.js";

const DAY_MS = 24 * 60 * 60 * 1000;

// Starts are recorded on the user, not counted from interview documents:
// deleting an interview must not give back a place under the daily cap.
function startsInLastDay(user, now) {
  return (user?.recentStarts ?? [])
    .map((d) => new Date(d))
    .filter((d) => now.getTime() - d.getTime() < DAY_MS);
}

export async function loadEntitlement(user, now = new Date()) {
  return describeEntitlement(user, now, startsInLastDay(user, now).length);
}

// The user document as the client expects it, plus what they may start now.
export async function userWithEntitlement(user, now = new Date()) {
  return { ...user.toObject(), entitlement: await loadEntitlement(user, now) };
}

// Spends one interview for `user`. Throws EntitlementError if they can't start one.
// Returns `revert` to undo the spend if the interview fails to save.
export async function spendInterview(user, now = new Date()) {
  const recent = startsInLastDay(user, now);
  const { source, update, expect } = consumeInterview(user, now, recent.length);
  const set = { ...update, recentStarts: [...recent, now] };

  const previousFree = user.freeInterviewsLeft;
  const previousStarts = [...(user.recentStarts ?? [])];
  const result = await User.updateOne({ _id: user._id, ...(expect ?? {}) }, { $set: set });
  if (expect && result.modifiedCount === 0) throw new EntitlementError("NO_ENTITLEMENT");
  Object.assign(user, set);

  const restore = previousFree === undefined
    ? { $set: { recentStarts: previousStarts }, $unset: { freeInterviewsLeft: 1 } }
    : { $set: { freeInterviewsLeft: previousFree, recentStarts: previousStarts } };
  return { source, revert: () => User.updateOne({ _id: user._id }, restore) };
}
