# Import a ledger without losing a paisa

`src/index.js` reads a CSV of payments. Totals are off by a few paise, some rows vanish, and the monthly file takes minutes.

Fix `importLedger`. Keep the function's name and arguments. Don't add packages.

## What you are given

```js
const result = importLedger(csvText, knownIds);
// {
//   rows: [{ id, date: "YYYY-MM-DD", paise: number, note }],
//   errors: [{ line: number, reason: "id" | "date" | "amount" | "duplicate" }],
//   totalPaise: number,
// }
```

The first line is always `id,date,amount,note`. `knownIds` is an array of ids imported earlier.

## Rules

1. Money is a whole number of paise. `0.29` is 29 and `1,23,456.50` is 12345650. A `₹` sign and spaces are allowed. More than two decimals is an `amount` error.
2. A quoted field can hold commas, line breaks and doubled quotes (`""`).
3. Dates arrive as `DD/MM/YYYY`. A date that doesn't exist, such as 31/02/2026, is a `date` error.
4. An amount in brackets is negative: `(250.00)` is -25000.
5. An id already in the file or in `knownIds` is a `duplicate` error. An empty id is an `id` error.
6. A bad row is reported with the line it starts on, counting the header as line 1. Good rows are still imported.
7. Files saved by Excel start with a byte order mark and end lines with `\r\n`. Both are fine. Empty lines are skipped.
8. A file with 40,000 rows and 40,000 known ids finishes in under 1 second.
