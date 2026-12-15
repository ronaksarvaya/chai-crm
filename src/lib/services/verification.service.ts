import type { PaymentVerificationMethod, PrismaClient } from "@prisma/client";
import { ServiceError } from "../api-utils";
import { generateOtpCode, generateSecureToken, hashToken, verifyPassword } from "../auth";
import { createNotification } from "./notifications.service";

export async function initiatePaymentVerification(
  db: PrismaClient,
  params: {
    vendorId: string;
    paymentId: string;
    method: PaymentVerificationMethod;
  }
) {
  const payment = await db.customerPayment.findFirst({
    where: { id: params.paymentId, vendorId: params.vendorId },
    include: { customer: true, verification: true },
  });

  if (!payment) {
    throw new ServiceError("Payment record not found", 404);
  }
  if (payment.verification && payment.verification.status === "CUSTOMER_ACKNOWLEDGED") {
    throw new ServiceError("Payment is already customer-acknowledged", 400);
  }

  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  let plainOtp: string | undefined;
  let plainToken: string | undefined;
  let otpHash: string | null = null;
  let tokenHash: string | null = null;

  if (params.method === "OTP") {
    plainOtp = generateOtpCode();
    otpHash = hashToken(plainOtp);
  } else if (params.method === "CUSTOMER_QR" || params.method === "SECURE_LINK") {
    plainToken = generateSecureToken(24);
    tokenHash = hashToken(plainToken);
  }

  const verification = await db.paymentVerification.upsert({
    where: { paymentId: payment.id },
    update: {
      method: params.method,
      status: "PENDING_CUSTOMER_ACK",
      otpHash,
      tokenHash,
      expiresAt,
      attempts: 0,
      verifiedAt: null,
    },
    create: {
      vendorId: params.vendorId,
      paymentId: payment.id,
      method: params.method,
      status: "PENDING_CUSTOMER_ACK",
      otpHash,
      tokenHash,
      expiresAt,
      attempts: 0,
      maxAttempts: 5,
    },
  });

  await db.customerPayment.update({
    where: { id: payment.id },
    data: { verificationStatus: "PENDING_CUSTOMER_ACK" },
  });

  // Note: OTP is never logged. Returned only to delivery/UI channel for customer entry.
  return {
    verificationId: verification.id,
    method: verification.method,
    expiresAt: verification.expiresAt,
    otpForCustomerDelivery: plainOtp,
    confirmToken: plainToken,
  };
}

export async function confirmPaymentVerification(
  db: PrismaClient,
  params: {
    paymentId?: string;
    otp?: string;
    confirmToken?: string;
    vendorPin?: string;
    deviceMetadata?: string;
  }
) {
  let verification;
  if (params.confirmToken) {
    verification = await db.paymentVerification.findUnique({
      where: { tokenHash: hashToken(params.confirmToken) },
      include: { payment: { include: { customer: true } }, vendor: true },
    });
  } else if (params.paymentId) {
    verification = await db.paymentVerification.findUnique({
      where: { paymentId: params.paymentId },
      include: { payment: { include: { customer: true } }, vendor: true },
    });
  }

  if (!verification) {
    throw new ServiceError("Verification challenge not found", 404);
  }
  if (verification.status === "CUSTOMER_ACKNOWLEDGED") {
    throw new ServiceError("Verification token/OTP has already been used", 400);
  }
  if (verification.attempts >= verification.maxAttempts) {
    throw new ServiceError("Maximum verification attempts exceeded", 429);
  }
  if (verification.expiresAt && verification.expiresAt < new Date()) {
    throw new ServiceError("Verification code has expired", 400);
  }

  let isValid = false;
  if (verification.method === "OTP") {
    if (!params.otp || !verification.otpHash) {
      isValid = false;
    } else {
      isValid = hashToken(params.otp.trim()) === verification.otpHash;
    }
  } else if (verification.method === "CUSTOMER_QR" || verification.method === "SECURE_LINK") {
    isValid = Boolean(params.confirmToken && verification.tokenHash === hashToken(params.confirmToken));
  } else if (verification.method === "VENDOR_PIN") {
    if (params.vendorPin && verification.vendor.vendorVerificationPinHash) {
      isValid = await verifyPassword(params.vendorPin, verification.vendor.vendorVerificationPinHash);
    }
  } else if (verification.method === "PRINTED_RECEIPT") {
    isValid = true;
  }

  if (!isValid) {
    await db.paymentVerification.update({
      where: { id: verification.id },
      data: { attempts: { increment: 1 } },
    });
    throw new ServiceError("Invalid verification code", 400);
  }

  const now = new Date();
  await db.$transaction(async (tx) => {
    await tx.paymentVerification.update({
      where: { id: verification.id },
      data: {
        status: "CUSTOMER_ACKNOWLEDGED",
        verifiedAt: now,
        deviceMetadata: params.deviceMetadata ?? null,
      },
    });

    await tx.customerPayment.update({
      where: { id: verification.paymentId },
      data: { verificationStatus: "CUSTOMER_ACKNOWLEDGED" },
    });

    await createNotification(tx, {
      vendorId: verification.vendorId,
      type: "PAYMENT_VERIFIED",
      title: `Payment verified: ${verification.payment.customer.name}`,
      message: `Customer acknowledged ₹${(verification.payment.amountPaise / 100).toFixed(2)} (${verification.payment.receiptNumber}) via ${verification.method}.`,
    });
  });

  return { verified: true, verifiedAt: now, paymentId: verification.paymentId };
}
