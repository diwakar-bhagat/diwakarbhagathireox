import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LogoRow } from "./LogoRow";

const items = [
  { name: "GitHub", note: "good first issues", url: "https://github.com/topics/good-first-issue" },
  { name: "LeetCode", note: "weekly contests", url: "https://leetcode.com/contest/" },
];
const row = <LogoRow label="Places to find work" items={items} />;

describe("LogoRow", () => {
  it("sends each link once in the HTML that search engines read", () => {
    const html = renderToString(row);
    expect(html.match(/<a /g)).toHaveLength(items.length);
    expect(html).toContain("data-nosnippet");
  });

  it("fills the row with hidden copies once the page runs", () => {
    const { container } = render(row);
    const lists = container.querySelectorAll("ul");
    expect(lists.length).toBeGreaterThan(2);
    expect(lists.length % 2).toBe(0);
    expect(container.querySelectorAll("ul:not([aria-hidden])")).toHaveLength(1);
  });
});
