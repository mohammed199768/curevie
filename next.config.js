const createNextIntlPlugin = require("next-intl/plugin");

const withNextIntl = createNextIntlPlugin("./i18n.ts");

/** @type {import("next").NextConfig} */
const nextConfig = {
  compress: true,
  // Images are pre-sized WebP and API media is cached by nginx; Vercel image optimization is not used.
  images: { unoptimized: true },
  reactStrictMode: true,
  // The service worker must never be cached, so a new version is picked up at once.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@radix-ui/react-icons",
      "date-fns",
    ],
  },
  webpack: (config) => {
    // The local Windows dev environment has shown partial webpack cache writes
    // that leave missing vendor chunks in .next/server. Keep an escape hatch for
    // that case without disabling webpack caching for every local run.
    if (process.env.DISABLE_NEXT_WEBPACK_CACHE === "1") {
      config.cache = false;
    }
    return config;
  },
};

module.exports = withNextIntl(nextConfig);

