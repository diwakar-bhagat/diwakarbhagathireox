import { describe, it, expect } from "vitest";
import { footerColumns, footerLegalLine } from "./site";

describe("footerColumns", () => {
  it("has Rounds, Product and Company", () => {
    expect(footerColumns({}).map((c) => c.title)).toEqual(["Rounds", "Product", "Company"]);
  });

  it("links every round page", () => {
    expect(footerColumns({})[0].links.map((l) => l.href)).toEqual(["/rounds/hr", "/rounds/technical"]);
  });

  it("links the product routes", () => {
    expect(footerColumns({})[1].links).toEqual([
      { label: "Mock interviews", href: "/interview" },
      { label: "Pricing", href: "/pricing" },
    ]);
  });

  it("omits Contact without a support email", () => {
    expect(footerColumns({})[2].links).toEqual([{ label: "About", href: "/about" }]);
  });

  it("adds Contact with a support email", () => {
    expect(footerColumns({ supportEmail: "help@x.in" })[2].links).toEqual([
      { label: "About", href: "/about" },
      { label: "Contact", href: "mailto:help@x.in" },
    ]);
  });
});

describe("footerLegalLine", () => {
  it("is only the copyright by default", () => {
    expect(footerLegalLine({ year: 2026 })).toEqual(["© 2026 HireOX"]);
  });

  it("adds the entity and email when set", () => {
    expect(footerLegalLine({ year: 2026, legalEntity: "Acme LLP", supportEmail: "help@x.in" })).toEqual([
      "© 2026 HireOX",
      "Acme LLP",
      "help@x.in",
    ]);
  });
});
