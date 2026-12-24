import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["@libsql/client", "libsql"],
  // The sample database is only written on hosts that have no database configured.
  outputFileTracingIncludes: { "/**": ["./data/sample.db"] },
  images: {
    formats: ["image/webp"],
    qualities: [75, 85],
    localPatterns: [{ pathname: "/images/**" }, { pathname: "/media/**" }],
  },
  experimental: {
    // Admin image uploads are capped at 4 MB in lib/actions/admin-media.ts.
    serverActions: { bodySizeLimit: "5mb" },
  },
  async redirects() {
    // The page was a plain HTML file at this address before.
    return [{ source: "/experience/index.html", destination: "/experience", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
