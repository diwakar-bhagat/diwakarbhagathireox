import { describe, it, expect } from "vitest";
import { readHandles } from "./handles";

describe("readHandles", () => {
  it("accepts plain names", () => {
    expect(readHandles({ github: " octocat ", codeforces: "tourist", leetcode: "neal_wu", stackoverflow: "22656" })).toEqual({
      handles: { github: "octocat", codeforces: "tourist", leetcode: "neal_wu", stackoverflow: "22656" },
      errors: {},
    });
  });

  it("accepts pasted profile links", () => {
    expect(
      readHandles({
        github: "https://github.com/octocat/",
        codeforces: "codeforces.com/profile/tourist",
        leetcode: "https://leetcode.com/u/neal_wu/",
        stackoverflow: "https://stackoverflow.com/users/22656/jon-skeet",
      }).handles,
    ).toEqual({ github: "octocat", codeforces: "tourist", leetcode: "neal_wu", stackoverflow: "22656" });
  });

  it("skips empty fields", () => {
    expect(readHandles({ github: "", leetcode: "  " })).toEqual({ handles: {}, errors: {} });
  });

  it("rejects anything that could change the request it is put into", () => {
    for (const bad of ["a b", "x user:y", "../admin", "a/b", "-x", "https://evil.test/octocat"]) {
      const { handles, errors } = readHandles({ github: bad });
      expect(handles.github, bad).toBeUndefined();
      expect(errors.github, bad).toBe("Enter your GitHub username, like octocat.");
    }
    expect(readHandles({ stackoverflow: "jon-skeet" }).errors.stackoverflow).toBe(
      "Enter the number from your Stack Overflow profile link, like 22656.",
    );
  });
});
