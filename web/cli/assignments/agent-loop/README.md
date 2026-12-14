# Fix an agent that won't stop

`src/index.js` runs a model in a loop: ask, run the tools it wants, give back the results, ask again. It crashes when a tool fails, fills its own context and can spend all night on the same call.

Fix `runAgent`. Keep the function's name and arguments. You don't need a real model or an API key.

## What you are given

```js
const result = await runAgent({ model, tools, prompt, maxSteps: 10, maxResultChars: 2000 });
// { stop: "final" | "max_steps" | "repeating", text: string, steps: number, messages: Message[] }
```

- `model(messages)` resolves to `{ type: "final", text }` or `{ type: "calls", calls: [{ id, name, args }] }`.
- `tools` maps a name to `async (args) => string`.
- `messages` starts with `{ role: "user", content: prompt }`. Each turn adds `{ role: "assistant", calls }`, then one `{ role: "tool", id, content, isError }` for each call.
- `steps` counts calls to `model`.

## Rules

1. A final answer ends the run with `stop: "final"` and its text.
2. Calls in one turn run at the same time. Their results go back in the order the model asked.
3. A tool that throws gives a result with `isError: true` and the error's message. The run goes on.
4. A tool that doesn't exist gives a result with `isError: true` that names the tools that do.
5. A result longer than `maxResultChars` is cut to that length, followed by `[N characters left out]` with the real number.
6. After `maxSteps` calls to the model without a final answer, stop with `"max_steps"` and empty text.
7. When the model asks for the same calls (same names and arguments) three turns in a row, stop with `"repeating"` and don't run them the third time.
8. The model gets a copy of the messages. Whatever it does to them can't change the run.
