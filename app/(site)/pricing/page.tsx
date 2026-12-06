import type { Metadata } from "next";
import { PricingView } from "@/components/site/pricing";

export const metadata: Metadata = { title: "Pricing", description: "Free for teams up to 10. Team and Business plans per person per month, 20% less when paid yearly." };

export default function PricingPage() { return <PricingView />; }
