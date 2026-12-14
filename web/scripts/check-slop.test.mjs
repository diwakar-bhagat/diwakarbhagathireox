import { test } from "node:test";
import assert from "node:assert/strict";
import { scanText } from "./check-slop.mjs";

const only = (findings, rule, line) => {
  assert.equal(findings.length, 1, JSON.stringify(findings));
  assert.equal(findings[0].rule, rule);
  assert.equal(findings[0].line, line);
};

test("banned word, case-insensitive", () => only(scanText("x.tsx", "a\nLeverage your skills"), "banned-word", 2));
test("banned phrase", () => only(scanText("x.tsx", "Cooked by the team"), "banned-word", 1));
test("banned word must be a whole word", () => assert.deepEqual(scanText("x.tsx", "leveraged"), []));
test("raw hex outside tokens", () => only(scanText("x.tsx", 'color: "#A78BFA"'), "raw-hex", 1));
test("raw hex allowed in tokens.css", () => assert.deepEqual(scanText("app/tokens.css", "--color-ink: #111;"), []));
test("arbitrary tailwind colour is reported once", () => only(scanText("x.tsx", 'className="text-[#ffffff]"'), "arbitrary-value", 1));
test("arbitrary tailwind length", () => only(scanText("x.tsx", 'className="p-[13px]"'), "arbitrary-value", 1));
test("decorative effect", () => only(scanText("x.tsx", 'className="backdrop-blur-md"'), "decorative-effect", 1));
test("gradient function", () => only(scanText("x.css", "background: linear-gradient(red, blue);"), "decorative-effect", 1));
test("gradients are allowed in effects.css", () => assert.deepEqual(scanText("app/effects.css", "background: linear-gradient(red, blue);"), []));
test("other rules still apply in effects.css", () => only(scanText("app/effects.css", "color: #fff;"), "raw-hex", 1));
test("emoji", () => only(scanText("x.tsx", "Great job 🚀"), "emoji", 1));
test("console.log", () => only(scanText("x.ts", "console.log(x)"), "console-log", 1));
test("console.error is allowed", () => assert.deepEqual(scanText("x.ts", 'console.error("ctx", e)'), []));
test("any type", () => only(scanText("x.ts", "const a: any = 1;"), "any-type", 1));
test("as any", () => only(scanText("x.ts", "const a = b as any;"), "any-type", 1));
test("any with a reason is allowed", () => assert.deepEqual(scanText("x.tsx", "const a: any = 1; // any: third-party type"), []));
test("file too long", () => only(scanText("x.ts", "x\n".repeat(401)), "file-too-long", 401));
test("400 lines is fine", () => assert.deepEqual(scanText("x.ts", Array(400).fill("x").join("\n")), []));
test("© ® ™ are not emoji", () => assert.deepEqual(scanText("x.tsx", "© 2026 hireox® Plex™"), []));
test("brand name is always lowercase", () => only(scanText("x.tsx", "Welcome to HireOX"), "brand-name", 1));
test("lowercase brand name passes", () => assert.deepEqual(scanText("x.tsx", "hireox at hireox.in"), []));
