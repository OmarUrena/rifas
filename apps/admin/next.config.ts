import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";
import { readAdminEnvironment, readAdminOrigin, readEnvironment, readPublicSiteOrigin } from "./src/lib/config";

const environment = readEnvironment(process.env);
readAdminEnvironment(process.env);
readAdminOrigin(process.env);
const publicSiteOrigin = readPublicSiteOrigin(process.env);
if (["production", "staging"].includes(environment.appEnv) && !environment.apiBaseUrl) {
  throw new Error("API_BASE_URL es obligatoria en el panel desplegado.");
}

const nextConfig: NextConfig = {
  // This URL is public. Auth keys and session tokens never enter the browser bundle.
  env: { NEXT_PUBLIC_PUBLIC_SITE_ORIGIN: publicSiteOrigin },
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: fileURLToPath(new URL("../..", import.meta.url)) },
  transpilePackages: ["@sorteos/api-client", "@sorteos/ui"],
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Cache-Control", value: "private, no-store, max-age=0" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
    ] }];
  },
};
export default nextConfig;
