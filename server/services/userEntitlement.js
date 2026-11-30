import Interview from "../models/interview.model.js";
import { describeEntitlement } from "./entitlement.service.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function countInterviewsStartedSince(userId, since) {
  return Interview.countDocuments({ userId, createdAt: { $gte: since } });
}

export async function loadEntitlement(user, now = new Date()) {
  const started = await countInterviewsStartedSince(user._id, new Date(now.getTime() - DAY_MS));
  return describeEntitlement(user, now, started);
}

// The user document as the client expects it, plus what they may start now.
export async function userWithEntitlement(user, now = new Date()) {
  return { ...user.toObject(), entitlement: await loadEntitlement(user, now) };
}
