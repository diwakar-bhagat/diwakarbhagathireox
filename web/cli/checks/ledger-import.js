import assert from "node:assert/strict";

const HEAD = "id,date,amount,note";
const file = (...rows) => [HEAD, ...rows].join("\n");
const paise = (result) => result.rows.map((row) => row.paise);

const checks = [
  {
    name: "Money is exact to the paisa",
    run: ({ importLedger }) => {
      const result = importLedger(file("a,01/04/2026,0.29,", 'b,01/04/2026,"1,23,456.50",', "c,01/04/2026,₹ 1.1,", "d,01/04/2026,7,"));
      assert.deepEqual(paise(result), [29, 12345650, 110, 700]);
      assert.equal(result.totalPaise, 12346489);
      assert.deepEqual(importLedger(file("a,01/04/2026,1.005,", "b,01/04/2026,abc,", "c,01/04/2026,,")).errors, [
        { line: 2, reason: "amount" },
        { line: 3, reason: "amount" },
        { line: 4, reason: "amount" },
      ]);
    },
  },
  {
    name: "Quoted fields keep commas, line breaks and quotes",
    run: ({ importLedger }) => {
      const result = importLedger(file('a,01/04/2026,1.00,"Rent, April\nsaid ""paid"""', "b,02/04/2026,2.00,Milk"));
      assert.deepEqual(result.rows.map((row) => row.note), ['Rent, April\nsaid "paid"', "Milk"]);
    },
  },
  {
    name: "Dates that don't exist are refused",
    run: ({ importLedger }) => {
      const result = importLedger(file("a,31/02/2026,1.00,", "b,29/02/2028,1.00,", "c,01/13/2026,1.00,", "d,2026-04-01,1.00,"));
      assert.deepEqual(result.rows.map((row) => row.date), ["2028-02-29"]);
      assert.deepEqual(result.errors.map((e) => [e.line, e.reason]), [[2, "date"], [4, "date"], [5, "date"]]);
    },
  },
  {
    name: "Brackets mean a negative amount",
    run: ({ importLedger }) => {
      const result = importLedger(file("a,01/04/2026,(250.00),", "b,01/04/2026,100.00,"));
      assert.deepEqual(paise(result), [-25000, 10000]);
      assert.equal(result.totalPaise, -15000);
    },
  },
  {
    name: "Duplicate and empty ids are refused",
    run: ({ importLedger }) => {
      const result = importLedger(file("a,01/04/2026,1.00,", "a,01/04/2026,2.00,", "old,01/04/2026,3.00,", ",01/04/2026,4.00,"), ["old"]);
      assert.deepEqual(paise(result), [100]);
      assert.deepEqual(result.errors, [
        { line: 3, reason: "duplicate" },
        { line: 4, reason: "duplicate" },
        { line: 5, reason: "id" },
      ]);
    },
  },
  {
    name: "Errors name the line the row starts on",
    run: ({ importLedger }) => {
      const result = importLedger(file('a,01/04/2026,1.00,"two\nlines"', "b,01/04/2026,oops,", "c,01/04/2026,3.00,"));
      assert.deepEqual(result.errors, [{ line: 4, reason: "amount" }]);
      assert.deepEqual(paise(result), [100, 300]);
    },
  },
  {
    name: "Files saved by Excel work",
    run: ({ importLedger }) => {
      const result = importLedger(`﻿${HEAD}\r\na,01/04/2026,1.00,Rent\r\n\r\nb,01/04/2026,2.00,Milk\r\n`);
      assert.deepEqual(result.rows.map((row) => [row.id, row.note]), [["a", "Rent"], ["b", "Milk"]]);
      assert.deepEqual(result.errors, []);
    },
  },
  {
    name: "40,000 rows finish in under 1 second",
    run: ({ importLedger }) => {
      const rows = Array.from({ length: 40_000 }, (_, i) => `n${i},01/04/2026,1.00,`);
      const known = Array.from({ length: 40_000 }, (_, i) => `k${i}`);
      const started = performance.now();
      const result = importLedger(file(...rows), known);
      const seconds = (performance.now() - started) / 1000;
      assert.equal(result.totalPaise, 4_000_000);
      assert.ok(seconds < 1, `It took ${seconds.toFixed(1)} seconds.`);
    },
  },
];

export default checks;
