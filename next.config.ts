import type { NextConfig } from "next";

// The undated legal addresses lead to the LAUNCH EDITIONS (the lawyer's rule, PLAN.md RG-LR-UNDATED in kluppi-app). The documents the
// waitlist used until launch (dated 26 June 2026) live at their own dated addresses, /<name>/2026-06-26. The redirect is temporary
// (307/302-style, not permanent) so a later edition can take over the undated address without a browser having cached this one.
const LAUNCH_EDITION = "2026-11-27";

const nextConfig: NextConfig = {
  async redirects() {
    return ["termeni-si-conditii", "confidentialitate", "politica-cookies"].map((name) => ({
      source: `/${name}`,
      destination: `/${name}/${LAUNCH_EDITION}`,
      permanent: false,
    }));
  },
};

export default nextConfig;
