import { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  const superAdminPass = await bcrypt.hash("Admin@123", 12);
  const vendorPass = await bcrypt.hash("Vendor@123", 12);
  const empPass = await bcrypt.hash("Emp@123", 12);

  // 1. Super Admin
  await prisma.user.upsert({
    where: { phone: "9999999999" },
    update: {},
    create: {
      name: "Chai CRM Super Admin",
      phone: "9999999999",
      email: "admin@chaicrm.in",
      passwordHash: superAdminPass,
      globalRole: "SUPER_ADMIN",
    },
  });

  // 2. Demo Vendor + Admin
  const existingVendorUser = await prisma.user.findUnique({ where: { phone: "9876543210" } });
  if (!existingVendorUser) {
    const owner = await prisma.user.create({
      data: {
        name: "Rajesh Sharma",
        phone: "9876543210",
        email: "rajesh@sharmachai.in",
        passwordHash: vendorPass,
        globalRole: "USER",
      },
    });

    const vendor = await prisma.vendor.create({
      data: {
        businessName: "Sharma Chai & Snacks",
        ownerName: "Rajesh Sharma",
        phone: "9876543210",
        email: "rajesh@sharmachai.in",
        address: "Shop 4, Station Road, Pune",
        status: "ACTIVE",
        customerQrToken: crypto.randomBytes(16).toString("hex"),
        vendorVerificationPinHash: await bcrypt.hash("1234", 10),
      },
    });

    await prisma.vendorMembership.create({
      data: { userId: owner.id, vendorId: vendor.id, role: "VENDOR_ADMIN" },
    });

    const ownerEmp = await prisma.employee.create({
      data: {
        vendorId: vendor.id,
        userId: owner.id,
        displayName: "Rajesh Sharma",
        phone: "9876543210",
      },
    });

    await prisma.creditPermission.create({
      data: {
        vendorId: vendor.id,
        employeeId: ownerEmp.id,
        canRecordUdhari: true,
        canCreateCustomers: true,
        canCollectRepayments: true,
        canViewCustomerBalances: true,
        canEditCustomerDetails: true,
        canRequestCreditReversal: true,
        employeeCreditLimitType: "NONE_NA",
      },
    });

    await prisma.cashAccount.createMany({
      data: [
        { vendorId: vendor.id, employeeId: null, label: "Shop Main Register" },
        { vendorId: vendor.id, employeeId: ownerEmp.id, label: "Rajesh Cash Custody" },
      ],
    });

    // Employee: Raju
    const rajuUser = await prisma.user.create({
      data: {
        name: "Raju Kumar",
        phone: "9876500001",
        passwordHash: empPass,
        globalRole: "USER",
      },
    });
    await prisma.vendorMembership.create({
      data: { userId: rajuUser.id, vendorId: vendor.id, role: "EMPLOYEE" },
    });
    const rajuEmp = await prisma.employee.create({
      data: {
        vendorId: vendor.id,
        userId: rajuUser.id,
        displayName: "Raju Kumar",
        phone: "9876500001",
      },
    });
    await prisma.creditPermission.create({
      data: {
        vendorId: vendor.id,
        employeeId: rajuEmp.id,
        canRecordUdhari: true,
        canCreateCustomers: true,
        canCollectRepayments: true,
        canViewCustomerBalances: true,
        employeeCreditLimitType: "FIXED_500",
        employeeCreditLimitPaise: 50000,
      },
    });
    await prisma.cashAccount.create({
      data: { vendorId: vendor.id, employeeId: rajuEmp.id, label: "Raju Cash Custody" },
    });

    // Raw Materials
    const milk = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        name: "Milk",
        productType: "RAW_MATERIAL",
        icon: "Milk",
        unit: "ml",
        purchasePricePaise: 6,
        lowStockThreshold: new Prisma.Decimal(2000),
      },
    });
    const teaPowder = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        name: "Tea Powder",
        productType: "RAW_MATERIAL",
        icon: "Flame",
        unit: "g",
        purchasePricePaise: 40,
        lowStockThreshold: new Prisma.Decimal(200),
      },
    });
    const sugar = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        name: "Sugar",
        productType: "RAW_MATERIAL",
        icon: "Sparkles",
        unit: "g",
        purchasePricePaise: 5,
        lowStockThreshold: new Prisma.Decimal(500),
      },
    });

    // Opening Stock
    await prisma.stockMovement.createMany({
      data: [
        {
          vendorId: vendor.id,
          productId: milk.id,
          quantityDelta: new Prisma.Decimal(10000),
          unit: "ml",
          movementType: "OPENING_STOCK",
          performedById: owner.id,
          reason: "Initial opening stock",
        },
        {
          vendorId: vendor.id,
          productId: teaPowder.id,
          quantityDelta: new Prisma.Decimal(1000),
          unit: "g",
          movementType: "OPENING_STOCK",
          performedById: owner.id,
          reason: "Initial opening stock",
        },
        {
          vendorId: vendor.id,
          productId: sugar.id,
          quantityDelta: new Prisma.Decimal(2000),
          unit: "g",
          movementType: "OPENING_STOCK",
          performedById: owner.id,
          reason: "Initial opening stock",
        },
      ],
    });

    // Sellable Products + Chai Recipe
    const chai = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        name: "Cutting Chai",
        productType: "SELLABLE",
        icon: "Coffee",
        unit: "pcs",
        sellingPricePaise: 1500, // ₹15
      },
    });

    const chaiRecipe = await prisma.productRecipe.create({
      data: { vendorId: vendor.id, productId: chai.id },
    });
    const chaiV1 = await prisma.recipeVersion.create({
      data: {
        recipeId: chaiRecipe.id,
        version: 1,
        notes: "Standard 100ml milk, 5g tea, 10g sugar",
        ingredients: {
          create: [
            { ingredientProductId: milk.id, quantity: new Prisma.Decimal(100), unit: "ml" },
            { ingredientProductId: teaPowder.id, quantity: new Prisma.Decimal(5), unit: "g" },
            { ingredientProductId: sugar.id, quantity: new Prisma.Decimal(10), unit: "g" },
          ],
        },
      },
    });
    await prisma.productRecipe.update({
      where: { id: chaiRecipe.id },
      data: { activeVersionId: chaiV1.id },
    });

    const biscuit = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        name: "Butter Biscuit",
        productType: "SELLABLE",
        icon: "Cookie",
        unit: "pcs",
        sellingPricePaise: 1000, // ₹10
      },
    });
    await prisma.stockMovement.create({
      data: {
        vendorId: vendor.id,
        productId: biscuit.id,
        quantityDelta: new Prisma.Decimal(100),
        unit: "pcs",
        movementType: "OPENING_STOCK",
        performedById: owner.id,
        reason: "Initial opening stock",
      },
    });

    // Demo Customer
    const cust = await prisma.customer.create({
      data: {
        vendorId: vendor.id,
        name: "Amit Verma",
        phone: "9811122233",
        creditLimitPaise: 50000, // ₹500
        selfServiceToken: crypto.randomBytes(16).toString("hex"),
        createdById: owner.id,
      },
    });
    await prisma.customerCreditAccount.create({
      data: { vendorId: vendor.id, customerId: cust.id, cachedBalancePaise: 0 },
    });
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
