import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { StoryRail } from "@/components/site/rail";
import { SitePip } from "@/components/site/pip-site";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-theme="night" className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-md focus:bg-paper focus:px-3 focus:py-2">Skip to content</a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <StoryRail />
      <SitePip />
    </div>
  );
}
