import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { logAudit } from "@/lib/services/audit.service";

function escapeCsvCell(val: unknown): string {
  const s = val === null || val === undefined ? "" : val instanceof Date ? val.toISOString() : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escapeXml(val: unknown): string {
  const s = val === null || val === undefined ? "" : val instanceof Date ? val.toISOString() : String(val);
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function rowsToCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.map(escapeCsvCell).join(",")];
  for (const r of rows) {
    lines.push(headers.map((h) => escapeCsvCell(r[h])).join(","));
  }
  return lines.join("\r\n");
}

function rowsToSpreadsheetXml(rows: Record<string, unknown>[], sheetName: string): string {
  const headers = rows.length > 0 ? Object.keys(rows[0]) : ["empty"];
  const headerXml = `<Row>${headers.map((h) => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join("")}</Row>`;
  const bodyXml = rows
    .map(
      (r) =>
        `<Row>${headers
          .map((h) => `<Cell><Data ss:Type="String">${escapeXml(r[h])}</Data></Cell>`)
          .join("")}</Row>`
    )
    .join("");
  return `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="${escapeXml(sheetName)}"><Table>${headerXml}${bodyXml}</Table></Worksheet></Workbook>`;
}

const ALLOWED_VIEWS = [
  "vendors",
  "employees",
  "products",
  "sales",
  "customers",
  "credit_transactions",
  "repayments",
  "payment_allocations",
  "disputes",
  "stock_receipts",
  "stock_movements",
  "attendance",
  "cash_custody",
  "cash_handovers",
  "audit_logs",
] as const;

type ExplorerView = (typeof ALLOWED_VIEWS)[number];

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireSuperAdmin();
    const { searchParams } = req.nextUrl;
    const view = (searchParams.get("view") ?? "sales") as ExplorerView;
    if (!ALLOWED_VIEWS.includes(view)) {
      throw new ServiceError(`Unsupported explorer view: ${view}`, 400);
    }

    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? 25)));
    const search = searchParams.get("search")?.trim() || "";
    const vendorId = searchParams.get("vendorId")?.trim() || undefined;
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";
    const format = searchParams.get("format"); // csv | xlsx | null

    const skip = format ? 0 : (page - 1) * pageSize;
    const take = format ? 2000 : pageSize;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let rows: Record<string, any>[] = [];
    let total = 0;

    switch (view) {
      case "vendors": {
        const where = search
          ? {
              OR: [
                { businessName: { contains: search, mode: "insensitive" as const } },
                { ownerName: { contains: search, mode: "insensitive" as const } },
                { phone: { contains: search } },
              ],
            }
          : {};
        [total, rows] = await Promise.all([
          prisma.vendor.count({ where }),
          prisma.vendor.findMany({
            where,
            select: {
              id: true,
              businessName: true,
              ownerName: true,
              phone: true,
              status: true,
              createdAt: true,
            },
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "employees": {
        const where = {
          ...(vendorId ? { vendorId } : {}),
          ...(search ? { displayName: { contains: search, mode: "insensitive" as const } } : {}),
        };
        [total, rows] = await Promise.all([
          prisma.employee.count({ where }),
          prisma.employee.findMany({
            where,
            select: {
              id: true,
              vendorId: true,
              displayName: true,
              phone: true,
              active: true,
              createdAt: true,
            },
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "products": {
        const where = {
          ...(vendorId ? { vendorId } : {}),
          ...(search ? { name: { contains: search, mode: "insensitive" as const } } : {}),
        };
        [total, rows] = await Promise.all([
          prisma.product.count({ where }),
          prisma.product.findMany({
            where,
            select: {
              id: true,
              vendorId: true,
              name: true,
              productType: true,
              unit: true,
              sellingPricePaise: true,
              purchasePricePaise: true,
              active: true,
              createdAt: true,
            },
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "sales": {
        const where = {
          ...(vendorId ? { vendorId } : {}),
          ...(search ? { id: { contains: search } } : {}),
        };
        [total, rows] = await Promise.all([
          prisma.sale.count({ where }),
          prisma.sale.findMany({
            where,
            select: {
              id: true,
              vendorId: true,
              employeeId: true,
              customerId: true,
              totalPaise: true,
              status: true,
              isOfflineSync: true,
              serverCreatedAt: true,
            },
            orderBy: { serverCreatedAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "customers": {
        const where = {
          ...(vendorId ? { vendorId } : {}),
          ...(search
            ? {
                OR: [
                  { name: { contains: search, mode: "insensitive" as const } },
                  { phone: { contains: search } },
                ],
              }
            : {}),
        };
        [total, rows] = await Promise.all([
          prisma.customer.count({ where }),
          prisma.customer.findMany({
            where,
            select: {
              id: true,
              vendorId: true,
              name: true,
              phone: true,
              creditLimitPaise: true,
              status: true,
              createdAt: true,
            },
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "credit_transactions": {
        const where = { ...(vendorId ? { vendorId } : {}) };
        const [c, r] = await Promise.all([
          prisma.creditTransaction.count({ where }),
          prisma.creditTransaction.findMany({
            where,
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        total = c;
        rows = r;
        break;
      }
      case "repayments": {
        const where = { ...(vendorId ? { vendorId } : {}) };
        [total, rows] = await Promise.all([
          prisma.customerPayment.count({ where }),
          prisma.customerPayment.findMany({
            where,
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "payment_allocations": {
        [total, rows] = await Promise.all([
          prisma.paymentAllocation.count(),
          prisma.paymentAllocation.findMany({
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "disputes": {
        const where = { ...(vendorId ? { vendorId } : {}) };
        [total, rows] = await Promise.all([
          prisma.creditDispute.count({ where }),
          prisma.creditDispute.findMany({
            where,
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "stock_receipts": {
        const where = { ...(vendorId ? { vendorId } : {}) };
        [total, rows] = await Promise.all([
          prisma.stockReceipt.count({ where }),
          prisma.stockReceipt.findMany({
            where,
            orderBy: { receiptDate: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "stock_movements": {
        const where = { ...(vendorId ? { vendorId } : {}) };
        [total, rows] = await Promise.all([
          prisma.stockMovement.count({ where }),
          prisma.stockMovement.findMany({
            where,
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "attendance": {
        const where = { ...(vendorId ? { vendorId } : {}) };
        [total, rows] = await Promise.all([
          prisma.attendanceShift.count({ where }),
          prisma.attendanceShift.findMany({
            where,
            orderBy: { startAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "cash_custody": {
        const where = { ...(vendorId ? { vendorId } : {}) };
        [total, rows] = await Promise.all([
          prisma.cashClosing.count({ where }),
          prisma.cashClosing.findMany({
            where,
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "cash_handovers": {
        const where = { ...(vendorId ? { vendorId } : {}) };
        [total, rows] = await Promise.all([
          prisma.cashHandover.count({ where }),
          prisma.cashHandover.findMany({
            where,
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
      case "audit_logs": {
        const where = { ...(vendorId ? { vendorId } : {}) };
        [total, rows] = await Promise.all([
          prisma.auditLog.count({ where }),
          prisma.auditLog.findMany({
            where,
            orderBy: { createdAt: sortOrder },
            skip,
            take,
          }),
        ]);
        break;
      }
    }

    if (format === "csv" || format === "xlsx") {
      await logAudit(prisma, {
        vendorId: vendorId ?? null,
        actorUserId: ctx.user.id,
        actorRole: ctx.user.globalRole,
        action: `DATA_EXPORT_${format.toUpperCase()}`,
        entityType: view,
        entityId: vendorId ?? "ALL",
        metadata: { rowCount: rows.length },
      });

      if (format === "csv") {
        const csv = rowsToCsv(rows);
        return new NextResponse(csv, {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="chaicrm-${view}.csv"`,
          },
        });
      }

      const xml = rowsToSpreadsheetXml(rows, view.slice(0, 31));
      return new NextResponse(xml, {
        headers: {
          "Content-Type": "application/vnd.ms-excel; charset=utf-8",
          "Content-Disposition": `attachment; filename="chaicrm-${view}.xls"`,
        },
      });
    }

    return NextResponse.json({
      view,
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      rows,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
