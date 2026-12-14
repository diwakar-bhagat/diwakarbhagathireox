import assert from "node:assert/strict";

const call = (id, name, args = {}) => ({ id, name, args });
const calls = (...list) => ({ type: "calls", calls: list });
const final = (text = "done") => ({ type: "final", text });
// Plays the replies in order and repeats the last one.
const script = (...replies) => async () => structuredClone(replies.length > 1 ? replies.shift() : replies[0]);
const results = (run) => run.messages.filter((m) => m.role === "tool");

const checks = [
  {
    name: "A final answer ends the run",
    run: async ({ runAgent }) => {
      const run = await runAgent({ model: script(final("42")), tools: {}, prompt: "Hi" });
      assert.deepEqual([run.stop, run.text, run.steps], ["final", "42", 1]);
      assert.deepEqual(run.messages[0], { role: "user", content: "Hi" });
    },
  },
  {
    name: "Calls run together and come back in order",
    run: async ({ runAgent }) => {
      let release;
      const gate = new Promise((resolve) => (release = resolve));
      const tools = { first: async () => (await gate, "1"), second: async () => (release(), "2") };
      const run = await runAgent({ model: script(calls(call("a", "first"), call("b", "second")), final()), tools, prompt: "" });
      assert.deepEqual(results(run).map((m) => [m.id, m.content]), [["a", "1"], ["b", "2"]]);
    },
  },
  {
    name: "A tool that throws doesn't end the run",
    run: async ({ runAgent }) => {
      const tools = {
        later: async () => { throw new Error("disk is full"); },
        atOnce: () => { throw new Error("bad input"); },
      };
      const run = await runAgent({ model: script(calls(call("a", "later"), call("b", "atOnce")), final()), tools, prompt: "" });
      assert.equal(run.stop, "final");
      assert.deepEqual(results(run).map((m) => m.isError), [true, true]);
      assert.match(results(run)[0].content, /disk is full/);
      assert.match(results(run)[1].content, /bad input/);
    },
  },
  {
    name: "An unknown tool is answered with the real ones",
    run: async ({ runAgent }) => {
      const tools = { search: async () => "", read: async () => "" };
      const run = await runAgent({ model: script(calls(call("a", "toString")), final()), tools, prompt: "" });
      assert.equal(results(run)[0].isError, true);
      assert.match(results(run)[0].content, /search/);
      assert.match(results(run)[0].content, /read/);
    },
  },
  {
    name: "Long results are cut and say by how much",
    run: async ({ runAgent }) => {
      const tools = { log: async () => "x".repeat(130), short: async () => "y".repeat(100) };
      const model = script(calls(call("a", "log"), call("b", "short")), final());
      const run = await runAgent({ model, tools, prompt: "", maxResultChars: 100 });
      assert.match(results(run)[0].content, /^x{100}\s*\[30 characters left out\]$/);
      assert.equal(results(run)[1].content, "y".repeat(100));
    },
  },
  {
    name: "Stops at the step limit",
    run: async ({ runAgent }) => {
      let n = 0;
      const model = async () => {
        if (++n > 50) throw new Error("The model was called more than 50 times.");
        return calls(call(String(n), "next", { n }));
      };
      const run = await runAgent({ model, tools: { next: async () => "" }, prompt: "", maxSteps: 4 });
      assert.deepEqual([run.stop, run.text, run.steps, n], ["max_steps", "", 4, 4]);
    },
  },
  {
    name: "Stops when the model repeats itself",
    run: async ({ runAgent }) => {
      let ran = 0;
      let n = 0;
      const model = async () => {
        if (++n > 50) throw new Error("The model was called more than 50 times.");
        return calls(call(String(n), "read", { path: "a.txt" }));
      };
      const run = await runAgent({ model, tools: { read: async () => String(++ran) }, prompt: "", maxSteps: 20 });
      assert.deepEqual([run.stop, run.steps, ran], ["repeating", 3, 2]);
    },
  },
  {
    name: "The model can't change the run's messages",
    run: async ({ runAgent }) => {
      let turn = 0;
      const model = async (messages) => {
        messages[0].content = "changed";
        messages.length = 1;
        return turn++ === 0 ? calls(call("a", "ping")) : final();
      };
      const run = await runAgent({ model, tools: { ping: async () => "pong" }, prompt: "original" });
      assert.equal(run.messages[0].content, "original");
      assert.equal(results(run).length, 1);
    },
  },
];

export default checks;
