import type { Metadata } from "next";
import { page, textLink } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "About · hireox",
  description: "hireox is built by Gautam Sharma, Vansh Harit, Garv Kathuria, Diwakar Bhagat and Karan Shakya.",
};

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
    </main>
  );
}
