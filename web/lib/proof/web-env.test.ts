import { afterEach, describe, expect, it, vi } from "vitest";
import { browserEnv } from "./web-env";

afterEach(() => vi.unstubAllGlobals());

describe("reading over the network", () => {
  it("asks once more when the connection drops", async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new TypeError("fetch failed")).mockResolvedValueOnce(new Response("ok"));
    vi.stubGlobal("fetch", fetch);
    expect(await (await browserEnv().fetch("https://api.github.com/users/ada")).text()).toBe("ok");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("doesn't make you wait twice when a site is too slow", async () => {
    const fetch = vi.fn().mockRejectedValue(new DOMException("slow", "TimeoutError"));
    vi.stubGlobal("fetch", fetch);
    await expect(browserEnv().fetch("https://api.github.com/users/ada")).rejects.toThrow("slow");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
