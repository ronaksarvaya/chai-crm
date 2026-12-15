import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const ctx = await requireVendorContext();
    const notifications = await prisma.notification.findMany({
      where: { vendorId: ctx.vendor.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ notifications });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    const body = await req.json().catch(() => ({}));
    const id = typeof body.id === "string" ? body.id : null;

    if (id) {
      await prisma.notification.updateMany({
        where: { id, vendorId: ctx.vendor.id },
        data: { isRead: true },
      });
    } else {
      await prisma.notification.updateMany({
        where: { vendorId: ctx.vendor.id, isRead: false },
        data: { isRead: true },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
