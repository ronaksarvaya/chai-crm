import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { logAudit } from "@/lib/services/audit.service";

const createEmployeeSchema = z.object({
  displayName: z.string().min(2).max(100),
  phone: z.string().min(10).max(15),
  email: z.string().email().optional().or(z.literal("")),
  password: z.string().min(6).max(100),
});

export async function GET() {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const employees = await prisma.employee.findMany({
      where: { vendorId: ctx.vendor.id },
      include: {
        user: { select: { id: true, name: true, phone: true, email: true, isActive: true } },
        creditPermission: true,
        cashAccounts: { select: { id: true, cachedBalancePaise: true } },
      },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ employees });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const body = await req.json();
    const input = createEmployeeSchema.parse(body);

    const existing = await prisma.employee.findFirst({
      where: { vendorId: ctx.vendor.id, phone: input.phone.trim() },
    });
    if (existing) {
      throw new ServiceError("An employee with this phone already exists in your shop", 409);
    }

    const passwordHash = await hashPassword(input.password);

    const employee = await prisma.$transaction(async (tx) => {
      let user = await tx.user.findUnique({ where: { phone: input.phone.trim() } });
      if (!user) {
        user = await tx.user.create({
          data: {
            name: input.displayName.trim(),
            phone: input.phone.trim(),
            email: input.email?.trim() || null,
            passwordHash,
            globalRole: "USER",
          },
        });
      }

      await tx.vendorMembership.upsert({
        where: { userId_vendorId: { userId: user.id, vendorId: ctx.vendor.id } },
        update: { role: "EMPLOYEE", status: "ACTIVE" },
        create: {
          userId: user.id,
          vendorId: ctx.vendor.id,
          role: "EMPLOYEE",
          status: "ACTIVE",
        },
      });

      const emp = await tx.employee.create({
        data: {
          vendorId: ctx.vendor.id,
          userId: user.id,
          displayName: input.displayName.trim(),
          phone: input.phone.trim(),
          active: true,
        },
      });

      // Default Udhari access is OFF for new employees
      await tx.creditPermission.create({
        data: {
          vendorId: ctx.vendor.id,
          employeeId: emp.id,
          canRecordUdhari: false,
          canCreateCustomers: false,
          canCollectRepayments: false,
          canViewCustomerBalances: false,
          canEditCustomerDetails: false,
          canRequestCreditReversal: false,
          employeeCreditLimitType: "NONE_NA",
          employeeCreditLimitPaise: null,
        },
      });

      await tx.cashAccount.create({
        data: {
          vendorId: ctx.vendor.id,
          employeeId: emp.id,
          label: `${input.displayName.trim()} Cash Custody`,
        },
      });

      await tx.privacyConsent.create({
        data: {
          vendorId: ctx.vendor.id,
          userId: user.id,
          subjectType: "EMPLOYEE",
          policyVersion: "1.0",
          policyReference: "CHAI_CRM_EMPLOYEE_DISCLOSURE_V1",
          consentStatus: "DISCLOSED",
        },
      });

      await logAudit(tx, {
        vendorId: ctx.vendor.id,
        actorUserId: ctx.user.id,
        actorRole: ctx.membershipRole,
        action: "EMPLOYEE_CREATED",
        entityType: "Employee",
        entityId: emp.id,
        metadata: { displayName: emp.displayName, phone: emp.phone },
      });

      return emp;
    });

    return NextResponse.json({ employee }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
