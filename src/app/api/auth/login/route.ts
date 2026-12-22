import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  generateSecureToken,
  hashToken,
  SESSION_COOKIE_NAME,
  signSessionJwt,
  verifyPassword,
} from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";

const loginSchema = z.object({
  identifier: z.string().min(3), // phone or email
  password: z.string().min(1),
  vendorId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = loginSchema.parse(body);
    const identifier = input.identifier.trim();

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ phone: identifier }, { email: identifier }],
      },
      include: {
        memberships: {
          where: { status: "ACTIVE" },
          include: { vendor: true },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new ServiceError("Invalid credentials", 401);
    }

    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) {
      throw new ServiceError("Invalid credentials", 401);
    }

    let selectedVendorId: string | null = null;
    let membershipRole: string | null = null;

    if (user.globalRole !== "SUPER_ADMIN") {
      if (user.memberships.length === 0) {
        throw new ServiceError("No active shop membership found for this account", 403);
      }
      const chosen = input.vendorId
        ? user.memberships.find((m) => m.vendorId === input.vendorId)
        : user.memberships[0];

      if (!chosen) {
        throw new ServiceError("Invalid shop selection", 403);
      }
      if (chosen.vendor.status === "SUSPENDED") {
        throw new ServiceError("This vendor account is currently suspended", 403);
      }
      selectedVendorId = chosen.vendorId;
      membershipRole = chosen.role;
    }

    const rawToken = generateSecureToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const session = await prisma.authSession.create({
      data: {
        userId: user.id,
        vendorId: selectedVendorId,
        tokenHash,
        expiresAt,
        userAgent: req.headers.get("user-agent") ?? undefined,
        ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
      },
    });

    const jwt = await signSessionJwt({
      sessionId: session.id,
      userId: user.id,
      globalRole: user.globalRole,
      vendorId: selectedVendorId,
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        globalRole: user.globalRole,
      },
      vendorId: selectedVendorId,
      membershipRole,
      redirectTo: user.globalRole === "SUPER_ADMIN" ? "/admin" : "/app",
    });

    const isHttps =
      req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";

    res.cookies.set(SESSION_COOKIE_NAME, jwt, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      expires: expiresAt,
    });

    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
