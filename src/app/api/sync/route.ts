import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { createSaleAtomic } from "@/lib/services/sales.service";

const syncBatchSchema = z.object({
  events: z
    .array(
      z.object({
        idempotencyKey: z.string().min(8).max(120),
        eventType: z.literal("SALE"),
        clientTimestamp: z.string().datetime(),
        payload: z.object({
          items: z
            .array(
              z.object({
                productId: z.string().min(1),
                quantity: z.number().int().positive(),
              })
            )
            .min(1),
          payments: z
            .array(
              z.object({
                method: z.enum(["CASH", "UPI", "UDHARI", "OTHER"]),
                amountPaise: z.number().int().positive(),
              })
            )
            .min(1),
          customerId: z.string().nullable().optional(),
        }),
      })
    )
    .max(50),
});

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    if (!ctx.employee) {
      throw new ServiceError("Employee profile required for sync", 403);
    }

    const body = await req.json();
    const input = syncBatchSchema.parse(body);

    const results: Array<{
      idempotencyKey: string;
      status: "PROCESSED" | "FAILED" | "CONFLICT";
      error?: string;
    }> = [];

    for (const evt of input.events) {
      try {
        await createSaleAtomic(prisma, {
          vendorId: ctx.vendor.id,
          employeeId: ctx.employee.id,
          actorUserId: ctx.user.id,
          actorRole: ctx.membershipRole,
          idempotencyKey: evt.idempotencyKey,
          items: evt.payload.items,
          payments: evt.payload.payments,
          customerId: evt.payload.customerId ?? null,
          clientCreatedAt: new Date(evt.clientTimestamp),
          isOfflineSync: true,
        });

        await prisma.syncEvent.upsert({
          where: {
            vendorId_idempotencyKey: {
              vendorId: ctx.vendor.id,
              idempotencyKey: evt.idempotencyKey,
            },
          },
          update: { status: "PROCESSED", errorMessage: null },
          create: {
            vendorId: ctx.vendor.id,
            idempotencyKey: evt.idempotencyKey,
            eventType: evt.eventType,
            status: "PROCESSED",
            clientTimestamp: new Date(evt.clientTimestamp),
          },
        });

        results.push({ idempotencyKey: evt.idempotencyKey, status: "PROCESSED" });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Sync failed";
        await prisma.syncEvent.upsert({
          where: {
            vendorId_idempotencyKey: {
              vendorId: ctx.vendor.id,
              idempotencyKey: evt.idempotencyKey,
            },
          },
          update: { status: "FAILED", errorMessage: msg },
          create: {
            vendorId: ctx.vendor.id,
            idempotencyKey: evt.idempotencyKey,
            eventType: evt.eventType,
            status: "FAILED",
            errorMessage: msg,
            clientTimestamp: new Date(evt.clientTimestamp),
          },
        });
        results.push({ idempotencyKey: evt.idempotencyKey, status: "FAILED", error: msg });
      }
    }

    return NextResponse.json({ results });
  } catch (err) {
    return handleApiError(err);
  }
}
