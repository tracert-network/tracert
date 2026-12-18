import type { Metadata } from "next";
import { Plan } from "./plan";
import { mailConfig } from "@/lib/plan-mail";
export const metadata: Metadata = {
  title: "Your launch plan",
  robots: { index: false, follow: false },
  referrer: "same-origin",
};
export const dynamic = "force-dynamic";
export default function LaunchPlanPage() {
  const preview = process.env.VERCEL_ENV === "preview";
  return <Plan preview={preview} emailEnabled={preview || Boolean(mailConfig())} />;
}
