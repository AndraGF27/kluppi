import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const REFERRAL_CODE_REGEX = /^[A-HJ-NP-Za-km-z2-9]{8}$/;
const SIGNUP_URL = "https://app.kluppi.com/signup";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  // Live since 2026-11-28 (Andra: "Can't we do point 3 tonight?"): while the app keeps its password
  // (the soft launch keeps it and gives it to the waitlist: kluppi-app PLAN.md `RG-SOFT-LAUNCH`), a click
  // lands on the app's password check instead of a 404 (LAUNCH_PLAN C1, "Order matters").
  const { code } = await params;

  if (!REFERRAL_CODE_REGEX.test(code)) {
    return NextResponse.redirect(SIGNUP_URL, 307);
  }

  return NextResponse.redirect(
    `${SIGNUP_URL}?ref=${encodeURIComponent(code)}`,
    307
  );
}
