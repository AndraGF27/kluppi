import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import LegalDocument from "../../../(legal)/LegalDocument";

// Dated archive of the policy edition dated 2026-12-30 (admin access to member accounts, the
// newsletter without the open/click sentences, the backup period; app + site), linked from the
// Kluppi app footer. Never edit policy.md by hand: a new approved version gets a new
// dated folder, and this one stays as published.
export const metadata: Metadata = {
  title: "Politica de confidențialitate — Kluppi",
  robots: { index: false, follow: false },
};

const policy = readFileSync(
  path.join(process.cwd(), "src/app/(app-legal)/confidentialitate/2026-12-30/policy.md"),
  "utf8",
);

export default function PrivacyPolicyArchive() {
  return <LegalDocument markdown={policy} plainEmphasis />;
}
