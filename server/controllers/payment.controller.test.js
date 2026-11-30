import { test, mock, afterEach } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

process.env.RAZORPAY_KEY_ID = "rzp_test_dummy";
process.env.RAZORPAY_KEY_SECRET = "test-secret";

const { verifyPayment } = await import("./payment.controller.js");
const Payment = (await import("../models/payment.model.js")).default;
const User = (await import("../models/user.model.js")).default;

afterEach(() => mock.restoreAll());

const signedBody = () => {
  const order = "order_1";
  const payment = "pay_1";
  const signature = crypto.createHmac("sha256", "test-secret").update(`${order}|${payment}`).digest("hex");
  return { razorpay_order_id: order, razorpay_payment_id: payment, razorpay_signature: signature };
};

const capture = () => {
  const res = { statusCode: 200, body: null };
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.body = b; return res; };
  return res;
};

test("verify after the webhook already granted the pass still returns the signed-in user", async () => {
  mock.method(Payment, "findOne", async () => ({ status: "paid", userId: "u1" }));
  mock.method(User, "findById", async () => new User({ name: "A", email: "a@b.co", passType: "day", passExpiresAt: new Date(Date.now() + 3600_000) }));
  const res = capture();
  await verifyPayment({ userId: "u1", body: signedBody() }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.user.email, "a@b.co");
  assert.equal(res.body.user.entitlement.passType, "day");
});

test("confirming a pre-pass credit payment sends the update as an allowed pipeline", async () => {
  mock.method(Payment, "findOne", async () => ({ _id: "p1", status: "created", userId: "u1", credits: 150 }));
  mock.method(Payment, "findOneAndUpdate", async () => ({ _id: "p1" }));
  const grant = mock.method(User, "findByIdAndUpdate", async () => new User({ name: "A", email: "a@b.co" }));
  const res = capture();
  await verifyPayment({ userId: "u1", body: signedBody() }, res);
  assert.equal(res.statusCode, 200);
  const [, update, options] = grant.mock.calls[0].arguments;
  assert.ok(Array.isArray(update));
  assert.equal(options.updatePipeline, true);
});

test("confirming a pass payment is a plain update", async () => {
  mock.method(Payment, "findOne", async () => ({ _id: "p1", status: "created", userId: "u1", passType: "week" }));
  mock.method(Payment, "findOneAndUpdate", async () => ({ _id: "p1" }));
  const grant = mock.method(User, "findByIdAndUpdate", async () => new User({ name: "A", email: "a@b.co" }));
  await verifyPayment({ userId: "u1", body: signedBody() }, capture());
  const [, update, options] = grant.mock.calls[0].arguments;
  assert.equal(update.$set.passType, "week");
  assert.equal(options.updatePipeline, false);
});
