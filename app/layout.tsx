import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";

// Fonts are self-hosted (latin subset, variable weight) so the build does not depend on Google Fonts.
const instrument = localFont({ src: "./fonts/instrument-sans.woff2", weight: "400 700", variable: "--font-instrument", display: "swap" });
const jetbrains = localFont({ src: "./fonts/jetbrains-mono.woff2", weight: "400 500", variable: "--font-jetbrains", display: "swap" });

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
