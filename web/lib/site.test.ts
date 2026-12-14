import { describe, it, expect } from "vitest";
import { INTERVIEWS_OPEN, footerColumns, footerLegalLine } from "./site";

describe("footerColumns", () => {
  it("has Proof, Practice, Company and Diwakar's profiles", () => {
    expect(footerColumns({}).map((c) => c.title)).toEqual(["Proof", "Practice", "Company", "Diwakar Bhagat"]);
  });

  it("links the proof pages", () => {
    expect(footerColumns({})[0].links.map((l) => l.href)).toEqual(["/proof", "/assignments", "/open-work", "/connect"]);
  });

  it("links practice and every round page, and pricing only while interviews are open", () => {
    expect(footerColumns({})[1].links.map((l) => l.href)).toEqual([
      "/practice", "/rounds/hr", "/rounds/technical", ...(INTERVIEWS_OPEN ? ["/pricing"] : []),
    ]);
  });

  it("omits Contact without a support email", () => {
    expect(footerColumns({})[2].links).toEqual([
      { label: "About", href: "/about" },
      { label: "Outbound calls", href: "/outbound-calls" },
      { label: "hireox on LinkedIn", href: "https://www.linkedin.com/company/hireox/" },
    ]);
  });

  it("adds Contact with a support email", () => {
    expect(footerColumns({ supportEmail: "help@x.in" })[2].links).toEqual([
      { label: "About", href: "/about" },
      { label: "Outbound calls", href: "/outbound-calls" },
      { label: "hireox on LinkedIn", href: "https://www.linkedin.com/company/hireox/" },
      { label: "Contact", href: "mailto:help@x.in" },
    ]);
  });
});

describe("footerLegalLine", () => {
  it("is only the copyright by default", () => {
    expect(footerLegalLine({ year: 2026 })).toEqual(["© 2026 hireox"]);
  });

  it("adds the entity and email when set", () => {
    expect(footerLegalLine({ year: 2026, legalEntity: "Acme LLP", supportEmail: "help@x.in" })).toEqual([
      "© 2026 hireox",
      "Acme LLP",
      "help@x.in",
    ]);
  });
});
