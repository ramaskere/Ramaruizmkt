import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // La guía de US$1 vive en Whop (proyecto ../my-website). Se conservan los parámetros del link (utm, ya=1).
  async redirects() {
    return [{ source: "/guia", destination: "https://ramaruiz.whop.site/", permanent: false }];
  },
};

export default nextConfig;
