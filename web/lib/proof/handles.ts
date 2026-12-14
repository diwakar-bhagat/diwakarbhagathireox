import { SOURCES, type Handles, type Source } from "./types";

// The names go into request URLs and a GitHub search, so only characters each site allows get through.
const RULES: Record<Source, { link: RegExp; name: RegExp; error: string }> = {
  github: {
    link: /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)\/?$/i,
    name: /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i,
    error: "Enter your GitHub username, like octocat.",
  },
  codeforces: {
    link: /^(?:https?:\/\/)?(?:www\.)?codeforces\.com\/profile\/([^/?#]+)\/?$/i,
    name: /^[\w.-]{3,24}$/,
    error: "Enter your Codeforces handle, like tourist.",
  },
  leetcode: {
    link: /^(?:https?:\/\/)?(?:www\.)?leetcode\.com\/(?:u\/)?([^/?#]+)\/?$/i,
    name: /^[\w-]{1,40}$/,
    error: "Enter your LeetCode username, the last part of your profile link.",
  },
  stackoverflow: {
    link: /^(?:https?:\/\/)?(?:www\.)?stackoverflow\.com\/users\/(\d+)(?:\/[^?#]*)?$/i,
    name: /^\d{1,9}$/,
    error: "Enter the number from your Stack Overflow profile link, like 22656.",
  },
};

export function readHandles(input: Partial<Record<Source, string>>) {
  const handles: Handles = {};
  const errors: Partial<Record<Source, string>> = {};
  for (const source of SOURCES) {
    const typed = input[source]?.trim();
    if (!typed) continue;
    const name = typed.match(RULES[source].link)?.[1] ?? typed;
    if (RULES[source].name.test(name)) handles[source] = name;
    else errors[source] = RULES[source].error;
  }
  return { handles, errors };
}
