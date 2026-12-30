import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const ADMIN_COOKIE = "gpp_admin";
const TOKEN_CONTEXT = "gpp-league-admin-v1";

function sessionToken(password: string): string {
  return crypto
    .createHmac("sha256", password)
    .update(TOKEN_CONTEXT)
    .digest("base64url");
}

export async function GET() {
  const expected = process.env.LEAGUE_ADMIN_PASSWORD ?? "";
  if (!expected) {
    return NextResponse.json({ authenticated: false, configured: false });
  }
  const token = (await cookies()).get(ADMIN_COOKIE)?.value ?? "";
  const valid = token.length > 0 && token === sessionToken(expected);
  return NextResponse.json({ authenticated: valid, configured: true });
}
