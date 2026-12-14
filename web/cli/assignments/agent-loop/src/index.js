export async function runAgent({ model, tools, prompt, maxSteps = 10, maxResultChars = 2000 }) {
  const messages = [{ role: "user", content: prompt }];
  let steps = 0;
  while (true) {
    const reply = await model(messages);
    steps++;
    if (reply.type === "final") return { stop: "final", text: reply.text, steps, messages };
    messages.push({ role: "assistant", calls: reply.calls });
    for (const call of reply.calls) {
      const content = await tools[call.name](call.args);
      messages.push({ role: "tool", id: call.id, content, isError: false });
    }
  }
}
