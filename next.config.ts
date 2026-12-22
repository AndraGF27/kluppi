import type { NextConfig } from "next";

// The undated legal addresses lead to the LAUNCH EDITIONS (the lawyer's rule, PLAN.md RG-LR-UNDATED in kluppi-app). The documents the
// waitlist used until launch (dated 26 June 2026) live at their own dated addresses, /<name>/2026-06-26. The redirect is temporary
// (307/302-style, not permanent) so a later edition can take over the undated address without a browser having cached this one.
// Each document's current edition: the Terms and the Privacy Policy moved to 2026-11-29 (the allocation order, art. 12.2),
// the Cookie Policy moved to 2026-12-22 (optional in-app measurement, sections 2, 4, 6, 8 and 9).
const CURRENT_EDITION: Record<string, string> = {
  "termeni-si-conditii": "2026-11-29",
  confidentialitate: "2026-11-29",
  "politica-cookies": "2026-12-22",
};

const nextConfig: NextConfig = {
  async redirects() {
    return Object.entries(CURRENT_EDITION).map(([name, edition]) => ({
      source: `/${name}`,
      destination: `/${name}/${edition}`,
      permanent: false,
    }));
  },
};

export default nextConfig;
