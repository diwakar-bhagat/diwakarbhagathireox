import assert from "node:assert/strict";

function world(answers, over = {}) {
  const sent = [];
  const waits = [];
  const saved = new Map();
  const options = {
    send: async (event) => {
      sent.push(event.id);
      await null;
      const next = answers.length > 1 ? answers.shift() : answers[0];
      if (next instanceof Error) throw next;
      return next;
    },
    sleep: async (ms) => void waits.push(ms),
    store: { get: async (id) => structuredClone(saved.get(id)), set: async (id, value) => void saved.set(id, structuredClone(value)) },
    maxAttempts: 4,
    baseDelayMs: 100,
    ...over,
  };
  return { sent, waits, options };
}
const ok = { status: 200 };
const down = { status: 503 };

const checks = [
  {
    name: "Any 2xx status counts as delivered",
    run: async ({ createDelivery }) => {
      const w = world([{ status: 204 }]);
      assert.deepEqual(await createDelivery(w.options)({ id: "a" }), { state: "delivered", attempts: 1 });
    },
  },
  {
    name: "A network error is retried, a 400 is not",
    run: async ({ createDelivery }) => {
      const flaky = world([new Error("socket closed"), ok]);
      assert.deepEqual(await createDelivery(flaky.options)({ id: "a" }), { state: "delivered", attempts: 2 });
      const refused = world([{ status: 400 }]);
      assert.deepEqual(await createDelivery(refused.options)({ id: "a" }), { state: "failed", attempts: 1 });
      assert.deepEqual(refused.waits, []);
    },
  },
  {
    name: "Waits double, and a 429 can set its own wait",
    run: async ({ createDelivery }) => {
      const w = world([down, down, down, ok]);
      await createDelivery(w.options)({ id: "a" });
      assert.deepEqual(w.waits, [100, 200, 400]);
      const limited = world([{ status: 429, retryAfterMs: 950 }, ok]);
      await createDelivery(limited.options)({ id: "a" });
      assert.deepEqual(limited.waits, [950]);
    },
  },
  {
    name: "Stops at the attempt limit without a last wait",
    run: async ({ createDelivery }) => {
      const w = world([down]);
      assert.deepEqual(await createDelivery(w.options)({ id: "a" }), { state: "failed", attempts: 4 });
      assert.equal(w.sent.length, 4);
      assert.equal(w.waits.length, 3);
    },
  },
  {
    name: "A delivered event isn't sent again after a restart",
    run: async ({ createDelivery }) => {
      const w = world([ok]);
      await createDelivery(w.options)({ id: "a" });
      const again = await createDelivery(w.options)({ id: "a" });
      assert.equal(again.state, "delivered");
      assert.equal(w.sent.length, 1);
    },
  },
  {
    name: "Two calls at the same time send once",
    run: async ({ createDelivery }) => {
      const w = world([down, ok]);
      const deliver = createDelivery(w.options);
      const [first, second] = await Promise.all([deliver({ id: "a" }), deliver({ id: "a" })]);
      assert.deepEqual(first, { state: "delivered", attempts: 2 });
      assert.deepEqual(second, first);
      assert.equal(w.sent.length, 2);
    },
  },
  {
    name: "A failed event can be delivered later",
    run: async ({ createDelivery }) => {
      const w = world([{ status: 400 }, ok]);
      const deliver = createDelivery(w.options);
      assert.equal((await deliver({ id: "a" })).state, "failed");
      assert.deepEqual(await deliver({ id: "a" }), { state: "delivered", attempts: 1 });
    },
  },
  {
    name: "Different events don't wait for each other",
    run: async ({ createDelivery }) => {
      let release;
      const blocked = new Promise((resolve) => (release = resolve));
      const w = world([ok]);
      const send = async (event) => (event.id === "slow" ? blocked : ok);
      const deliver = createDelivery({ ...w.options, send });
      const slow = deliver({ id: "slow" });
      assert.equal((await deliver({ id: "fast" })).state, "delivered");
      release(ok);
      assert.equal((await slow).state, "delivered");
    },
  },
];

export default checks;
