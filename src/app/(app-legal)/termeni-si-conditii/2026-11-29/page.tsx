import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import LegalDocument from "../../../(legal)/LegalDocument";

// Dated archive of the edition dated 2026-11-29 (the allocation order, art. 12.2) of the member Terms (app + site), linked from the Kluppi
// app (sign-up, checkout, footer). Never edit terms.md by hand: a new approved version gets a new
// dated folder, and this one stays as published.
export const metadata: Metadata = {
  title: "Termeni și condiții — Kluppi",
  robots: { index: false, follow: false },
};

const terms = readFileSync(
  path.join(process.cwd(), "src/app/(app-legal)/termeni-si-conditii/2026-11-29/terms.md"),
  "utf8",
);

export default function MemberTermsArchive() {
  return <LegalDocument markdown={terms} />;
}
