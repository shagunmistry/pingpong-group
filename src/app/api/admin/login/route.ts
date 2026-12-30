import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE = "gpp_admin";
const MAX_AGE = 60 * 60 * 24 * 30;
const TOKEN_CONTEXT = "gpp-league-admin-v1";

function adminPassword(): string {
  return process.env.LEAGUE_ADMIN_PASSWORD ?? "";
}

function sessionToken(password: string): string {
  return crypto
    .createHmac("sha256", password)
    .update(TOKEN_CONTEXT)
    .digest("base64url");
}

function passwordMatches(supplied: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(supplied).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const expected = adminPassword();
  if (!expected) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Admin password is not configured. Set LEAGUE_ADMIN_PASSWORD in .env.local (and in Vercel).",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const supplied =
    body && typeof body === "object" && "password" in body
      ? String((body as { password?: unknown }).password ?? "")
      : "";

  if (!passwordMatches(supplied, expected)) {
    return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
  }

  const store = await cookies();
  store.set(ADMIN_COOKIE, sessionToken(expected), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });

  return NextResponse.json({ ok: true });
}
