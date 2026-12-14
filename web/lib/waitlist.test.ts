import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EMPTY_REQUEST, LIMITS, checkRequest } from "./waitlist";

const good = {
  email: " Asha@Example.com ",
  company: " Example Clinics ",
  useCase: "Remind patients about tomorrow's appointment.",
  countries: "",
  timing: "now",
} as const;

describe("checkRequest", () => {
  it("trims the answers and lowercases the email", () => {
    const { errors, request } = checkRequest(good);
    expect(errors).toEqual({});
    expect(request).toEqual({ ...good, email: "asha@example.com", company: "Example Clinics" });
  });

  it("says what to enter for every missing answer except countries", () => {
    const { errors, request } = checkRequest(EMPTY_REQUEST);
    expect(request).toBeNull();
    expect(Object.keys(errors)).toEqual(["email", "company", "useCase", "timing"]);
  });

  it("rejects an email the database rules would refuse", () => {
    expect(checkRequest({ ...good, email: "asha@example" }).errors.email).toMatch(/name@company.com/);
    expect(checkRequest({ ...good, email: "üsha@example.com" }).errors.email).toBeDefined();
  });

  it("names the limit when an answer is too long", () => {
    const { errors } = checkRequest({ ...good, useCase: "a".repeat(LIMITS.useCase + 1) });
    expect(errors.useCase).toContain("1,000");
  });
});

describe("firestore rules", () => {
  const rules = readFileSync("../firebase/firestore.rules", "utf8");
  const block = rules.slice(rules.indexOf("match /call_waitlist/"), rules.indexOf("match /{document=**}"));

  it("use the same limits as the form", () => {
    expect(block).toContain(`data.company.size() <= ${LIMITS.company}`);
    expect(block).toContain(`data.useCase.size() <= ${LIMITS.useCase}`);
    expect(block).toContain(`data.countries.size() <= ${LIMITS.countries}`);
  });

  it("never let a visitor read, change or delete a request", () => {
    expect(block).toContain("allow read, update, delete: if false;");
  });
});
