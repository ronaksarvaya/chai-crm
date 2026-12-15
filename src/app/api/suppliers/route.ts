import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

const supplierSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().max(20).optional(),
  address: z.string().max(300).optional(),
});

export async function GET() {
  try {
    const ctx = await requireVendorContext();
    const suppliers = await prisma.supplier.findMany({
      where: { vendorId: ctx.vendor.id, active: true },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ suppliers });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const body = await req.json();
    const input = supplierSchema.parse(body);

    const supplier = await prisma.supplier.create({
      data: {
        vendorId: ctx.vendor.id,
        name: input.name.trim(),
        phone: input.phone?.trim() || null,
        address: input.address?.trim() || null,
      },
    });
    return NextResponse.json({ supplier }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
