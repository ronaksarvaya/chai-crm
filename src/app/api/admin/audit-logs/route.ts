import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  try {
    await requireSuperAdmin();
    const vendorId = req.nextUrl.searchParams.get("vendorId") || undefined;
    const logs = await prisma.auditLog.findMany({
      where: vendorId ? { vendorId } : undefined,
      include: {
        actor: { select: { name: true, phone: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return NextResponse.json({ logs });
  } catch (err) {
    return handleApiError(err);
  }
}
