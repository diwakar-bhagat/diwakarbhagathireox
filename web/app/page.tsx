import { HomeView } from "@/components/home/HomeView";
import { loadSampleReport } from "@/lib/report";

export default function Home() {
  return <HomeView report={loadSampleReport()} />;
}
