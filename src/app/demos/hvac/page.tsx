import { HvacDemo } from "@/components/hvac-demo";
import { SimplePage } from "@/components/simple-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata = {
  ...pageMetadata({ title: "HVAC Inquiry Automation Demo", description: "Explore a fictional HVAC inquiry workflow: service-area checks, staff-approved replies, booking handoff and follow-up controls.", path: "/demos/hvac" }),
  robots: { index: false, follow: false },
};

export default function HvacDemoPage() {
  return <SimplePage label="Metis / Interactive workflow demo" title={<>From inquiry to <em className="not-italic text-cyan-300">a clear next step.</em></>} intro="Try eight situations an HVAC team might face. See how an automation can route requests, prepare replies and keep staff in control."><HvacDemo /></SimplePage>;
}
