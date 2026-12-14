# Deliver every webhook exactly once

`src/index.js` sends events to customers. It works on a good day. Customers report missing events, duplicate events, and a server that gets hit again while it is already down.

Fix `createDelivery`. Keep the function's name and arguments.

## What you are given

```js
const deliver = createDelivery({ send, sleep, store, maxAttempts: 5, baseDelayMs: 200 });
await deliver({ id: "evt_1", body: {} }); // { state: "delivered" | "failed", attempts: number }
```

- `send(event)` resolves to `{ status, retryAfterMs? }`, or throws when the network fails.
- `sleep(ms)` waits.
- `store` has `get(id)` and `set(id, value)`, both async. It survives a restart.

## Rules

1. A 2xx status means delivered.
2. Retry on a 5xx, a 429 or a thrown error. Any other status fails at once.
3. Wait `baseDelayMs` before the first retry and double it each time. When a 429 has `retryAfterMs`, wait that long instead.
4. Never call `send` more than `maxAttempts` times, and don't wait after the last one.
5. An event that was delivered is never sent again, even after a restart.
6. Two calls with the same id at the same time send once. Both get the same result.
7. An event that failed can be delivered by calling again later. It starts with a fresh set of attempts.
8. Events with different ids don't wait for each other.
