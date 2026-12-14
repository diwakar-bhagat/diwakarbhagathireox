import { test } from "node:test";
import assert from "node:assert/strict";
import { runAgent } from "../src/index.js";

test("runs one tool, then answers", async () => {
  const replies = [
    { type: "calls", calls: [{ id: "1", name: "add", args: { a: 2, b: 3 } }] },
    { type: "final", text: "5" },
  ];
  const result = await runAgent({
    model: async () => replies.shift(),
    tools: { add: async ({ a, b }) => String(a + b) },
    prompt: "What is 2 + 3?",
  });
  assert.equal(result.text, "5");
  assert.equal(result.steps, 2);
});
