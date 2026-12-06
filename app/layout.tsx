import type { Metadata } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", weight: ["400", "500"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Plotline: plan less, ship more", template: "%s | Plotline" },
  description: "Plotline is a task tracker for product teams: every issue on one board, two-week cycles and a weekly report that writes itself.",
  openGraph: { title: "Plotline: plan less, ship more", description: "A task tracker for product teams that ship every week.", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrument.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        {/* ?shot = screenshot mode: every intro and reveal starts in its final state */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');if(/[?&]shot/.test(location.search))document.documentElement.setAttribute('data-shot','')" }} />
      </head>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
