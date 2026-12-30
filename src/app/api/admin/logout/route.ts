import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const ADMIN_COOKIE = "gpp_admin";

export async function POST() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  return NextResponse.json({ ok: true });
}
