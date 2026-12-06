import type { NextConfig } from "next";

// GitHub Pages serves the site from /plotline, so everything is exported under that path.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/plotline";

const nextConfig: NextConfig = {
  output: "export",
  basePath: base,
  assetPrefix: base,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: base },
};

export default nextConfig;
