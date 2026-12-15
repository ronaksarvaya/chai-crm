import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { createNotification } from "@/lib/services/notifications.service";

const shiftActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("START"),
    deviceInfo: z.string().max(200).optional(),
    notes: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal("END"),
    shiftId: z.string().optional(),
    notes: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal("MANUAL_CLOSE"),
    shiftId: z.string().min(1),
    endAt: z.string().datetime().optional(),
    reason: z.string().min(3).max(300),
  }),
]);

export async function GET() {
  try {
    const ctx = await requireVendorContext();
    const isAdmin = ctx.membershipRole === "VENDOR_ADMIN";

    const shifts = await prisma.attendanceShift.findMany({
      where: {
        vendorId: ctx.vendor.id,
        ...(isAdmin ? {} : { employeeId: ctx.employee?.id }),
      },
      include: {
        employee: { select: { id: true, displayName: true } },
        events: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { startAt: "desc" },
      take: 100,
    });

    const activeShift = ctx.employee
      ? shifts.find((s) => s.employeeId === ctx.employee!.id && s.status === "OPEN") ?? null
      : null;

    return NextResponse.json({ shifts, activeShift });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    const body = await req.json();
    const input = shiftActionSchema.parse(body);

    if (input.action === "START") {
      if (!ctx.employee) {
        throw new ServiceError("Employee profile required", 403);
      }
      const existingOpen = await prisma.attendanceShift.findFirst({
        where: {
          vendorId: ctx.vendor.id,
          employeeId: ctx.employee.id,
          status: "OPEN",
        },
      });
      if (existingOpen) {
        throw new ServiceError("You already have an active open shift", 409);
      }

      const shift = await prisma.$transaction(async (tx) => {
        const created = await tx.attendanceShift.create({
          data: {
            vendorId: ctx.vendor.id,
            employeeId: ctx.employee!.id,
            status: "OPEN",
            deviceInfo: input.deviceInfo ?? req.headers.get("user-agent") ?? null,
            notes: input.notes ?? null,
          },
        });
        await tx.attendanceEvent.create({
          data: {
            vendorId: ctx.vendor.id,
            shiftId: created.id,
            eventType: "SHIFT_START",
            performedById: ctx.user.id,
            reason: input.notes ?? null,
          },
        });
        return created;
      });
      return NextResponse.json({ shift }, { status: 201 });
    }

    if (input.action === "END") {
      if (!ctx.employee) {
        throw new ServiceError("Employee profile required", 403);
      }
      const openShift = await prisma.attendanceShift.findFirst({
        where: {
          vendorId: ctx.vendor.id,
          employeeId: ctx.employee.id,
          status: "OPEN",
          ...(input.shiftId ? { id: input.shiftId } : {}),
        },
      });
      if (!openShift) {
        throw new ServiceError("No active open shift found to end", 404);
      }

      const shift = await prisma.$transaction(async (tx) => {
        const updated = await tx.attendanceShift.update({
          where: { id: openShift.id },
          data: {
            status: "CLOSED",
            endAt: new Date(),
            notes: input.notes ?? openShift.notes,
          },
        });
        await tx.attendanceEvent.create({
          data: {
            vendorId: ctx.vendor.id,
            shiftId: openShift.id,
            eventType: "SHIFT_END",
            performedById: ctx.user.id,
            reason: input.notes ?? null,
          },
        });
        return updated;
      });
      return NextResponse.json({ shift });
    }

    // MANUAL_CLOSE (Vendor Admin)
    if (ctx.membershipRole !== "VENDOR_ADMIN") {
      throw new ServiceError("Only Vendor Admin can manually close shifts", 403);
    }

    const target = await prisma.attendanceShift.findFirst({
      where: { id: input.shiftId, vendorId: ctx.vendor.id },
    });
    if (!target) {
      throw new ServiceError("Shift not found", 404);
    }

    const closed = await prisma.$transaction(async (tx) => {
      const updated = await tx.attendanceShift.update({
        where: { id: target.id },
        data: {
          status: "CORRECTED",
          endAt: input.endAt ? new Date(input.endAt) : new Date(),
        },
      });
      await tx.attendanceEvent.create({
        data: {
          vendorId: ctx.vendor.id,
          shiftId: target.id,
          eventType: "MANUAL_CLOSE",
          performedById: ctx.user.id,
          reason: input.reason,
        },
      });
      await createNotification(tx, {
        vendorId: ctx.vendor.id,
        type: "ATTENDANCE_EXCEPTION",
        title: "Shift Manually Closed",
        message: `Shift ${target.id.slice(-6)} was manually closed: ${input.reason}`,
      });
      return updated;
    });

    return NextResponse.json({ shift: closed });
  } catch (err) {
    return handleApiError(err);
  }
}
