import type { Metadata } from "next";
import { ResultView } from "@/components/result/ResultView";

export const metadata: Metadata = {
  title: "Result",
  description: "Before and after — your AI-redesigned room.",
  robots: { index: false, follow: false },
};

export default function ResultPage() {
  return <ResultView />;
}
