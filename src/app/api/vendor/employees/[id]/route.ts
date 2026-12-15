import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { logAudit } from "@/lib/services/audit.service";

const LIMIT_MAP: Record<string, number | null> = {
  NONE_NA: null,
  FIXED_50: 5000,
  FIXED_100: 10000,
  FIXED_200: 20000,
  FIXED_500: 50000,
  FIXED_1000: 100000,
};

const updateEmployeeSchema = z.object({
  active: z.boolean().optional(),
  displayName: z.string().min(2).max(100).optional(),
  creditPermission: z
    .object({
      canRecordUdhari: z.boolean().optional(),
      canCreateCustomers: z.boolean().optional(),
      canCollectRepayments: z.boolean().optional(),
      canViewCustomerBalances: z.boolean().optional(),
      canEditCustomerDetails: z.boolean().optional(),
      canRequestCreditReversal: z.boolean().optional(),
      employeeCreditLimitType: z
        .enum(["NONE_NA", "FIXED_50", "FIXED_100", "FIXED_200", "FIXED_500", "FIXED_1000", "CUSTOM"])
        .optional(),
      employeeCreditLimitPaise: z.number().int().nonnegative().nullable().optional(),
    })
    .optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const { id } = await context.params;
    const body = await req.json();
    const input = updateEmployeeSchema.parse(body);

    const existing = await prisma.employee.findFirst({
      where: { id, vendorId: ctx.vendor.id },
      include: { creditPermission: true },
    });
    if (!existing) {
      throw new ServiceError("Employee not found", 404);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const emp = await tx.employee.update({
        where: { id: existing.id },
        data: {
          active: input.active ?? existing.active,
          displayName: input.displayName?.trim() ?? existing.displayName,
        },
      });

      if (input.active !== undefined) {
        await tx.vendorMembership.updateMany({
          where: { vendorId: ctx.vendor.id, userId: existing.userId },
          data: { status: input.active ? "ACTIVE" : "INACTIVE" },
        });
      }

      if (input.creditPermission) {
        const limitType =
          input.creditPermission.employeeCreditLimitType ??
          existing.creditPermission?.employeeCreditLimitType ??
          "NONE_NA";
        const limitPaise =
          limitType === "CUSTOM"
            ? input.creditPermission.employeeCreditLimitPaise ?? 0
            : LIMIT_MAP[limitType] ?? null;

        await tx.creditPermission.upsert({
          where: { employeeId: existing.id },
          update: {
            canRecordUdhari: input.creditPermission.canRecordUdhari,
            canCreateCustomers: input.creditPermission.canCreateCustomers,
            canCollectRepayments: input.creditPermission.canCollectRepayments,
            canViewCustomerBalances: input.creditPermission.canViewCustomerBalances,
            canEditCustomerDetails: input.creditPermission.canEditCustomerDetails,
            canRequestCreditReversal: input.creditPermission.canRequestCreditReversal,
            employeeCreditLimitType: limitType,
            employeeCreditLimitPaise: limitPaise,
          },
          create: {
            vendorId: ctx.vendor.id,
            employeeId: existing.id,
            canRecordUdhari: input.creditPermission.canRecordUdhari ?? false,
            canCreateCustomers: input.creditPermission.canCreateCustomers ?? false,
            canCollectRepayments: input.creditPermission.canCollectRepayments ?? false,
            canViewCustomerBalances: input.creditPermission.canViewCustomerBalances ?? false,
            canEditCustomerDetails: input.creditPermission.canEditCustomerDetails ?? false,
            canRequestCreditReversal: input.creditPermission.canRequestCreditReversal ?? false,
            employeeCreditLimitType: limitType,
            employeeCreditLimitPaise: limitPaise,
          },
        });
      }

      await logAudit(tx, {
        vendorId: ctx.vendor.id,
        actorUserId: ctx.user.id,
        actorRole: ctx.membershipRole,
        action: "EMPLOYEE_UPDATED",
        entityType: "Employee",
        entityId: existing.id,
        metadata: input as Record<string, unknown>,
      });

      return emp;
    });

    return NextResponse.json({ employee: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
