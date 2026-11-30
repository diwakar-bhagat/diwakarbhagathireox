import { test } from "node:test";
import assert from "node:assert/strict";
import User from "./user.model.js";
import { FREE_INTERVIEWS_ON_SIGNUP, freeInterviewsLeft } from "../services/entitlement.service.js";

test("a new account gets exactly FREE_INTERVIEWS_ON_SIGNUP free interviews", () => {
  const user = new User({ name: "a", email: "a@b.co" });
  assert.equal(freeInterviewsLeft(user), FREE_INTERVIEWS_ON_SIGNUP);
});

test("a new account has no recorded starts", () => {
  assert.deepEqual([...new User({ name: "a", email: "a@b.co" }).recentStarts], []);
});
