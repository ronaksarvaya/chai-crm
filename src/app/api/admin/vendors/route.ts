import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { generateSecureToken, hashPassword, requireSuperAdmin } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { logAudit } from "@/lib/services/audit.service";

const createVendorSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  ownerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  address: z.string().trim().min(2).max(300),
  password: z.string().min(6).max(100),
  status: z.enum(["PENDING", "ACTIVE"]).default("ACTIVE"),
  udhariInterfaceMode: z.enum(["CLASSIC", "WHATSAPP_CHAT"]).default("WHATSAPP_CHAT"),
});

const updateVendorSchema = z.object({
  vendorId: z.string().min(1),
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED"]).optional(),
  udhariInterfaceMode: z.enum(["CLASSIC", "WHATSAPP_CHAT"]).optional(),
  reason: z.string().min(3).max(300).optional(),
});

export async function GET() {
  try {
    await requireSuperAdmin();
    const vendors = await prisma.vendor.findMany({
      include: {
        _count: {
          select: { employees: true, products: true, sales: true, customers: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ vendors });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireSuperAdmin();
    const body = await req.json();
    const input = createVendorSchema.parse(body);

    const phone = input.phone.trim();
    const email = input.email?.trim() || null;

    const existingUser = await prisma.user.findUnique({ where: { phone } });
    if (existingUser) {
      throw new ServiceError("A user with this phone number already exists", 409);
    }
    if (email) {
      const existingEmail = await prisma.user.findUnique({ where: { email } });
      if (existingEmail) {
        throw new ServiceError("A user with this email already exists", 409);
      }
    }

    const passwordHash = await hashPassword(input.password);

    const vendor = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: input.ownerName.trim(),
          phone,
          email,
          passwordHash,
          globalRole: "USER",
        },
      });

      const createdVendor = await tx.vendor.create({
        data: {
          businessName: input.businessName.trim(),
          ownerName: input.ownerName.trim(),
          phone,
          email,
          address: input.address.trim(),
          status: input.status,
          udhariInterfaceMode: input.udhariInterfaceMode,
          customerQrToken: generateSecureToken(16),
        },
      });

      await tx.vendorMembership.create({
        data: {
          userId: user.id,
          vendorId: createdVendor.id,
          role: "VENDOR_ADMIN",
          status: "ACTIVE",
        },
      });

      const employee = await tx.employee.create({
        data: {
          vendorId: createdVendor.id,
          userId: user.id,
          displayName: input.ownerName.trim(),
          phone,
          active: true,
        },
      });

      await tx.creditPermission.create({
        data: {
          vendorId: createdVendor.id,
          employeeId: employee.id,
          canRecordUdhari: true,
          canCreateCustomers: true,
          canCollectRepayments: true,
          canViewCustomerBalances: true,
          canEditCustomerDetails: true,
          canRequestCreditReversal: true,
          employeeCreditLimitType: "NONE_NA",
        },
      });

      await tx.cashAccount.createMany({
        data: [
          { vendorId: createdVendor.id, employeeId: null, label: "Shop Main Register" },
          {
            vendorId: createdVendor.id,
            employeeId: employee.id,
            label: `${input.ownerName.trim()} Cash Custody`,
          },
        ],
      });

      await tx.privacyConsent.create({
        data: {
          vendorId: createdVendor.id,
          userId: user.id,
          subjectType: "VENDOR_ADMIN",
          policyVersion: "1.0",
          policyReference: "CHAI_CRM_ADMIN_PROVISIONED_V1",
          consentStatus: "DISCLOSED",
        },
      });

      await logAudit(tx, {
        vendorId: createdVendor.id,
        actorUserId: ctx.user.id,
        actorRole: ctx.user.globalRole,
        action: "VENDOR_CREATED_BY_SUPER_ADMIN",
        entityType: "Vendor",
        entityId: createdVendor.id,
        metadata: { businessName: createdVendor.businessName, ownerPhone: phone },
      });

      return createdVendor;
    });

    return NextResponse.json({ vendor }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await requireSuperAdmin();
    const body = await req.json();
    const input = updateVendorSchema.parse(body);

    const existing = await prisma.vendor.findUnique({ where: { id: input.vendorId } });
    if (!existing) {
      throw new ServiceError("Vendor not found", 404);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const v = await tx.vendor.update({
        where: { id: existing.id },
        data: {
          ...(input.status ? { status: input.status } : {}),
          ...(input.udhariInterfaceMode ? { udhariInterfaceMode: input.udhariInterfaceMode } : {}),
        },
      });

      await logAudit(tx, {
        vendorId: existing.id,
        actorUserId: ctx.user.id,
        actorRole: ctx.user.globalRole,
        action: input.udhariInterfaceMode
          ? `VENDOR_INTERFACE_${input.udhariInterfaceMode}`
          : `VENDOR_STATUS_${input.status ?? existing.status}`,
        entityType: "Vendor",
        entityId: existing.id,
        metadata: {
          previousStatus: existing.status,
          newStatus: input.status ?? existing.status,
          previousInterface: existing.udhariInterfaceMode,
          newInterface: input.udhariInterfaceMode ?? existing.udhariInterfaceMode,
          reason: input.reason ?? "Updated by Super Admin",
        },
      });

      return v;
    });

    return NextResponse.json({ vendor: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
