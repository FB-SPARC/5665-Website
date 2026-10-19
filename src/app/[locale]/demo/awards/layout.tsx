import type { Metadata } from "next";
import { DemoProvider } from "@/components/awards-demo/DemoProvider";
import "@/components/awards-demo/demo.css";

export const metadata: Metadata = { title: "Awards photo demo", robots: { index: false, follow: false } };
export default function AwardsDemoLayout({ children }: { children: React.ReactNode }) {
  return <DemoProvider><div className="award-demo">{children}</div></DemoProvider>;
}
