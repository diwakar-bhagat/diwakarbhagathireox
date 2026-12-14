export async function runAgent({ model, tools, prompt, maxSteps = 10, maxResultChars = 2000 }) {
  const messages = [{ role: "user", content: prompt }];
  let previous = "";
  let same = 0;

  async function runCall({ id, name, args }) {
    let content;
    let isError = false;
    try {
      if (!Object.hasOwn(tools, name)) throw new Error(`No tool called ${name}. Use one of: ${Object.keys(tools).join(", ")}.`);
      content = String(await tools[name](args));
    } catch (error) {
      isError = true;
      content = error instanceof Error ? error.message : String(error);
    }
    const extra = content.length - maxResultChars;
    if (extra > 0) content = `${content.slice(0, maxResultChars)}\n[${extra} characters left out]`;
    return { role: "tool", id, content, isError };
  }

  for (let steps = 1; steps <= maxSteps; steps++) {
    const reply = await model(structuredClone(messages));
    if (reply.type === "final") return { stop: "final", text: reply.text, steps, messages };
    const asked = JSON.stringify(reply.calls.map(({ name, args }) => [name, args]));
    same = asked === previous ? same + 1 : 1;
    previous = asked;
    if (same === 3) return { stop: "repeating", text: "", steps, messages };
    messages.push({ role: "assistant", calls: reply.calls }, ...(await Promise.all(reply.calls.map(runCall))));
  }
  return { stop: "max_steps", text: "", steps: maxSteps, messages };
}
