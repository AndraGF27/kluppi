import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LegalDocument from "../../../(legal)/LegalDocument";

// DRAFT of the next edition (kluppi-app PLAN.md RG-LAWYER-ADMIN-1223 (22)): 2026-11-29 with only the lawyer's texts of 2026-12-23 and 2026-12-25 on admin access, the newsletter and the backup period.
// Closed on the live site. To publish: rename the folder to the publication date, set the date line in policy.md,
// remove the gate below, then move the links (SiteChrome, HomeFooter) and the undated redirect (next.config.ts).
export const metadata: Metadata = {
  title: "Politica de confidențialitate — Kluppi",
  robots: { index: false, follow: false },
};

const policy = readFileSync(
  path.join(process.cwd(), "src/app/(app-legal)/confidentialitate/ciorna-2026-12/policy.md"),
  "utf8",
);

export default function PrivacyPolicyDraft() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <LegalDocument markdown={policy} plainEmphasis />;
}
