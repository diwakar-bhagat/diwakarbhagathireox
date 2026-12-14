import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { page, textLink } from "@/components/ui/styles";
import { pageSeo, teamGraph } from "@/lib/seo";
import { COMPANY_LINKEDIN, DIWAKAR_PROFILES, REPOSITORY } from "@/lib/site";

export const metadata: Metadata = pageSeo({
  title: "What hireox is and who builds it",
  path: "/about",
  description: "hireox builds proof reports from public code. It is made by Gautam Sharma, Vansh Harit, Garv Kathuria, Diwakar Bhagat and Karan Shakya.",
});

const TEAM = [
  { name: "Gautam Sharma", href: "https://www.linkedin.com/in/gautam-sharma-188516330" },
  { name: "Vansh Harit", href: "https://www.linkedin.com/in/vansh-harit-5590512b2" },
  { name: "Garv Kathuria", href: "https://www.linkedin.com/in/garv-kathuria-a510503a9" },
  { name: "Diwakar Bhagat", href: "https://www.linkedin.com/in/diwakarbhagat/" },
  { name: "Karan Shakya", href: "https://www.linkedin.com/in/karan-995280330" },
];

export default function AboutPage() {
  return (
    <main className={`${page} min-h-svh`}>
      <JsonLd data={teamGraph(TEAM)} />
      <h1 className="text-title">About hireox</h1>
      <p className="mt-8 text-xl leading-relaxed">
        hireox is built by{" "}
        {TEAM.map((person, i) => (
          <span key={person.name}>
            <a href={person.href} className={textLink} rel="noopener noreferrer" target="_blank">
              {person.name}
            </a>
            {i < TEAM.length - 2 ? ", " : i === TEAM.length - 2 ? " and " : "."}
          </span>
        ))}
      </p>
      <p className="mt-6 text-lg leading-relaxed text-ink-muted">
        hireox reads public work on GitHub, Codeforces, LeetCode and Stack Overflow and puts it in one report. Every line
        links to its source and says who checked it. When something is missing, it offers real work: assignments with
        checks, and open issues in other people&apos;s projects. The code is{" "}
        <a href={REPOSITORY} className={textLink}>public on GitHub</a>.
      </p>
      <h2 className="mt-16 text-2xl">Which hireox this is</h2>
      <p className="mt-4 text-lg leading-relaxed text-ink-muted">
        This is hireox.in, made in New Delhi, India. It is also on{" "}
        <a href={COMPANY_LINKEDIN} className={textLink}>LinkedIn</a>. A WordPress theme for recruitment agencies has the same
        name; it is a separate product made by someone else. hireox began as AI mock interviews and now builds proof reports.
      </p>
      <h2 className="mt-16 text-2xl">Find Diwakar</h2>
      <ul className="mt-4 divide-y divide-rule border-y border-rule">
        {DIWAKAR_PROFILES.map((profile) => (
          <li key={profile.href}>
            <a href={profile.href} rel="me" className="flex justify-between gap-4 py-4 hover:underline hover:underline-offset-4">
              {profile.label}
              <span className="min-w-0 truncate text-sm text-ink-muted">{profile.href.replace(/^https:\/\/(www\.)?|\/$/g, "")}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
