import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  generateSecureToken,
  hashPassword,
  hashToken,
  SESSION_COOKIE_NAME,
  signSessionJwt,
} from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { logAudit } from "@/lib/services/audit.service";

const registerSchema = z.object({
  businessName: z.string().min(2).max(120),
  ownerName: z.string().min(2).max(100),
  phone: z.string().min(10).max(15),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().min(4).max(300),
  password: z.string().min(6).max(100),
  privacyAccepted: z.literal(true, {
    error: "You must acknowledge the Chai CRM Privacy Policy to register.",
  }),
  policyVersion: z.string().default("1.0"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = registerSchema.parse(body);

    const existingUser = await prisma.user.findUnique({
      where: { phone: input.phone.trim() },
    });
    if (existingUser) {
      throw new ServiceError("A user with this phone number already exists.", 409);
    }

    const email = input.email?.trim() || null;
    if (email) {
      const existingEmail = await prisma.user.findUnique({ where: { email } });
      if (existingEmail) {
        throw new ServiceError("A user with this email already exists.", 409);
      }
    }

    const passwordHash = await hashPassword(input.password);
    const rawToken = generateSecureToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: input.ownerName.trim(),
          phone: input.phone.trim(),
          email,
          passwordHash,
          globalRole: "USER",
        },
      });

      const vendor = await tx.vendor.create({
        data: {
          businessName: input.businessName.trim(),
          ownerName: input.ownerName.trim(),
          phone: input.phone.trim(),
          email,
          address: input.address.trim(),
          status: "ACTIVE",
          customerQrToken: generateSecureToken(16),
        },
      });

      await tx.vendorMembership.create({
        data: {
          userId: user.id,
          vendorId: vendor.id,
          role: "VENDOR_ADMIN",
          status: "ACTIVE",
        },
      });

      const employee = await tx.employee.create({
        data: {
          vendorId: vendor.id,
          userId: user.id,
          displayName: input.ownerName.trim(),
          phone: input.phone.trim(),
          active: true,
        },
      });

      await tx.creditPermission.create({
        data: {
          vendorId: vendor.id,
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

      // Vendor main cash register + owner cash custody account
      await tx.cashAccount.create({
        data: {
          vendorId: vendor.id,
          employeeId: null,
          label: "Shop Main Register",
        },
      });

      await tx.cashAccount.create({
        data: {
          vendorId: vendor.id,
          employeeId: employee.id,
          label: `${input.ownerName.trim()} Cash Custody`,
        },
      });

      await tx.privacyConsent.create({
        data: {
          vendorId: vendor.id,
          userId: user.id,
          subjectType: "VENDOR_ADMIN",
          policyVersion: input.policyVersion,
          policyReference: "CHAI_CRM_PRIVACY_POLICY_V1",
          consentStatus: "ACCEPTED",
        },
      });

      const session = await tx.authSession.create({
        data: {
          userId: user.id,
          vendorId: vendor.id,
          tokenHash,
          expiresAt,
          userAgent: req.headers.get("user-agent") ?? undefined,
          ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
        },
      });

      await logAudit(tx, {
        vendorId: vendor.id,
        actorUserId: user.id,
        actorRole: "VENDOR_ADMIN",
        action: "VENDOR_REGISTERED",
        entityType: "Vendor",
        entityId: vendor.id,
        metadata: { businessName: vendor.businessName, policyVersion: input.policyVersion },
      });

      return { user, vendor, session };
    });

    const jwt = await signSessionJwt({
      sessionId: result.session.id,
      userId: result.user.id,
      globalRole: result.user.globalRole,
      vendorId: result.vendor.id,
    });

    const res = NextResponse.json(
      {
        user: {
          id: result.user.id,
          name: result.user.name,
          phone: result.user.phone,
          globalRole: result.user.globalRole,
        },
        vendor: {
          id: result.vendor.id,
          businessName: result.vendor.businessName,
          status: result.vendor.status,
        },
      },
      { status: 201 }
    );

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
