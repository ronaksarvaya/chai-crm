import crypto from "crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./db";
import type { GlobalRole, MembershipRole, VendorStatus } from "@prisma/client";

export const SESSION_COOKIE_NAME = "chaicrm_session";

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET || "dev-only-change-in-prod-32-chars-minimum";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function hashToken(token: string): string {
  const salt = process.env.OTP_SECRET || "dev-otp-secret-change-in-prod";
  return crypto.createHmac("sha256", salt).update(token).digest("hex");
}

export function generateSecureToken(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function generateOtpCode(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export interface SessionPayload {
  sessionId: string;
  userId: string;
  globalRole: GlobalRole;
  vendorId?: string | null;
}

export async function signSessionJwt(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionJwt(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sessionId || !payload.userId || !payload.globalRole) return null;
    return {
      sessionId: String(payload.sessionId),
      userId: String(payload.userId),
      globalRole: payload.globalRole as GlobalRole,
      vendorId: payload.vendorId ? String(payload.vendorId) : null,
    };
  } catch {
    return null;
  }
}

export interface AuthContext {
  sessionId: string;
  user: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    globalRole: GlobalRole;
  };
  vendor: {
    id: string;
    businessName: string;
    status: VendorStatus;
    requireActiveShiftForSales: boolean;
    udhariApprovalMode: string;
    udhariApprovalThreshold: number;
    udhariInterfaceMode: "CLASSIC" | "WHATSAPP_CHAT";
    offlineUdhariEnabled: boolean;
    offlineUdhariLimitPaise: number;
  } | null;
  membershipRole: MembershipRole | null;
  employee: {
    id: string;
    displayName: string;
    active: boolean;
    creditPermission: {
      canRecordUdhari: boolean;
      canCreateCustomers: boolean;
      canCollectRepayments: boolean;
      canViewCustomerBalances: boolean;
      canEditCustomerDetails: boolean;
      canRequestCreditReversal: boolean;
      employeeCreditLimitType: string;
      employeeCreditLimitPaise: number | null;
    } | null;
  } | null;
}

export async function getAuthContext(): Promise<AuthContext | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const jwt = await verifySessionJwt(token);
  if (!jwt) return null;

  const session = await prisma.authSession.findUnique({
    where: { id: jwt.sessionId },
    include: {
      user: true,
      vendor: true,
    },
  });

  if (!session || session.isRevoked || session.expiresAt < new Date() || !session.user.isActive) {
    return null;
  }

  let membershipRole: MembershipRole | null = null;
  let employeeData: AuthContext["employee"] = null;

  if (session.vendorId && session.vendor) {
    const membership = await prisma.vendorMembership.findUnique({
      where: {
        userId_vendorId: {
          userId: session.userId,
          vendorId: session.vendorId,
        },
      },
    });
    if (!membership || membership.status !== "ACTIVE") {
      return null;
    }
    membershipRole = membership.role;

    const emp = await prisma.employee.findUnique({
      where: {
        vendorId_userId: {
          vendorId: session.vendorId,
          userId: session.userId,
        },
      },
      include: {
        creditPermission: true,
      },
    });

    if (emp) {
      employeeData = {
        id: emp.id,
        displayName: emp.displayName,
        active: emp.active,
        creditPermission: emp.creditPermission
          ? {
              canRecordUdhari: emp.creditPermission.canRecordUdhari,
              canCreateCustomers: emp.creditPermission.canCreateCustomers,
              canCollectRepayments: emp.creditPermission.canCollectRepayments,
              canViewCustomerBalances: emp.creditPermission.canViewCustomerBalances,
              canEditCustomerDetails: emp.creditPermission.canEditCustomerDetails,
              canRequestCreditReversal: emp.creditPermission.canRequestCreditReversal,
              employeeCreditLimitType: emp.creditPermission.employeeCreditLimitType,
              employeeCreditLimitPaise: emp.creditPermission.employeeCreditLimitPaise,
            }
          : null,
      };
    }
  }

  return {
    sessionId: session.id,
    user: {
      id: session.user.id,
      name: session.user.name,
      phone: session.user.phone,
      email: session.user.email,
      globalRole: session.user.globalRole,
    },
    vendor: session.vendor
      ? {
          id: session.vendor.id,
          businessName: session.vendor.businessName,
          status: session.vendor.status,
          requireActiveShiftForSales: session.vendor.requireActiveShiftForSales,
          udhariApprovalMode: session.vendor.udhariApprovalMode,
          udhariApprovalThreshold: session.vendor.udhariApprovalThreshold,
          udhariInterfaceMode: session.vendor.udhariInterfaceMode,
          offlineUdhariEnabled: session.vendor.offlineUdhariEnabled,
          offlineUdhariLimitPaise: session.vendor.offlineUdhariLimitPaise,
        }
      : null,
    membershipRole,
    employee: employeeData,
  };
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function requireAuth(): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) throw new AuthError("Unauthorized", 401);
  return ctx;
}

export async function requireVendorContext(options?: { adminOnly?: boolean }): Promise<
  AuthContext & { vendor: NonNullable<AuthContext["vendor"]>; membershipRole: MembershipRole }
> {
  const ctx = await requireAuth();
  if (!ctx.vendor || !ctx.membershipRole) {
    throw new AuthError("Vendor context required", 403);
  }
  if (ctx.vendor.status === "SUSPENDED") {
    throw new AuthError("Vendor account is suspended", 403);
  }
  if (options?.adminOnly && ctx.membershipRole !== "VENDOR_ADMIN") {
    throw new AuthError("Vendor Admin permission required", 403);
  }
  return ctx as AuthContext & { vendor: NonNullable<AuthContext["vendor"]>; membershipRole: MembershipRole };
}

export async function requireSuperAdmin(): Promise<AuthContext> {
  const ctx = await requireAuth();
  if (ctx.user.globalRole !== "SUPER_ADMIN") {
    throw new AuthError("Super Admin permission required", 403);
  }
  return ctx;
}
