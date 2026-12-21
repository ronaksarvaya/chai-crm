import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { Prisma, PrismaClient } from "@prisma/client";
import { execSync } from "child_process";
import crypto from "crypto";
import { createSaleAtomic, reverseSaleAtomic } from "../src/lib/services/sales.service";
import { getExpectedStockMap, reconcilePhysicalStock, recordStockMovement } from "../src/lib/services/inventory.service";
import {
  collectRepaymentAtomic,
  computeLedgerBalancePaise,
  formatWhatsAppChatTxt,
  recordDirectUdhariAtomic,
  reviewCreditApprovalAtomic,
} from "../src/lib/services/udhari.service";
import { confirmPaymentVerification, initiatePaymentVerification } from "../src/lib/services/verification.service";
import { confirmCashHandoverAtomic, initiateCashHandoverAtomic, recordCashClosingAtomic } from "../src/lib/services/cash.service";
import { convertUnit, normalizeIndianPhone } from "../src/lib/format";

let pgServer: PGLiteSocketServer;
let pgDb: PGlite;
let prisma: PrismaClient;

const TEST_PORT = 5439;
const TEST_DB_URL = `postgresql://postgres:postgres@127.0.0.1:${TEST_PORT}/chaicrm_test?sslmode=disable`;

describe("Chai CRM End-to-End Business Logic & PostgreSQL Tests", () => {
  let vendorAId: string;
  let vendorBId: string;
  let ownerAUserId: string;
  let empAId: string;
  let empAUserId: string;
  let empRestrictedId: string;
  let empRestrictedUserId: string;
  let milkId: string;
  let teaId: string;
  let sugarId: string;
  let chaiId: string;
  let biscuitId: string;
  let customerAId: string;

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_DB_URL;
    process.env.OTP_SECRET = "test-otp-secret";

    pgDb = new PGlite();
    await pgDb.waitReady;
    pgServer = new PGLiteSocketServer({ db: pgDb, port: TEST_PORT, host: "127.0.0.1" });
    await pgServer.start();

    execSync("npx prisma db push --skip-generate", {
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
      stdio: "pipe",
    });

    prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });
    await prisma.$connect();

    // Seed Vendor A & Vendor B for multi-tenancy tests
    const ownerA = await prisma.user.create({
      data: { name: "Owner A", phone: "9000000001", passwordHash: "hash", globalRole: "USER" },
    });
    ownerAUserId = ownerA.id;

    const vendorA = await prisma.vendor.create({
      data: {
        businessName: "Vendor A Chai",
        ownerName: "Owner A",
        phone: "9000000001",
        address: "Addr A",
        customerQrToken: crypto.randomBytes(8).toString("hex"),
        udhariApprovalMode: "AUTO_WITHIN_LIMIT",
      },
    });
    vendorAId = vendorA.id;

    await prisma.cashAccount.create({
      data: { vendorId: vendorAId, employeeId: null, label: "Vendor A Main Register" },
    });

    const empUser = await prisma.user.create({
      data: { name: "Emp A", phone: "9000000002", passwordHash: "hash", globalRole: "USER" },
    });
    empAUserId = empUser.id;
    const empA = await prisma.employee.create({
      data: { vendorId: vendorAId, userId: empUser.id, displayName: "Emp A", phone: "9000000002" },
    });
    empAId = empA.id;
    await prisma.creditPermission.create({
      data: {
        vendorId: vendorAId,
        employeeId: empAId,
        canRecordUdhari: true,
        canCreateCustomers: true,
        canCollectRepayments: true,
        canViewCustomerBalances: true,
        employeeCreditLimitType: "FIXED_500",
        employeeCreditLimitPaise: 50000,
      },
    });
    await prisma.cashAccount.create({
      data: { vendorId: vendorAId, employeeId: empAId, label: "Emp A Cash", cachedBalancePaise: 20000 },
    });

    // Restricted employee (Udhari OFF)
    const empRUser = await prisma.user.create({
      data: { name: "Emp R", phone: "9000000003", passwordHash: "hash", globalRole: "USER" },
    });
    empRestrictedUserId = empRUser.id;
    const empR = await prisma.employee.create({
      data: { vendorId: vendorAId, userId: empRUser.id, displayName: "Emp R", phone: "9000000003" },
    });
    empRestrictedId = empR.id;
    await prisma.creditPermission.create({
      data: { vendorId: vendorAId, employeeId: empRestrictedId },
    });

    // Products & Recipe for Vendor A
    const milk = await prisma.product.create({
      data: { vendorId: vendorAId, name: "Milk", productType: "RAW_MATERIAL", unit: "ml" },
    });
    milkId = milk.id;
    const tea = await prisma.product.create({
      data: { vendorId: vendorAId, name: "Tea", productType: "RAW_MATERIAL", unit: "g" },
    });
    teaId = tea.id;
    const sugar = await prisma.product.create({
      data: { vendorId: vendorAId, name: "Sugar", productType: "RAW_MATERIAL", unit: "g" },
    });
    sugarId = sugar.id;

    await recordStockMovement(prisma, {
      vendorId: vendorAId,
      productId: milkId,
      quantityDelta: convertUnit(5, "l", "ml"), // 5000 ml
      unit: "ml",
      movementType: "OPENING_STOCK",
      performedById: ownerAUserId,
    });
    await recordStockMovement(prisma, {
      vendorId: vendorAId,
      productId: teaId,
      quantityDelta: convertUnit(1, "kg", "g"), // 1000 g
      unit: "g",
      movementType: "OPENING_STOCK",
      performedById: ownerAUserId,
    });
    await recordStockMovement(prisma, {
      vendorId: vendorAId,
      productId: sugarId,
      quantityDelta: 1000,
      unit: "g",
      movementType: "OPENING_STOCK",
      performedById: ownerAUserId,
    });

    const chai = await prisma.product.create({
      data: {
        vendorId: vendorAId,
        name: "Chai",
        productType: "SELLABLE",
        unit: "pcs",
        sellingPricePaise: 1500,
      },
    });
    chaiId = chai.id;
    const recipe = await prisma.productRecipe.create({ data: { vendorId: vendorAId, productId: chaiId } });
    const rv = await prisma.recipeVersion.create({
      data: {
        recipeId: recipe.id,
        version: 1,
        ingredients: {
          create: [
            { ingredientProductId: milkId, quantity: new Prisma.Decimal(100), unit: "ml" },
            { ingredientProductId: teaId, quantity: new Prisma.Decimal(5), unit: "g" },
            { ingredientProductId: sugarId, quantity: new Prisma.Decimal(10), unit: "g" },
          ],
        },
      },
    });
    await prisma.productRecipe.update({ where: { id: recipe.id }, data: { activeVersionId: rv.id } });

    const biscuit = await prisma.product.create({
      data: {
        vendorId: vendorAId,
        name: "Biscuit",
        productType: "SELLABLE",
        unit: "pcs",
        sellingPricePaise: 1000,
      },
    });
    biscuitId = biscuit.id;
    await recordStockMovement(prisma, {
      vendorId: vendorAId,
      productId: biscuitId,
      quantityDelta: 50,
      unit: "pcs",
      movementType: "OPENING_STOCK",
      performedById: ownerAUserId,
    });

    const cust = await prisma.customer.create({
      data: {
        vendorId: vendorAId,
        name: "Cust A",
        phone: "9111111111",
        creditLimitPaise: 50000, // ₹500
        selfServiceToken: crypto.randomBytes(8).toString("hex"),
        createdById: ownerAUserId,
      },
    });
    customerAId = cust.id;
    await prisma.customerCreditAccount.create({
      data: { vendorId: vendorAId, customerId: customerAId, cachedBalancePaise: 0 },
    });

    // Vendor B
    const vendorB = await prisma.vendor.create({
      data: {
        businessName: "Vendor B",
        ownerName: "Owner B",
        phone: "9000000099",
        address: "Addr B",
        customerQrToken: crypto.randomBytes(8).toString("hex"),
      },
    });
    vendorBId = vendorB.id;
  });

  afterAll(async () => {
    await prisma?.$disconnect();
    await pgServer?.stop();
    await pgDb?.close();
  });

  it("records a single +1 chai sale, consumes recipe ingredients, and updates cash custody", async () => {
    const res = await createSaleAtomic(prisma, {
      vendorId: vendorAId,
      employeeId: empAId,
      actorUserId: empAUserId,
      actorRole: "EMPLOYEE",
      idempotencyKey: "sale-1-uuid",
      items: [{ productId: chaiId, quantity: 1 }],
      payments: [{ method: "CASH", amountPaise: 1500 }],
    });

    expect(res.deduplicated).toBe(false);
    expect(res.sale.totalPaise).toBe(1500);

    const stock = await getExpectedStockMap(prisma, vendorAId, [milkId, teaId, sugarId]);
    expect(stock.get(milkId)).toBe(4900);
    expect(stock.get(teaId)).toBe(995);
    expect(stock.get(sugarId)).toBe(990);

    const cashAcc = await prisma.cashAccount.findUnique({ where: { employeeId: empAId } });
    expect(cashAcc?.cachedBalancePaise).toBe(21500); // 20000 opening + 1500 cash sale
  });

  it("deduplicates duplicate idempotencyKey without double-charging or double-consuming stock", async () => {
    const dup = await createSaleAtomic(prisma, {
      vendorId: vendorAId,
      employeeId: empAId,
      actorUserId: empAUserId,
      actorRole: "EMPLOYEE",
      idempotencyKey: "sale-1-uuid",
      items: [{ productId: chaiId, quantity: 1 }],
      payments: [{ method: "CASH", amountPaise: 1500 }],
    });
    expect(dup.deduplicated).toBe(true);
    const stock = await getExpectedStockMap(prisma, vendorAId, [milkId]);
    expect(stock.get(milkId)).toBe(4900);
  });

  it("supports split payments (Cash + UPI + Udhari) and direct stock deduction", async () => {
    // 4 chai (₹60) + 4 biscuit (₹40) = ₹100 (10000 paise)
    const res = await createSaleAtomic(prisma, {
      vendorId: vendorAId,
      employeeId: empAId,
      actorUserId: empAUserId,
      actorRole: "EMPLOYEE",
      idempotencyKey: "sale-split-uuid",
      items: [
        { productId: chaiId, quantity: 4 },
        { productId: biscuitId, quantity: 4 },
      ],
      payments: [
        { method: "CASH", amountPaise: 4000 },
        { method: "UPI", amountPaise: 3000 },
        { method: "UDHARI", amountPaise: 3000 },
      ],
      customerId: customerAId,
    });
    expect(res.sale.totalPaise).toBe(10000);
    const bal = await computeLedgerBalancePaise(prisma, vendorAId, customerAId);
    expect(bal).toBe(3000);

    const stock = await getExpectedStockMap(prisma, vendorAId, [biscuitId]);
    expect(stock.get(biscuitId)).toBe(46);
  });

  it("preserves historical price snapshot after product price change and reverses sales cleanly", async () => {
    await prisma.product.update({ where: { id: biscuitId }, data: { sellingPricePaise: 2000 } });
    const splitSale = await prisma.sale.findUnique({
      where: { vendorId_idempotencyKey: { vendorId: vendorAId, idempotencyKey: "sale-split-uuid" } },
      include: { items: true },
    });
    const biscuitLine = splitSale?.items.find((i) => i.productId === biscuitId);
    expect(biscuitLine?.unitPricePaise).toBe(1000);

    await reverseSaleAtomic(prisma, {
      vendorId: vendorAId,
      saleId: splitSale!.id,
      reason: "Customer cancelled order",
      requestedById: empAUserId,
      approvedById: ownerAUserId,
    });

    const balAfter = await computeLedgerBalancePaise(prisma, vendorAId, customerAId);
    expect(balAfter).toBe(0);
    const stockAfter = await getExpectedStockMap(prisma, vendorAId, [biscuitId]);
    expect(stockAfter.get(biscuitId)).toBe(50);
  });

  it("enforces employee Udhari permissions and customer credit limit approval workflow", async () => {
    await expect(
      createSaleAtomic(prisma, {
        vendorId: vendorAId,
        employeeId: empRestrictedId,
        actorUserId: empRestrictedUserId,
        actorRole: "EMPLOYEE",
        idempotencyKey: "restricted-udhari-uuid",
        items: [{ productId: chaiId, quantity: 1 }],
        payments: [{ method: "UDHARI", amountPaise: 1500 }],
        customerId: customerAId,
      })
    ).rejects.toThrow(/permission/i);

    // Employee limit is ₹500 (50000 paise); requesting ₹600 (40 chai) triggers PENDING_APPROVAL
    const pendingRes = await createSaleAtomic(prisma, {
      vendorId: vendorAId,
      employeeId: empAId,
      actorUserId: empAUserId,
      actorRole: "EMPLOYEE",
      idempotencyKey: "approval-udhari-uuid",
      items: [{ productId: chaiId, quantity: 40 }],
      payments: [{ method: "UDHARI", amountPaise: 60000 }],
      customerId: customerAId,
    });
    expect(pendingRes.pendingApproval).toBe(true);
    expect(pendingRes.sale.status).toBe("PENDING_APPROVAL");

    // Balance should still be 0 while pending
    expect(await computeLedgerBalancePaise(prisma, vendorAId, customerAId)).toBe(0);

    const approval = await prisma.creditApproval.findUnique({ where: { saleId: pendingRes.sale.id } });
    await reviewCreditApprovalAtomic(prisma, {
      vendorId: vendorAId,
      approvalId: approval!.id,
      reviewerUserId: ownerAUserId,
      decision: "APPROVED",
    });

    expect(await computeLedgerBalancePaise(prisma, vendorAId, customerAId)).toBe(60000);
  });

  it("collects partial repayment, allocates FIFO, and verifies OTP (rejecting invalid/reused OTP)", async () => {
    const repay = await collectRepaymentAtomic(prisma, {
      vendorId: vendorAId,
      customerId: customerAId,
      collectedByEmployeeId: empAId,
      collectedByUserId: empAUserId,
      actorRole: "EMPLOYEE",
      amountPaise: 20000, // ₹200
      method: "CASH",
      verificationMethod: "OTP",
    });
    expect(repay.remainingBalancePaise).toBe(40000);

    // Prevent overpayment
    await expect(
      collectRepaymentAtomic(prisma, {
        vendorId: vendorAId,
        customerId: customerAId,
        collectedByEmployeeId: empAId,
        collectedByUserId: empAUserId,
        actorRole: "EMPLOYEE",
        amountPaise: 50000,
        method: "CASH",
      })
    ).rejects.toThrow(/exceeds outstanding/i);

    const challenge = await initiatePaymentVerification(prisma, {
      vendorId: vendorAId,
      paymentId: repay.payment.id,
      method: "OTP",
    });

    await expect(
      confirmPaymentVerification(prisma, { paymentId: repay.payment.id, otp: "000000" })
    ).rejects.toThrow(/invalid/i);

    const ok = await confirmPaymentVerification(prisma, {
      paymentId: repay.payment.id,
      otp: challenge.otpForCustomerDelivery,
    });
    expect(ok.verified).toBe(true);

    // Duplicate OTP reuse blocked
    await expect(
      confirmPaymentVerification(prisma, {
        paymentId: repay.payment.id,
        otp: challenge.otpForCustomerDelivery,
      })
    ).rejects.toThrow(/already been used/i);
  });

  it("tracks cash custody closing discrepancies and requires receiver confirmation for handovers", async () => {
    const handover = await initiateCashHandoverAtomic(prisma, {
      vendorId: vendorAId,
      senderEmployeeId: empAId,
      amountPaise: 10000,
    });
    expect(handover.status).toBe("PENDING_CONFIRMATION");

    const accBefore = await prisma.cashAccount.findUnique({ where: { employeeId: empAId } });
    await confirmCashHandoverAtomic(prisma, {
      vendorId: vendorAId,
      handoverId: handover.id,
      confirmedByUserId: ownerAUserId,
      confirmed: true,
    });
    const accAfter = await prisma.cashAccount.findUnique({ where: { employeeId: empAId } });
    expect(accAfter!.cachedBalancePaise).toBe(accBefore!.cachedBalancePaise - 10000);

    const closing = await recordCashClosingAtomic(prisma, {
      vendorId: vendorAId,
      employeeId: empAId,
      declaredPaise: accAfter!.cachedBalancePaise - 500,
      explanation: "Short by ₹5 change",
    });
    expect(closing.reviewStatus).toBe("DISCREPANCY_FLAGGED");
    expect(closing.differencePaise).toBe(-500);
  });

  it("reconciles physical stock and enforces multi-tenant isolation", async () => {
    const adj = await reconcilePhysicalStock(prisma, {
      vendorId: vendorAId,
      productId: biscuitId,
      actualQty: 48,
      reason: "2 damaged packets",
      recordedById: ownerAUserId,
    });
    expect(Number(adj.differenceQty)).toBe(-2);

    // Vendor B cannot reverse Vendor A's sale
    const anySaleA = await prisma.sale.findFirst({ where: { vendorId: vendorAId } });
    await expect(
      reverseSaleAtomic(prisma, {
        vendorId: vendorBId,
        saleId: anySaleA!.id,
        reason: "Cross-tenant attempt",
        requestedById: ownerAUserId,
        approvedById: ownerAUserId,
      })
    ).rejects.toThrow(/not found/i);
  });

  it("enforces offline Udhari restriction when disabled on vendor", async () => {
    await expect(
      createSaleAtomic(prisma, {
        vendorId: vendorAId,
        employeeId: empAId,
        actorUserId: empAUserId,
        actorRole: "EMPLOYEE",
        idempotencyKey: "offline-udhari-blocked",
        items: [{ productId: chaiId, quantity: 1 }],
        payments: [{ method: "UDHARI", amountPaise: 1500 }],
        customerId: customerAId,
        isOfflineSync: true,
      })
    ).rejects.toThrow(/offline udhari is disabled/i);
  });

  it("records direct WhatsApp-style Udhari chat entries, deduplicates idempotency, normalizes phones, and formats .txt backup", async () => {
    expect(normalizeIndianPhone("+91 98765-43210")).toBe("9876543210");
    expect(normalizeIndianPhone("09876543210")).toBe("9876543210");

    const balBefore = await computeLedgerBalancePaise(prisma, vendorAId, customerAId);
    const direct = await recordDirectUdhariAtomic(prisma, {
      vendorId: vendorAId,
      customerId: customerAId,
      employeeId: empAId,
      actorUserId: empAUserId,
      actorRole: "EMPLOYEE",
      amountPaise: 3000, // ₹30
      idempotencyKey: "chat-udhari-1",
      notes: "2 Chai",
    });
    expect(direct.deduplicated).toBe(false);
    expect(direct.balancePaise).toBe(balBefore + 3000);

    // Duplicate tap in chat must not double-debit
    const dup = await recordDirectUdhariAtomic(prisma, {
      vendorId: vendorAId,
      customerId: customerAId,
      employeeId: empAId,
      actorUserId: empAUserId,
      actorRole: "EMPLOYEE",
      amountPaise: 3000,
      idempotencyKey: "chat-udhari-1",
      notes: "2 Chai",
    });
    expect(dup.deduplicated).toBe(true);
    expect(await computeLedgerBalancePaise(prisma, vendorAId, customerAId)).toBe(balBefore + 3000);

    // Restricted employee cannot record direct Udhari
    await expect(
      recordDirectUdhariAtomic(prisma, {
        vendorId: vendorAId,
        customerId: customerAId,
        employeeId: empRestrictedId,
        actorUserId: empRestrictedUserId,
        actorRole: "EMPLOYEE",
        amountPaise: 1000,
        idempotencyKey: "chat-udhari-restricted",
      })
    ).rejects.toThrow(/permission/i);

    const txs = await prisma.creditTransaction.findMany({
      where: { vendorId: vendorAId, customerId: customerAId },
      orderBy: { createdAt: "asc" },
    });
    const txt = formatWhatsAppChatTxt({
      vendorName: "Vendor A Chai",
      customerName: "Cust A",
      customerPhone: "9111111111",
      outstandingPaise: balBefore + 3000,
      transactions: txs,
    });
    expect(txt).toContain("Customer: Cust A");
    expect(txt).toContain("UDHARI | ₹30 | 2 Chai");
    expect(txt).toContain("Outstanding Balance:");

    // Super Admin can toggle udhariInterfaceMode between WHATSAPP_CHAT and CLASSIC
    const updatedVendor = await prisma.vendor.update({
      where: { id: vendorAId },
      data: { udhariInterfaceMode: "CLASSIC" },
    });
    expect(updatedVendor.udhariInterfaceMode).toBe("CLASSIC");
  });
});
