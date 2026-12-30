/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    // Keep the default tab static and render only filtered views on demand.
    return {
      afterFiles: [{ source: "/sitemap.xml", destination: "/api/sitemap" }],
      beforeFiles: ["state", "kind"].map((key) => ({
        source: "/exhibitions",
        has: [{ type: "query", key }],
        destination: "/filtered-exhibitions",
      })),
    };
  },
  async headers() {
    return [
      {
        source: "/artworks/:slug/resources",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, follow, noarchive",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
