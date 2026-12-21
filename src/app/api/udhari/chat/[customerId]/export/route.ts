import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { computeLedgerBalancePaise, formatWhatsAppChatTxt } from "@/lib/services/udhari.service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ customerId: string }> }
) {
  try {
    const ctx = await requireVendorContext();
    const { customerId } = await context.params;

    const customer = await prisma.customer.findFirst({
      where: { id: customerId, vendorId: ctx.vendor.id },
    });
    if (!customer) {
      throw new ServiceError("Customer not found", 404);
    }

    const [transactions, outstandingPaise] = await Promise.all([
      prisma.creditTransaction.findMany({
        where: { vendorId: ctx.vendor.id, customerId: customer.id },
        orderBy: { createdAt: "asc" },
      }),
      computeLedgerBalancePaise(prisma, ctx.vendor.id, customer.id),
    ]);

    const txt = formatWhatsAppChatTxt({
      vendorName: ctx.vendor.businessName,
      customerName: customer.name,
      customerPhone: customer.phone,
      outstandingPaise,
      transactions,
    });

    const safeName = customer.name.replace(/[^a-zA-Z0-9_-]/g, "_");
    const safePhone = customer.phone.replace(/[^0-9]/g, "");
    const filename = `${safeName}_${safePhone}.txt`;

    return new NextResponse(txt, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
