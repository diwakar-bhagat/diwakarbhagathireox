import { SOURCE_NAMES, type SourceResult } from "./types";

export const OWNERSHIP_NOTE = "hireox hasn't confirmed who owns these accounts.";

export function readOn(generatedAt: string): string {
  const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(generatedAt));
  return `Read on ${day} from public profiles.`;
}

export function problemWith(result: SourceResult): string | null {
  const name = SOURCE_NAMES[result.source];
  switch (result.status) {
    case "ok":
      return null;
    case "not_found":
      return `${name} has no public profile called ${result.handle}. Check the spelling.`;
    case "limited":
      return `${name} is limiting requests right now. Try again in an hour.`;
    case "unavailable":
      return `${name} couldn't be read. Try again in a few minutes.`;
  }
}
