import { test } from "node:test";
import assert from "node:assert/strict";
import { importLedger } from "../src/index.js";

test("imports one payment", () => {
  const result = importLedger("id,date,amount,note\np1,05/04/2026,100.00,Rent");
  assert.deepEqual(result.rows, [{ id: "p1", date: "2026-04-05", paise: 10000, note: "Rent" }]);
  assert.equal(result.totalPaise, 10000);
});
