import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false, // não anuncia que o site usa Next.js
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" }, // ninguém coloca o site dentro de um iframe (clickjacking)
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // Telas da equipe: não aparecem no Google e não ficam guardadas em cache.
        source: "/(painel|cozinha|entrar)(.*)",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
