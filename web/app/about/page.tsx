import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About · HireOX",
  description: "HireOX is built by Gautam Sharma, Vansh Harit, Garv Kathuria, Diwakar Bhagat and Karan Shakya.",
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
    <main className="mx-auto max-w-3xl px-5 py-20">
      <h1 className="text-5xl leading-tight">About HireOX</h1>
      <p className="mt-6 text-lg">
        HireOX is built by{" "}
        {TEAM.map((person, i) => (
          <span key={person.name}>
            <a href={person.href} className="underline underline-offset-2" rel="noopener noreferrer" target="_blank">
              {person.name}
            </a>
            {i < TEAM.length - 2 ? ", " : i === TEAM.length - 2 ? " and " : "."}
          </span>
        ))}
      </p>
    </main>
  );
}
