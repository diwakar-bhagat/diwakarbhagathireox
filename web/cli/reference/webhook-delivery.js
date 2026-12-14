export function createDelivery({ send, sleep, store, maxAttempts = 5, baseDelayMs = 200 }) {
  const running = new Map();

  async function attempt(event) {
    const earlier = await store.get(event.id);
    if (earlier?.state === "delivered") return earlier;
    for (let attempts = 1; ; attempts++) {
      const response = await Promise.resolve().then(() => send(event)).catch(() => ({ status: 0 }));
      const { status, retryAfterMs } = response;
      if (status >= 200 && status < 300) {
        const result = { state: "delivered", attempts };
        await store.set(event.id, result);
        return result;
      }
      const retry = status === 0 || status === 429 || status >= 500;
      if (!retry || attempts >= maxAttempts) return { state: "failed", attempts };
      await sleep(status === 429 && retryAfterMs !== undefined ? retryAfterMs : baseDelayMs * 2 ** (attempts - 1));
    }
  }

  return function deliver(event) {
    if (!running.has(event.id)) running.set(event.id, attempt(event).finally(() => running.delete(event.id)));
    return running.get(event.id);
  };
}
