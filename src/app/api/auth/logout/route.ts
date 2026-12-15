import { NextResponse } from "next/server";
import { getAuthContext, SESSION_COOKIE_NAME } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST() {
  const ctx = await getAuthContext();
  if (ctx) {
    await prisma.authSession.update({
      where: { id: ctx.sessionId },
      data: {
        isRevoked: true,
        logoutAt: new Date(),
      },
    });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
