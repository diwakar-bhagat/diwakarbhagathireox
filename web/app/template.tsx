// Next.js makes a new one of these for every page, which is what plays the fade.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="fx-page">{children}</div>;
}
