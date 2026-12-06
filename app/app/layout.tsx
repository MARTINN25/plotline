import { Suspense } from "react";
import type { Metadata } from "next";
import { AppShell } from "@/components/app/shell";

export const metadata: Metadata = { title: "App", description: "The Plotline demo workspace: board, list, cycles, insights and inbox." };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <Suspense><AppShell>{children}</AppShell></Suspense>;
}
