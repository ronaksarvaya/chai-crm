import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { generateSecureToken, requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { normalizeIndianPhone } from "@/lib/format";

const importSchema = z.object({
  source: z.enum(["PHONE_PICKER", "VCF_IMPORT", "MANUAL"]).default("PHONE_PICKER"),
  contacts: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(100),
        phone: z.string().trim().min(6).max(25),
      })
    )
    .min(1)
    .max(500),
});

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    if (
      ctx.membershipRole !== "VENDOR_ADMIN" &&
      !ctx.employee?.creditPermission?.canCreateCustomers
    ) {
      throw new ServiceError("You do not have permission to create customers", 403);
    }

    const body = await req.json();
    const input = importSchema.parse(body);

    const existing = await prisma.customer.findMany({
      where: { vendorId: ctx.vendor.id },
      select: { phone: true },
    });
    const existingPhones = new Set(existing.map((c) => normalizeIndianPhone(c.phone)));

    let importedCount = 0;
    const rejectedDuplicates: Array<{ name: string; phone: string }> = [];

    await prisma.$transaction(async (tx) => {
      for (const item of input.contacts) {
        const normalizedPhone = normalizeIndianPhone(item.phone);
        if (normalizedPhone.length < 7 || existingPhones.has(normalizedPhone)) {
          rejectedDuplicates.push({ name: item.name.trim(), phone: normalizedPhone || item.phone });
          continue;
        }
        existingPhones.add(normalizedPhone);

        const created = await tx.customer.create({
          data: {
            vendorId: ctx.vendor.id,
            name: item.name.trim(),
            phone: normalizedPhone,
            contactSource: input.source,
            creditLimitPaise: 50000, // ₹500 default
            selfServiceToken: generateSecureToken(16),
            createdById: ctx.user.id,
          },
        });

        await tx.customerCreditAccount.create({
          data: {
            vendorId: ctx.vendor.id,
            customerId: created.id,
            cachedBalancePaise: 0,
            lastPreviewText: "Imported contact",
          },
        });

        importedCount += 1;
      }
    });

    if (importedCount === 0 && rejectedDuplicates.length > 0) {
      return NextResponse.json(
        {
          error: `Rejected ${rejectedDuplicates.length} duplicate contact(s): phone number already exists in the system.`,
          importedCount: 0,
          skippedDuplicates: rejectedDuplicates.length,
          rejectedDuplicates,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        importedCount,
        skippedDuplicates: rejectedDuplicates.length,
        rejectedDuplicates,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
