import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LegalDocument from "../../../(legal)/LegalDocument";

// DRAFT of the next edition (kluppi-app PLAN.md RG-LAWYER-ADMIN-1223 (22)): 2026-12-22 with only the sentence on opens and clicks removed from section 6.3.
// Closed on the live site. To publish: rename the folder to the publication date, set the date line in policy.md,
// remove the gate below, then move the links (SiteChrome, HomeFooter, CookieBanner) and the undated redirect (next.config.ts).
export const metadata: Metadata = {
  title: "Politica de cookies — Kluppi",
  robots: { index: false, follow: false },
};

const policy = readFileSync(
  path.join(process.cwd(), "src/app/(app-legal)/politica-cookies/ciorna-2026-12/policy.md"),
  "utf8",
);

export default function CookiePolicyDraft() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <LegalDocument markdown={policy} plainEmphasis />;
}
