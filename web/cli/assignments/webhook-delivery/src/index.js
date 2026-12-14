export function createDelivery({ send, sleep, store, maxAttempts = 5, baseDelayMs = 200 }) {
  return async function deliver(event) {
    let attempts = 0;
    while (attempts <= maxAttempts) {
      attempts++;
      const response = await send(event);
      if (response.status === 200) {
        await store.set(event.id, { state: "delivered", attempts });
        return { state: "delivered", attempts };
      }
      await sleep(baseDelayMs);
    }
    return { state: "failed", attempts };
  };
}
