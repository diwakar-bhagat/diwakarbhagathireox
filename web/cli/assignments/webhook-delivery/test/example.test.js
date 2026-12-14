import { test } from "node:test";
import assert from "node:assert/strict";
import { createDelivery } from "../src/index.js";

test("delivers on the first try", async () => {
  const saved = new Map();
  const deliver = createDelivery({
    send: async () => ({ status: 200 }),
    sleep: async () => {},
    store: { get: async (id) => saved.get(id), set: async (id, value) => void saved.set(id, value) },
  });
  assert.deepEqual(await deliver({ id: "evt_1" }), { state: "delivered", attempts: 1 });
});
