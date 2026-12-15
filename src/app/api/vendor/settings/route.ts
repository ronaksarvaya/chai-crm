import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, requireVendorContext } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { logAudit } from "@/lib/services/audit.service";

const settingsSchema = z.object({
  businessName: z.string().min(2).max(120).optional(),
  address: z.string().min(4).max(300).optional(),
  udhariApprovalMode: z.enum(["AUTO_WITHIN_LIMIT", "ABOVE_THRESHOLD", "EVERY_CREDIT_SALE"]).optional(),
  udhariApprovalThreshold: z.number().int().nonnegative().optional(),
  requireActiveShiftForSales: z.boolean().optional(),
  offlineUdhariEnabled: z.boolean().optional(),
  offlineUdhariLimitPaise: z.number().int().nonnegative().optional(),
  vendorVerificationPin: z.string().min(4).max(8).optional(),
});

export async function GET() {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const vendor = await prisma.vendor.findUnique({
      where: { id: ctx.vendor.id },
      select: {
        id: true,
        businessName: true,
        ownerName: true,
        phone: true,
        email: true,
        address: true,
        status: true,
        customerQrToken: true,
        udhariApprovalMode: true,
        udhariApprovalThreshold: true,
        requireActiveShiftForSales: true,
        offlineUdhariEnabled: true,
        offlineUdhariLimitPaise: true,
      },
    });
    return NextResponse.json({ vendor });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const body = await req.json();
    const input = settingsSchema.parse(body);

    const data: Record<string, unknown> = { ...input };
    delete data.vendorVerificationPin;
    if (input.vendorVerificationPin) {
      data.vendorVerificationPinHash = await hashPassword(input.vendorVerificationPin);
    }

    const vendor = await prisma.vendor.update({
      where: { id: ctx.vendor.id },
      data,
      select: {
        id: true,
        businessName: true,
        udhariApprovalMode: true,
        udhariApprovalThreshold: true,
        requireActiveShiftForSales: true,
        offlineUdhariEnabled: true,
        offlineUdhariLimitPaise: true,
      },
    });

    await logAudit(prisma, {
      vendorId: ctx.vendor.id,
      actorUserId: ctx.user.id,
      actorRole: ctx.membershipRole,
      action: "VENDOR_SETTINGS_UPDATED",
      entityType: "Vendor",
      entityId: ctx.vendor.id,
    });

    return NextResponse.json({ vendor });
  } catch (err) {
    return handleApiError(err);
  }
}
