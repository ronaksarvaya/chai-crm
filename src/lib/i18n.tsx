/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck -- translation overlays are intentionally assembled from large literal maps.
"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Locale = "en" | "hi" | "mr" | "gu";

export const localeOptions: Array<{ value: Locale; label: string }> = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी" },
  { value: "mr", label: "मराठी" },
  { value: "gu", label: "ગુજરાતી" },
];

type MessageMap = Record<string, string>;

const en: MessageMap = {
  Languages: "Languages",
  languages: "Languages",
  "role.vendorAdmin": "Vendor Admin",
  "role.employee": "Employee",
  "nav.salesTerminal": "Sales Terminal",
  "nav.dashboard": "Dashboard",
  "nav.salesReversals": "Sales & Reversals",
  "nav.productsRecipes": "Products & Recipes",
  "nav.inwardReceipts": "Inward Receipts",
  "nav.inventoryLedger": "Inventory Ledger",
  "nav.udhariKhata": "Udhari / Khata",
  "nav.udhariRepayments": "Udhari & Repayments",
  "nav.cashCustody": "Cash Custody",
  "nav.cashClosing": "Cash & Closing",
  "nav.attendance": "Attendance",
  "nav.myShifts": "My Shifts",
  "nav.employees": "Employees",
  "nav.mySales": "My Sales",
  "nav.settings": "Settings",
  "How It Works": "How It Works",
  Notifications: "Notifications",
  Logout: "Logout",
  "Toggle navigation": "Toggle navigation",
  "Install Chai CRM App": "Install Chai CRM App",
  "Install App": "Install App",
  "Open browser menu (⋮ or Share) and tap 'Install app' / 'Add to Home Screen'.":
    "Open browser menu (⋮ or Share) and tap 'Install app' / 'Add to Home Screen'.",
  "Offline Mode": "Offline Mode",
  "Syncing...": "Syncing...",
  "Sync Now": "Sync Now",
  "Shift Active": "Shift Active",
  "Shift Not Started": "Shift Not Started",
  "Tap Start Shift to track your attendance": "Tap Start Shift to track your attendance",
  "End Shift": "End Shift",
  "Start Shift": "Start Shift",
  "Quick Sales Terminal": "Quick Sales Terminal",
  "No sellable products configured yet. Add products in Products & Recipes.":
    "No sellable products configured yet. Add products in Products & Recipes.",
  "+1 Cash": "+1 Cash",
  "Add to multi-item cart": "Add to multi-item cart",
  "Order Cart": "Order Cart",
  Clear: "Clear",
  "Tap +1 Cash for instant single-item sales, or tap + to build a multi-item / UPI / Udhari / Split order.":
    "Tap +1 Cash for instant single-item sales, or tap + to build a multi-item / UPI / Udhari / Split order.",
  Total: "Total",
  CASH: "CASH",
  UPI: "UPI",
  UDHARI: "UDHARI",
  SPLIT: "SPLIT",
  "Cash ₹": "Cash ₹",
  "UPI ₹": "UPI ₹",
  "Udhari ₹": "Udhari ₹",
  "Select Customer": "Select Customer",
  "-- Choose customer --": "-- Choose customer --",
  "Recording...": "Recording...",
  Product: "Product",
  "Select Product": "Select Product",
  "Select customer": "Select customer",
  "Loading shop dashboard...": "Loading shop dashboard...",
  "Shop Operational Dashboard": "Shop Operational Dashboard",
  "Live sales, Udhari receivables, cash custody, inventory, and active shifts.":
    "Live sales, Udhari receivables, cash custody, inventory, and active shifts.",
  "Today's Sales": "Today's Sales",
  tx: "tx",
  Cash: "Cash",
  "Udhari Outstanding": "Udhari Outstanding",
  customers: "customers",
  "Repaid today": "Repaid today",
  "Cash Custody Held": "Cash Custody Held",
  "pending handovers": "pending handovers",
  discrepancies: "discrepancies",
  "Active Shifts & Stock": "Active Shifts & Stock",
  shifts: "shifts",
  "low stock items": "low stock items",
  "Action Needed:": "Action Needed:",
  "Udhari approval(s)": "Udhari approval(s)",
  "customer dispute(s)": "customer dispute(s)",
  "low stock item(s)": "low stock item(s)",
  "Employee-wise Sales Today": "Employee-wise Sales Today",
  "No sales recorded today.": "No sales recorded today.",
  "Low Stock Alerts": "Low Stock Alerts",
  "All tracked products are above threshold.": "All tracked products are above threshold.",
  "Sales & Reversals": "Sales & Reversals",
  "Every sale has an immutable transaction record. Corrections use audited reversals.":
    "Every sale has an immutable transaction record. Corrections use audited reversals.",
  "Reversal failed": "Reversal failed",
  "Sale reversed and inventory/credit/cash adjusted.": "Sale reversed and inventory/credit/cash adjusted.",
  "No sales recorded yet.": "No sales recorded yet.",
  by: "by",
  claimed: "claimed",
  "Customer:": "Customer:",
  COMPLETED: "COMPLETED",
  REVERSED: "REVERSED",
  PENDING_APPROVAL: "PENDING APPROVAL",
  Reverse: "Reverse",
  Items: "Items",
  Paid: "Paid",
  Reversed: "Reversed",
  "Reason for reversal...": "Reason for reversal...",
  "Confirm Reversal": "Confirm Reversal",
  Cancel: "Cancel",
  "Attendance & Shifts": "Attendance & Shifts",
  "Working hours are tracked via explicit shift start/end events, never login duration.":
    "Working hours are tracked via explicit shift start/end events, never login duration.",
  "End Active Shift": "End Active Shift",
  "Start:": "Start:",
  "End:": "End:",
  "In progress": "In progress",
  OPEN: "OPEN",
  OPENING_STOCK: "OPENING STOCK",
  STOCK_RECEIPT: "STOCK RECEIPT",
  SALE_CONSUMPTION: "SALE CONSUMPTION",
  STOCK_ADJUSTMENT: "STOCK ADJUSTMENT",
  SPOILAGE: "SPOILAGE",
  WASTAGE: "WASTAGE",
  PERSONAL_CONSUMPTION: "PERSONAL CONSUMPTION",
  REVERSAL: "REVERSAL",
  CLOSED: "CLOSED",
  CORRECTED: "CORRECTED",
  "Manual Close": "Manual Close",
  "Manual closure by vendor admin": "Manual closure by vendor admin",
  "Mark all read": "Mark all read",
  "No notifications yet.": "No notifications yet.",
  "Shop Settings": "Shop Settings",
  "Configure Udhari approval rules, shift enforcement, and verification PIN.":
    "Configure Udhari approval rules, shift enforcement, and verification PIN.",
  "Settings updated.": "Settings updated.",
  "Udhari Approval Mode": "Udhari Approval Mode",
  "Auto-approve within limits": "Auto-approve within limits",
  "Require approval above threshold": "Require approval above threshold",
  "Require approval for every credit sale": "Require approval for every credit sale",
  "Require active shift before employees can record sales": "Require active shift before employees can record sales",
  "Allow offline Udhari (restricted by default)": "Allow offline Udhari (restricted by default)",
  "Vendor Verification PIN (4–8 digits, optional)": "Vendor Verification PIN (4–8 digits, optional)",
  "Leave blank to keep existing": "Leave blank to keep existing",
  "Save Settings": "Save Settings",
  "Cash Custody & Settlement": "Cash Custody & Settlement",
  "Physical cash held by employees is tracked separately from revenue. Handovers require receiver confirmation.":
    "Physical cash held by employees is tracked separately from revenue. Handovers require receiver confirmation.",
  "Declare Shift Cash Closing": "Declare Shift Cash Closing",
  "Declared Physical Cash (₹)": "Declared Physical Cash (₹)",
  "Explanation (required if discrepancy)": "Explanation (required if discrepancy)",
  "Submit Cash Closing": "Submit Cash Closing",
  "Hand Over Cash to Owner": "Hand Over Cash to Owner",
  "Amount to Hand Over (₹)": "Amount to Hand Over (₹)",
  "Reference / Note (optional)": "Reference / Note (optional)",
  "Initiate Handover": "Initiate Handover",
  "Cash Handovers": "Cash Handovers",
  "Confirm Receipt": "Confirm Receipt",
  Reject: "Reject",
  "Recent Shift Closings": "Recent Shift Closings",
  "Shift cash closing recorded.": "Shift cash closing recorded.",
  "Handover initiated — awaiting receiver confirmation.": "Handover initiated — awaiting receiver confirmation.",
  "Products & Recipes": "Products & Recipes",
  "Configure raw materials, sellable items, icons, prices, and versioned BOM recipes.":
    "Configure raw materials, sellable items, icons, prices, and versioned BOM recipes.",
  "Add Product": "Add Product",
  "Name (e.g. Cutting Chai)": "Name (e.g. Cutting Chai)",
  Sellable: "Sellable",
  "Raw Material": "Raw Material",
  Both: "Both",
  "Select Product Icon": "Select Product Icon",
  "Purchase Price (₹):": "Purchase Price (₹):",
  "Save Product": "Save Product",
  "Configure Recipe Ingredients": "Configure Recipe Ingredients",
  Close: "Close",
  "-- Raw Material --": "-- Raw Material --",
  "Add Ingredient": "Add Ingredient",
  "Save Recipe": "Save Recipe",
  "Recipe saved as new version.": "Recipe saved as new version.",
  "Product created.": "Product created.",
  "Inward & Stock Receipts": "Inward & Stock Receipts",
  "Record every stock delivery. Only confirmed receipts increase available inventory.":
    "Record every stock delivery. Only confirmed receipts increase available inventory.",
  "Record Stock Receipt": "Record Stock Receipt",
  "-- Unlisted Supplier --": "-- Unlisted Supplier --",
  "Supplier Name": "Supplier Name",
  "Invoice Ref (optional)": "Invoice Ref (optional)",
  "-- Product --": "-- Product --",
  Qty: "Qty",
  "Unit cost ₹": "Unit cost ₹",
  "Confirm immediately": "Confirm immediately",
  "Save Receipt": "Save Receipt",
  "Add Supplier": "Add Supplier",
  "Supplier name (e.g. Amul Dairy)": "Supplier name (e.g. Amul Dairy)",
  "Save Supplier": "Save Supplier",
  "Receipt History": "Receipt History",
  CONFIRMED: "CONFIRMED",
  DRAFT: "DRAFT",
  Confirm: "Confirm",
  Supplier: "Supplier",
  Date: "Date",
  "Inventory Ledger & Reconciliation": "Inventory Ledger & Reconciliation",
  "Expected stock is calculated from append-only movements. Reconcile physical counts here.":
    "Expected stock is calculated from append-only movements. Reconcile physical counts here.",
  "-- Select Product --": "-- Select Product --",
  "Actual Physical Qty": "Actual Physical Qty",
  "Reason (e.g. Evening count)": "Reason (e.g. Evening count)",
  "Reconcile Stock": "Reconcile Stock",
  LOW: "LOW",
  "Recent Ledger Movements": "Recent Ledger Movements",
  Type: "Type",
  Delta: "Delta",
  Reason: "Reason",
  Time: "Time",
  "Physical stock reconciled and logged.": "Physical stock reconciled and logged.",
  "Employees & Udhari Permissions": "Employees & Udhari Permissions",
  "New employees start with Udhari permissions OFF. Configure per-employee credit caps below.":
    "New employees start with Udhari permissions OFF. Configure per-employee credit caps below.",
  "Employee Name": "Employee Name",
  Phone: "Phone",
  Password: "Password",
  "Add Employee": "Add Employee",
  "Employee added with default Udhari access OFF.": "Employee added with default Udhari access OFF.",
  "Record Udhari": "Record Udhari",
  "Create Customers": "Create Customers",
  "Collect Repayments": "Collect Repayments",
  "View Balances": "View Balances",
  "Edit Customers": "Edit Customers",
  "Request Reversal": "Request Reversal",
  "Udhari / Khata & Repayments": "Udhari / Khata & Repayments",
  "Customer credit ledgers, repayments with customer verification, approvals, and disputes.":
    "Customer credit ledgers, repayments with customer verification, approvals, and disputes.",
  "Collect Repayment": "Collect Repayment",
  "-- Select Customer --": "-- Select Customer --",
  "Due:": "Due:",
  "Amount ₹": "Amount ₹",
  Other: "Other",
  "OTP Verify": "OTP Verify",
  "Customer QR": "Customer QR",
  "Vendor PIN": "Vendor PIN",
  "No Verify": "No Verify",
  "Record Repayment": "Record Repayment",
  "Customer Acknowledgement Pending": "Customer Acknowledgement Pending",
  "Credit Cap: N/A": "Credit Cap: N/A",
  "Credit Cap: ₹50": "Credit Cap: ₹50",
  "Credit Cap: ₹100": "Credit Cap: ₹100",
  "Credit Cap: ₹200": "Credit Cap: ₹200",
  "Credit Cap: ₹500": "Credit Cap: ₹500",
  "Credit Cap: ₹1,000": "Credit Cap: ₹1,000",
  "Credit Cap: Custom (₹250)": "Credit Cap: Custom (₹250)",
  "Open Customer Disputes": "Open Customer Disputes",
  "Pending Udhari Approvals": "Pending Udhari Approvals",
  "Customer OTP (send to customer):": "Customer OTP (send to customer):",
  "Customer scans QR to confirm payment.": "Customer scans QR to confirm payment.",
  "Enter OTP": "Enter OTP",
  "Verify Acknowledgement": "Verify Acknowledgement",
  "Add Customer": "Add Customer",
  "Customer Name": "Customer Name",
  "Credit Limit ₹": "Credit Limit ₹",
  "Create Customer": "Create Customer",
  "Resolve Valid": "Resolve Valid",
  "Reject Dispute": "Reject Dispute",
  Customer: "Customer",
  Amount: "Amount",
  Payment: "Payment",
  "How It Works — guided tour": "How It Works — guided tour",
  "Previous": "Previous",
  "Next": "Next",
  "Skip tour": "Skip tour",
  "Finish tour": "Finish tour",
  "Step": "Step",
  "Step {{current}} of {{total}}": "Step {{current}} of {{total}}",
  Finish: "Finish",
  "Skip Tour": "Skip Tour",
  "This screen is not available right now. You can continue safely.": "This screen is not available right now. You can continue safely.",
  "Follow the highlighted feature": "Follow the highlighted feature",
};

const hi: MessageMap = {
  ...en,
  by: "द्वारा",
  claimed: "ने दावा किया",
  Languages: "भाषाएँ",
  languages: "भाषाएँ",
  "role.vendorAdmin": "विक्रेता व्यवस्थापक",
  "role.employee": "कर्मचारी",
  "nav.salesTerminal": "बिक्री टर्मिनल",
  "nav.dashboard": "डैशबोर्ड",
  "nav.salesReversals": "बिक्री और रिवर्सल",
  "nav.productsRecipes": "उत्पाद और रेसिपी",
  "nav.inwardReceipts": "आवक रसीदें",
  "nav.inventoryLedger": "इन्वेंटरी लेजर",
  "nav.udhariKhata": "उधारी / खाता",
  "nav.udhariRepayments": "उधारी और भुगतान",
  "nav.cashCustody": "नकद अभिरक्षा",
  "nav.cashClosing": "नकद और क्लोजिंग",
  "nav.attendance": "उपस्थिति",
  "nav.myShifts": "मेरी शिफ्ट",
  "nav.employees": "कर्मचारी",
  "nav.mySales": "मेरी बिक्री",
  "nav.settings": "सेटिंग्स",
  "How It Works": "यह कैसे काम करता है",
  "Start with your shop dashboard": "अपने दुकान डैशबोर्ड से शुरू करें",
  "Review sales and reversals": "बिक्री और रिवर्सल की समीक्षा करें",
  "Manage products and recipes": "उत्पाद और रेसिपी प्रबंधित करें",
  "Record inward stock": "आवक स्टॉक दर्ज करें",
  "Keep the stock ledger accurate": "स्टॉक लेजर सटीक रखें",
  "Manage Udhari and Khata": "उधारी और खाता प्रबंधित करें",
  "Track cash custody": "नकद अभिरक्षा ट्रैक करें",
  "See who is working": "कौन काम कर रहा है देखें",
  "Manage employees and permissions": "कर्मचारी और अनुमतियाँ प्रबंधित करें",
  "Keep shop settings current": "दुकान सेटिंग्स अपडेट रखें",
  "Start your shift": "अपनी शिफ्ट शुरू करें",
  "Choose products quickly": "उत्पाद जल्दी चुनें",
  "Complete the sale": "बिक्री पूरी करें",
  "Use Udhari and customer tools": "उधारी और ग्राहक टूल का उपयोग करें",
  "Declare your shift cash": "अपनी शिफ्ट की नकदी दर्ज करें",
  "Hand over cash safely": "नकद सुरक्षित रूप से सौंपें",
  "Review your attendance": "अपनी उपस्थिति देखें",
  "Check your recorded sales": "अपनी दर्ज बिक्री देखें",
  Notifications: "सूचनाएँ",
  Logout: "लॉग आउट",
  "Toggle navigation": "नेविगेशन बदलें",
  "Install App": "ऐप इंस्टॉल करें",
  "Offline Mode": "ऑफलाइन मोड",
  "Syncing...": "सिंक हो रहा है...",
  "Sync Now": "अभी सिंक करें",
  "Shift Active": "शिफ्ट सक्रिय है",
  "Shift Not Started": "शिफ्ट शुरू नहीं हुई",
  "End Shift": "शिफ्ट समाप्त करें",
  "Start Shift": "शिफ्ट शुरू करें",
  "Quick Sales Terminal": "त्वरित बिक्री टर्मिनल",
  "Order Cart": "ऑर्डर कार्ट",
  Clear: "साफ़ करें",
  Total: "कुल",
  "Select Customer": "ग्राहक चुनें",
  "Loading shop dashboard...": "दुकान डैशबोर्ड लोड हो रहा है...",
  "Shop Operational Dashboard": "दुकान संचालन डैशबोर्ड",
  "Today's Sales": "आज की बिक्री",
  Cash: "नकद",
  "Udhari Outstanding": "बकाया उधारी",
  customers: "ग्राहक",
  "Repaid today": "आज चुकाया गया",
  "Cash Custody Held": "रखी गई नकदी",
  discrepancies: "अंतर",
  "Active Shifts & Stock": "सक्रिय शिफ्ट और स्टॉक",
  shifts: "शिफ्ट",
  "low stock items": "कम स्टॉक आइटम",
  "Action Needed:": "कार्रवाई आवश्यक:",
  "Employee-wise Sales Today": "कर्मचारीवार आज की बिक्री",
  "No sales recorded today.": "आज कोई बिक्री दर्ज नहीं हुई।",
  "Low Stock Alerts": "कम स्टॉक चेतावनियाँ",
  "No sales recorded yet.": "अभी कोई बिक्री दर्ज नहीं हुई।",
  Reverse: "रिवर्स करें",
  Cancel: "रद्द करें",
  "Confirm Reversal": "रिवर्सल की पुष्टि करें",
  "Attendance & Shifts": "उपस्थिति और शिफ्ट",
  "End Active Shift": "सक्रिय शिफ्ट समाप्त करें",
  "In progress": "प्रगति में",
  OPEN: "खुली",
  OPENING_STOCK: "प्रारंभिक स्टॉक",
  STOCK_RECEIPT: "स्टॉक प्राप्ति",
  SALE_CONSUMPTION: "बिक्री खपत",
  STOCK_ADJUSTMENT: "स्टॉक समायोजन",
  SPOILAGE: "खराबी",
  WASTAGE: "बर्बादी",
  PERSONAL_CONSUMPTION: "व्यक्तिगत खपत",
  REVERSAL: "रिवर्सल",
  CLOSED: "बंद",
  "Mark all read": "सभी को पढ़ा हुआ करें",
  "No notifications yet.": "अभी कोई सूचना नहीं है।",
  "Shop Settings": "दुकान सेटिंग्स",
  "Settings updated.": "सेटिंग्स अपडेट हो गईं।",
  "Save Settings": "सेटिंग्स सहेजें",
  "Cash Custody & Settlement": "नकद अभिरक्षा और निपटान",
  "Sell ₹": "बिक्री ₹",
  "Name (e.g. Cutting Chai)": "नाम (जैसे कटिंग चाय)",
  "Select Product Icon": "उत्पाद आइकन चुनें",
  "-- Raw Material --": "-- कच्चा माल --",
  "-- Unlisted Supplier --": "-- सूचीबद्ध नहीं सप्लायर --",
  "Invoice Ref (optional)": "इनवॉइस संदर्भ (वैकल्पिक)",
  "Unit cost ₹": "इकाई लागत ₹",
  "Credit Cap: N/A": "क्रेडिट सीमा: लागू नहीं",
  "Credit Cap: ₹50": "क्रेडिट सीमा: ₹50",
  "Credit Cap: ₹100": "क्रेडिट सीमा: ₹100",
  "Credit Cap: ₹200": "क्रेडिट सीमा: ₹200",
  "Credit Cap: ₹500": "क्रेडिट सीमा: ₹500",
  "Credit Cap: ₹1,000": "क्रेडिट सीमा: ₹1,000",
  "Credit Cap: Custom (₹250)": "क्रेडिट सीमा: कस्टम (₹250)",
  "Declare Shift Cash Closing": "शिफ्ट नकद क्लोजिंग दर्ज करें",
  "Submit Cash Closing": "नकद क्लोजिंग जमा करें",
  "Hand Over Cash to Owner": "मालिक को नकद सौंपें",
  "Initiate Handover": "हस्तांतरण शुरू करें",
  "Cash Handovers": "नकद हस्तांतरण",
  "Confirm Receipt": "प्राप्ति की पुष्टि करें",
  Reject: "अस्वीकार करें",
  "Products & Recipes": "उत्पाद और रेसिपी",
  "Add Product": "उत्पाद जोड़ें",
  "Sellable": "बिक्री योग्य",
  "Raw Material": "कच्चा माल",
  Both: "दोनों",
  "Save Product": "उत्पाद सहेजें",
  Close: "बंद करें",
  "Add Ingredient": "सामग्री जोड़ें",
  "Save Recipe": "रेसिपी सहेजें",
  "Inward & Stock Receipts": "आवक और स्टॉक रसीदें",
  "Record Stock Receipt": "स्टॉक रसीद दर्ज करें",
  "Save Receipt": "रसीद सहेजें",
  "Add Supplier": "सप्लायर जोड़ें",
  "Save Supplier": "सप्लायर सहेजें",
  "Receipt History": "रसीद इतिहास",
  Confirm: "पुष्टि करें",
  Supplier: "सप्लायर",
  Date: "तारीख",
  "Inventory Ledger & Reconciliation": "इन्वेंटरी लेजर और मिलान",
  "Actual Physical Qty": "वास्तविक भौतिक मात्रा",
  "Reconcile Stock": "स्टॉक का मिलान करें",
  "Recent Ledger Movements": "हाल की लेजर गतिविधियाँ",
  Type: "प्रकार",
  Reason: "कारण",
  Time: "समय",
  "Employees & Udhari Permissions": "कर्मचारी और उधारी अनुमतियाँ",
  "Employee Name": "कर्मचारी का नाम",
  Phone: "फ़ोन",
  Password: "पासवर्ड",
  "Add Employee": "कर्मचारी जोड़ें",
  "Record Udhari": "उधारी दर्ज करें",
  "Create Customers": "ग्राहक बनाएँ",
  "Collect Repayments": "भुगतान लें",
  "View Balances": "शेष देखें",
  "Edit Customers": "ग्राहक संपादित करें",
  "Request Reversal": "रिवर्सल अनुरोध करें",
  "Udhari / Khata & Repayments": "उधारी / खाता और भुगतान",
  "Collect Repayment": "भुगतान लें",
  Other: "अन्य",
  "Record Repayment": "भुगतान दर्ज करें",
  "Add Customer": "ग्राहक जोड़ें",
  "Customer Name": "ग्राहक का नाम",
  "Create Customer": "ग्राहक बनाएँ",
  "Pending Udhari Approvals": "लंबित उधारी अनुमोदन",
  Approve: "अनुमोदित करें",
  "Open Customer Disputes": "खुले ग्राहक विवाद",
  "Resolve Valid": "सही मानकर हल करें",
  "Reject Dispute": "विवाद अस्वीकार करें",
  Customer: "ग्राहक",
  Amount: "राशि",
  Payment: "भुगतान",
  Previous: "पिछला",
  Next: "अगला",
  "Skip tour": "टूर छोड़ें",
  "Finish tour": "टूर पूरा करें",
  Step: "चरण",
  "Step {{current}} of {{total}}": "चरण {{current}} / {{total}}",
  Finish: "पूरा करें",
  "Skip Tour": "टूर छोड़ें",
  "This screen is not available right now. You can continue safely.": "यह स्क्रीन अभी उपलब्ध नहीं है। आप सुरक्षित रूप से आगे बढ़ सकते हैं।",
  "Follow the highlighted feature": "हाइलाइट की गई सुविधा का अनुसरण करें",
};

const mr: MessageMap = {
  ...en,
  by: "द्वारे",
  claimed: "दावा केला",
  Languages: "भाषा",
  languages: "भाषा",
  "role.vendorAdmin": "विक्रेता प्रशासक",
  "role.employee": "कर्मचारी",
  "nav.salesTerminal": "विक्री टर्मिनल",
  "nav.dashboard": "डॅशबोर्ड",
  "nav.salesReversals": "विक्री आणि रिव्हर्सल",
  "nav.productsRecipes": "उत्पादने आणि पाककृती",
  "nav.inwardReceipts": "आवक पावत्या",
  "nav.inventoryLedger": "इन्व्हेंटरी लेजर",
  "nav.udhariKhata": "उधारी / खाते",
  "nav.udhariRepayments": "उधारी आणि परतफेड",
  "nav.cashCustody": "रोख ताबा",
  "nav.cashClosing": "रोख आणि क्लोजिंग",
  "nav.attendance": "उपस्थिती",
  "nav.myShifts": "माझ्या शिफ्ट",
  "nav.employees": "कर्मचारी",
  "nav.mySales": "माझी विक्री",
  "nav.settings": "सेटिंग्ज",
  "How It Works": "हे कसे कार्य करते",
  "Start with your shop dashboard": "दुकान डॅशबोर्डपासून सुरुवात करा",
  "Review sales and reversals": "विक्री आणि रिव्हर्सलचा आढावा घ्या",
  "Manage products and recipes": "उत्पादने आणि पाककृती व्यवस्थापित करा",
  "Record inward stock": "आवक स्टॉक नोंदवा",
  "Keep the stock ledger accurate": "स्टॉक लेजर अचूक ठेवा",
  "Manage Udhari and Khata": "उधारी आणि खाते व्यवस्थापित करा",
  "Track cash custody": "रोख ताबा ट्रॅक करा",
  "See who is working": "कोण काम करत आहे ते पहा",
  "Manage employees and permissions": "कर्मचारी आणि परवानग्या व्यवस्थापित करा",
  "Keep shop settings current": "दुकान सेटिंग्ज अद्ययावत ठेवा",
  "Start your shift": "तुमची शिफ्ट सुरू करा",
  "Choose products quickly": "उत्पादने पटकन निवडा",
  "Complete the sale": "विक्री पूर्ण करा",
  "Use Udhari and customer tools": "उधारी आणि ग्राहक साधने वापरा",
  "Declare your shift cash": "तुमची शिफ्ट रोख नोंदवा",
  "Hand over cash safely": "रोख सुरक्षितपणे सोपवा",
  "Review your attendance": "तुमची उपस्थिती पहा",
  "Check your recorded sales": "तुमची नोंदवलेली विक्री तपासा",
  Notifications: "सूचना",
  Logout: "लॉग आउट",
  "Toggle navigation": "नेव्हिगेशन बदला",
  "Install App": "अॅप इंस्टॉल करा",
  "Offline Mode": "ऑफलाइन मोड",
  "Syncing...": "सिंक होत आहे...",
  "Sync Now": "आता सिंक करा",
  "Shift Active": "शिफ्ट सुरू आहे",
  "Shift Not Started": "शिफ्ट सुरू झालेली नाही",
  "End Shift": "शिफ्ट संपवा",
  "Start Shift": "शिफ्ट सुरू करा",
  "Quick Sales Terminal": "जलद विक्री टर्मिनल",
  "Order Cart": "ऑर्डर कार्ट",
  Clear: "पुसा",
  Total: "एकूण",
  "Select Customer": "ग्राहक निवडा",
  "Loading shop dashboard...": "दुकान डॅशबोर्ड लोड होत आहे...",
  "Shop Operational Dashboard": "दुकान ऑपरेशनल डॅशबोर्ड",
  "Today's Sales": "आजची विक्री",
  Cash: "रोख",
  "Udhari Outstanding": "बाकी उधारी",
  customers: "ग्राहक",
  "Repaid today": "आज परतफेड",
  "Cash Custody Held": "ताब्यातील रोख",
  discrepancies: "फरक",
  "Active Shifts & Stock": "सक्रिय शिफ्ट आणि स्टॉक",
  shifts: "शिफ्ट",
  "low stock items": "कमी स्टॉक वस्तू",
  "Action Needed:": "कृती आवश्यक:",
  "Employee-wise Sales Today": "कर्मचाऱ्यानुसार आजची विक्री",
  "No sales recorded today.": "आज कोणतीही विक्री नोंदलेली नाही.",
  "Low Stock Alerts": "कमी स्टॉक सूचना",
  "No sales recorded yet.": "अद्याप कोणतीही विक्री नोंदलेली नाही.",
  Reverse: "रिव्हर्स करा",
  Cancel: "रद्द करा",
  "Confirm Reversal": "रिव्हर्सलची पुष्टी करा",
  "Attendance & Shifts": "उपस्थिती आणि शिफ्ट",
  "End Active Shift": "सक्रिय शिफ्ट संपवा",
  "In progress": "प्रगतीपथावर",
  OPEN: "उघडी",
  OPENING_STOCK: "प्रारंभिक साठा",
  STOCK_RECEIPT: "साठा प्राप्ती",
  SALE_CONSUMPTION: "विक्री वापर",
  STOCK_ADJUSTMENT: "साठा समायोजन",
  SPOILAGE: "नासाडी",
  WASTAGE: "अपव्यय",
  PERSONAL_CONSUMPTION: "वैयक्तिक वापर",
  REVERSAL: "रिव्हर्सल",
  CLOSED: "बंद",
  "Mark all read": "सर्व वाचलेले करा",
  "No notifications yet.": "अद्याप कोणत्याही सूचना नाहीत.",
  "Shop Settings": "दुकान सेटिंग्ज",
  "Settings updated.": "सेटिंग्ज अपडेट झाल्या.",
  "Save Settings": "सेटिंग्ज जतन करा",
  "Cash Custody & Settlement": "रोख ताबा आणि तडजोड",
  "Sell ₹": "विक्री ₹",
  "Name (e.g. Cutting Chai)": "नाव (उदा. कटिंग चहा)",
  "Select Product Icon": "उत्पादन चिन्ह निवडा",
  "-- Raw Material --": "-- कच्चा माल --",
  "-- Unlisted Supplier --": "-- सूचीबद्ध नसलेला पुरवठादार --",
  "Invoice Ref (optional)": "इनव्हॉइस संदर्भ (पर्यायी)",
  "Unit cost ₹": "एकक किंमत ₹",
  "Credit Cap: N/A": "क्रेडिट मर्यादा: लागू नाही",
  "Credit Cap: ₹50": "क्रेडिट मर्यादा: ₹50",
  "Credit Cap: ₹100": "क्रेडिट मर्यादा: ₹100",
  "Credit Cap: ₹200": "क्रेडिट मर्यादा: ₹200",
  "Credit Cap: ₹500": "क्रेडिट मर्यादा: ₹500",
  "Credit Cap: ₹1,000": "क्रेडिट मर्यादा: ₹1,000",
  "Credit Cap: Custom (₹250)": "क्रेडिट मर्यादा: कस्टम (₹250)",
  "Declare Shift Cash Closing": "शिफ्ट रोख क्लोजिंग नोंदवा",
  "Submit Cash Closing": "रोख क्लोजिंग सबमिट करा",
  "Hand Over Cash to Owner": "मालकाकडे रोख सोपवा",
  "Initiate Handover": "हस्तांतरण सुरू करा",
  "Cash Handovers": "रोख हस्तांतरण",
  "Confirm Receipt": "प्राप्तीची पुष्टी करा",
  Reject: "नकार द्या",
  "Products & Recipes": "उत्पादने आणि पाककृती",
  "Add Product": "उत्पादन जोडा",
  "Sellable": "विक्रीयोग्य",
  "Raw Material": "कच्चा माल",
  Both: "दोन्ही",
  "Save Product": "उत्पादन जतन करा",
  Close: "बंद करा",
  "Add Ingredient": "साहित्य जोडा",
  "Save Recipe": "पाककृती जतन करा",
  "Inward & Stock Receipts": "आवक आणि स्टॉक पावत्या",
  "Record Stock Receipt": "स्टॉक पावती नोंदवा",
  "Save Receipt": "पावती जतन करा",
  "Add Supplier": "पुरवठादार जोडा",
  "Save Supplier": "पुरवठादार जतन करा",
  "Receipt History": "पावती इतिहास",
  Confirm: "पुष्टी करा",
  Supplier: "पुरवठादार",
  Date: "तारीख",
  "Inventory Ledger & Reconciliation": "इन्व्हेंटरी लेजर आणि जुळवणी",
  "Actual Physical Qty": "प्रत्यक्ष भौतिक प्रमाण",
  "Reconcile Stock": "स्टॉक जुळवा",
  "Recent Ledger Movements": "अलीकडील लेजर हालचाली",
  Type: "प्रकार",
  Reason: "कारण",
  Time: "वेळ",
  "Employees & Udhari Permissions": "कर्मचारी आणि उधारी परवानग्या",
  "Employee Name": "कर्मचाऱ्याचे नाव",
  Phone: "फोन",
  Password: "पासवर्ड",
  "Add Employee": "कर्मचारी जोडा",
  "Record Udhari": "उधारी नोंदवा",
  "Create Customers": "ग्राहक तयार करा",
  "Collect Repayments": "परतफेड घ्या",
  "View Balances": "शिल्लक पहा",
  "Edit Customers": "ग्राहक संपादित करा",
  "Request Reversal": "रिव्हर्सल विनंती करा",
  "Udhari / Khata & Repayments": "उधारी / खाते आणि परतफेड",
  "Collect Repayment": "परतफेड घ्या",
  Other: "इतर",
  "Record Repayment": "परतफेड नोंदवा",
  "Add Customer": "ग्राहक जोडा",
  "Customer Name": "ग्राहकाचे नाव",
  "Create Customer": "ग्राहक तयार करा",
  "Pending Udhari Approvals": "प्रलंबित उधारी मंजुरी",
  Approve: "मंजूर करा",
  "Open Customer Disputes": "उघाद ग्राहक विवाद",
  "Resolve Valid": "योग्य म्हणून सोडवा",
  "Reject Dispute": "विवाद नाकारा",
  Customer: "ग्राहक",
  Amount: "रक्कम",
  Payment: "पेमेंट",
  Previous: "मागील",
  Next: "पुढे",
  "Skip tour": "टूर वगळा",
  "Finish tour": "टूर पूर्ण करा",
  Step: "पायरी",
  "Step {{current}} of {{total}}": "पायरी {{current}} / {{total}}",
  Finish: "पूर्ण करा",
  "Skip Tour": "टूर वगळा",
  "This screen is not available right now. You can continue safely.": "ही स्क्रीन सध्या उपलब्ध नाही. तुम्ही सुरक्षितपणे पुढे जाऊ शकता.",
  "Follow the highlighted feature": "हायलाइट केलेल्या सुविधेचे अनुसरण करा",
};

const gu: MessageMap = {
  ...en,
  by: "દ્વારા",
  claimed: "દાવો કર્યો",
  Languages: "ભાષાઓ",
  languages: "ભાષાઓ",
  "role.vendorAdmin": "વિક્રેતા સંચાલક",
  "role.employee": "કર્મચારી",
  "nav.salesTerminal": "વેચાણ ટર્મિનલ",
  "nav.dashboard": "ડેશબોર્ડ",
  "nav.salesReversals": "વેચાણ અને રિવર્સલ",
  "nav.productsRecipes": "ઉત્પાદનો અને રેસિપી",
  "nav.inwardReceipts": "આવક રસીદો",
  "nav.inventoryLedger": "ઇન્વેન્ટરી લેજર",
  "nav.udhariKhata": "ઉધારી / ખાતું",
  "nav.udhariRepayments": "ઉધારી અને ચુકવણી",
  "nav.cashCustody": "રોકડ કસ્ટડી",
  "nav.cashClosing": "રોકડ અને ક્લોઝિંગ",
  "nav.attendance": "હાજરી",
  "nav.myShifts": "મારી શિફ્ટ",
  "nav.employees": "કર્મચારીઓ",
  "nav.mySales": "મારું વેચાણ",
  "nav.settings": "સેટિંગ્સ",
  "How It Works": "આ કેવી રીતે કામ કરે છે",
  "Start with your shop dashboard": "તમારા દુકાન ડેશબોર્ડથી શરૂઆત કરો",
  "Review sales and reversals": "વેચાણ અને રિવર્સલની સમીક્ષા કરો",
  "Manage products and recipes": "ઉત્પાદનો અને રેસિપી મેનેજ કરો",
  "Record inward stock": "આવક સ્ટોક નોંધો",
  "Keep the stock ledger accurate": "સ્ટોક લેજર સચોટ રાખો",
  "Manage Udhari and Khata": "ઉધારી અને ખાતું મેનેજ કરો",
  "Track cash custody": "રોકડ કસ્ટડી ટ્રૅક કરો",
  "See who is working": "કોણ કામ કરી રહ્યું છે તે જુઓ",
  "Manage employees and permissions": "કર્મચારીઓ અને પરવાનગીઓ મેનેજ કરો",
  "Keep shop settings current": "દુકાન સેટિંગ્સ અપડેટ રાખો",
  "Start your shift": "તમારી શિફ્ટ શરૂ કરો",
  "Choose products quickly": "ઉત્પાદનો ઝડપથી પસંદ કરો",
  "Complete the sale": "વેચાણ પૂર્ણ કરો",
  "Use Udhari and customer tools": "ઉધારી અને ગ્રાહક ટૂલ્સનો ઉપયોગ કરો",
  "Declare your shift cash": "તમારી શિફ્ટની રોકડ જાહેર કરો",
  "Hand over cash safely": "રોકડ સુરક્ષિત રીતે સોંપો",
  "Review your attendance": "તમારી હાજરીની સમીક્ષા કરો",
  "Check your recorded sales": "તમારું નોંધાયેલ વેચાણ તપાસો",
  Notifications: "સૂચનાઓ",
  Logout: "લૉગ આઉટ",
  "Toggle navigation": "નેવિગેશન બદલો",
  "Install App": "ઍપ ઇન્સ્ટોલ કરો",
  "Offline Mode": "ઑફલાઇન મોડ",
  "Syncing...": "સિંક થઈ રહ્યું છે...",
  "Sync Now": "હમણાં સિંક કરો",
  "Shift Active": "શિફ્ટ સક્રિય છે",
  "Shift Not Started": "શિફ્ટ શરૂ થઈ નથી",
  "End Shift": "શિફ્ટ સમાપ્ત કરો",
  "Start Shift": "શિફ્ટ શરૂ કરો",
  "Quick Sales Terminal": "ઝડપી વેચાણ ટર્મિનલ",
  "Order Cart": "ઓર્ડર કાર્ટ",
  Clear: "સાફ કરો",
  Total: "કુલ",
  "Select Customer": "ગ્રાહક પસંદ કરો",
  "Loading shop dashboard...": "દુકાન ડેશબોર્ડ લોડ થઈ રહ્યું છે...",
  "Shop Operational Dashboard": "દુકાન ઓપરેશનલ ડેશબોર્ડ",
  "Today's Sales": "આજનું વેચાણ",
  Cash: "રોકડ",
  "Udhari Outstanding": "બાકી ઉધારી",
  customers: "ગ્રાહકો",
  "Repaid today": "આજે ચૂકવેલ",
  "Cash Custody Held": "રોકડ કસ્ટડી",
  discrepancies: "તફાવતો",
  "Active Shifts & Stock": "સક્રિય શિફ્ટ અને સ્ટોક",
  shifts: "શિફ્ટ",
  "low stock items": "ઓછા સ્ટોકની વસ્તુઓ",
  "Action Needed:": "કાર્યવાહી જરૂરી:",
  "Employee-wise Sales Today": "કર્મચારી મુજબ આજનું વેચાણ",
  "No sales recorded today.": "આજે કોઈ વેચાણ નોંધાયું નથી.",
  "Low Stock Alerts": "ઓછા સ્ટોકની ચેતવણીઓ",
  "No sales recorded yet.": "હજુ સુધી કોઈ વેચાણ નોંધાયું નથી.",
  Reverse: "રિવર્સ કરો",
  Cancel: "રદ કરો",
  "Confirm Reversal": "રિવર્સલની પુષ્ટિ કરો",
  "Attendance & Shifts": "હાજરી અને શિફ્ટ",
  "End Active Shift": "સક્રિય શિફ્ટ સમાપ્ત કરો",
  "In progress": "પ્રગતિમાં",
  OPEN: "ખુલ્લી",
  OPENING_STOCK: "પ્રારંભિક સ્ટોક",
  STOCK_RECEIPT: "સ્ટોક રસીદ",
  SALE_CONSUMPTION: "વેચાણ વપરાશ",
  STOCK_ADJUSTMENT: "સ્ટોક સમાયોજન",
  SPOILAGE: "બગાડ",
  WASTAGE: "બગાડેલો જથ્થો",
  PERSONAL_CONSUMPTION: "વ્યક્તિગત વપરાશ",
  REVERSAL: "રિવર્સલ",
  CLOSED: "બંધ",
  "Mark all read": "બધું વાંચેલું કરો",
  "No notifications yet.": "હજુ કોઈ સૂચના નથી.",
  "Shop Settings": "દુકાન સેટિંગ્સ",
  "Settings updated.": "સેટિંગ્સ અપડેટ થઈ.",
  "Save Settings": "સેટિંગ્સ સાચવો",
  "Cash Custody & Settlement": "રોકડ કસ્ટડી અને સમાધાન",
  "Sell ₹": "વેચાણ ₹",
  "Name (e.g. Cutting Chai)": "નામ (દા.ત. કટિંગ ચા)",
  "Select Product Icon": "ઉત્પાદન આઇકન પસંદ કરો",
  "-- Raw Material --": "-- કાચો માલ --",
  "-- Unlisted Supplier --": "-- સૂચિમાં ન હોય તેવો સપ્લાયર --",
  "Invoice Ref (optional)": "ઇન્વોઇસ સંદર્ભ (વૈકલ્પિક)",
  "Unit cost ₹": "એકમ કિંમત ₹",
  "Credit Cap: N/A": "ક્રેડિટ મર્યાદા: લાગુ નથી",
  "Credit Cap: ₹50": "ક્રેડિટ મર્યાદા: ₹50",
  "Credit Cap: ₹100": "ક્રેડિટ મર્યાદા: ₹100",
  "Credit Cap: ₹200": "ક્રેડિટ મર્યાદા: ₹200",
  "Credit Cap: ₹500": "ક્રેડિટ મર્યાદા: ₹500",
  "Credit Cap: ₹1,000": "ક્રેડિટ મર્યાદા: ₹1,000",
  "Credit Cap: Custom (₹250)": "ક્રેડિટ મર્યાદા: કસ્ટમ (₹250)",
  "Declare Shift Cash Closing": "શિફ્ટ રોકડ ક્લોઝિંગ જાહેર કરો",
  "Submit Cash Closing": "રોકડ ક્લોઝિંગ સબમિટ કરો",
  "Hand Over Cash to Owner": "માલિકને રોકડ સોંપો",
  "Initiate Handover": "હસ્તાંતરણ શરૂ કરો",
  "Cash Handovers": "રોકડ હસ્તાંતરણ",
  "Confirm Receipt": "રસીદની પુષ્ટિ કરો",
  Reject: "નકારો",
  "Products & Recipes": "ઉત્પાદનો અને રેસિપી",
  "Add Product": "ઉત્પાદન ઉમેરો",
  "Sellable": "વેચાણયોગ્ય",
  "Raw Material": "કાચો માલ",
  Both: "બંને",
  "Save Product": "ઉત્પાદન સાચવો",
  Close: "બંધ કરો",
  "Add Ingredient": "સામગ્રી ઉમેરો",
  "Save Recipe": "રેસિપી સાચવો",
  "Inward & Stock Receipts": "આવક અને સ્ટોક રસીદો",
  "Record Stock Receipt": "સ્ટોક રસીદ નોંધો",
  "Save Receipt": "રસીદ સાચવો",
  "Add Supplier": "સપ્લાયર ઉમેરો",
  "Save Supplier": "સપ્લાયર સાચવો",
  "Receipt History": "રસીદ ઇતિહાસ",
  Confirm: "પુષ્ટિ કરો",
  Supplier: "સપ્લાયર",
  Date: "તારીખ",
  "Inventory Ledger & Reconciliation": "ઇન્વેન્ટરી લેજર અને સમાધાન",
  "Actual Physical Qty": "વાસ્તવિક ભૌતિક જથ્થો",
  "Reconcile Stock": "સ્ટોકનું સમાધાન કરો",
  "Recent Ledger Movements": "તાજેતરની લેજર હિલચાલ",
  Type: "પ્રકાર",
  Reason: "કારણ",
  Time: "સમય",
  "Employees & Udhari Permissions": "કર્મચારીઓ અને ઉધારી પરવાનગીઓ",
  "Employee Name": "કર્મચારીનું નામ",
  Phone: "ફોન",
  Password: "પાસવર્ડ",
  "Add Employee": "કર્મચારી ઉમેરો",
  "Record Udhari": "ઉધારી નોંધો",
  "Create Customers": "ગ્રાહકો બનાવો",
  "Collect Repayments": "ચુકવણી મેળવો",
  "View Balances": "બેલેન્સ જુઓ",
  "Edit Customers": "ગ્રાહકો સંપાદિત કરો",
  "Request Reversal": "રિવર્સલની વિનંતી કરો",
  "Udhari / Khata & Repayments": "ઉધારી / ખાતું અને ચુકવણી",
  "Collect Repayment": "ચુકવણી મેળવો",
  Other: "અન્ય",
  "Record Repayment": "ચુકવણી નોંધો",
  "Add Customer": "ગ્રાહક ઉમેરો",
  "Customer Name": "ગ્રાહકનું નામ",
  "Create Customer": "ગ્રાહક બનાવો",
  "Pending Udhari Approvals": "બાકી ઉધારી મંજૂરીઓ",
  Approve: "મંજૂર કરો",
  "Open Customer Disputes": "ગ્રાહકના ખુલ્લા વિવાદો",
  "Resolve Valid": "માન્ય તરીકે ઉકેલો",
  "Reject Dispute": "વિવાદ નકારો",
  Customer: "ગ્રાહક",
  Amount: "રકમ",
  Payment: "ચુકવણી",
  Previous: "પાછળ",
  Next: "આગળ",
  "Skip tour": "ટૂર છોડો",
  "Finish tour": "ટૂર પૂર્ણ કરો",
  Step: "પગલું",
  "Step {{current}} of {{total}}": "પગલું {{current}} / {{total}}",
  Finish: "પૂર્ણ કરો",
  "Skip Tour": "ટૂર છોડો",
  "This screen is not available right now. You can continue safely.": "આ સ્ક્રીન અત્યારે ઉપલબ્ધ નથી. તમે સુરક્ષિત રીતે આગળ વધી શકો છો.",
  "Follow the highlighted feature": "હાઇલાઇટ કરેલી સુવિધાને અનુસરો",
};

const auditEn: MessageMap = {
  "Configure raw materials, sellable items, icons, prices, and versioned BOM recipes.": "Configure raw materials, sellable items, icons, prices, and versioned BOM recipes.",
  "Add Product": "Add Product",
  "Sellable": "Sellable",
  "Raw Material": "Raw Material",
  "Both": "Both",
  "Purchase Price (₹):": "Purchase Price (₹):",
  "Save Product": "Save Product",
  "Configure Recipe Ingredients": "Configure Recipe Ingredients",
  "Add Ingredient": "Add Ingredient",
  "Publish Recipe Version": "Publish Recipe Version",
  "Configure Recipe": "Configure Recipe",
  "Deactivate": "Deactivate",
  "Activate": "Activate",
  "Recipe v{{version}}:": "Recipe v{{version}}:",
  "Stock:": "Stock:",
  "base:": "base:",
  "Expected stock is calculated from append-only movements. Reconcile physical counts here.": "Expected stock is calculated from append-only movements. Reconcile physical counts here.",
  "-- Select Product --": "-- Select Product --",
  "Actual Physical Qty": "Actual Physical Qty",
  "Reason (e.g. Evening count)": "Reason (e.g. Evening count)",
  "Reconcile Stock": "Reconcile Stock",
  LOW: "LOW",
  "Recent Ledger Movements": "Recent Ledger Movements",
  Product: "Product",
  Type: "Type",
  Delta: "Delta",
  Reason: "Reason",
  Time: "Time",
  "Expected:": "Expected:",
  "Physical stock reconciled and logged.": "Physical stock reconciled and logged.",
  "Record every stock delivery. Only confirmed receipts increase available inventory.": "Record every stock delivery. Only confirmed receipts increase available inventory.",
  "Record Stock Receipt": "Record Stock Receipt",
  "-- Unlisted Supplier --": "-- Unlisted Supplier --",
  "-- Product --": "-- Product --",
  Qty: "Qty",
  "Confirm immediately": "Confirm immediately",
  "Save Receipt": "Save Receipt",
  "Add Supplier": "Add Supplier",
  Add: "Add",
  "Receipt History": "Receipt History",
  Supplier: "Supplier",
  CONFIRMED: "CONFIRMED",
  DRAFT: "DRAFT",
  Confirm: "Confirm",
  "Cash Custody & Settlement": "Cash Custody & Settlement",
  "Physical cash held by employees is tracked separately from revenue. Handovers require receiver confirmation.": "Physical cash held by employees is tracked separately from revenue. Handovers require receiver confirmation.",
  "Declare Shift Cash Closing": "Declare Shift Cash Closing",
  "Submit Cash Closing": "Submit Cash Closing",
  "Hand Over Cash to Owner": "Hand Over Cash to Owner",
  "Initiate Handover": "Initiate Handover",
  "Cash Handovers": "Cash Handovers",
  "Confirm Receipt": "Confirm Receipt",
  "Recent Shift Closings": "Recent Shift Closings",
  "Diff:": "Diff:",
  "Expected": "Expected",
  "Declared": "Declared",
  PENDING_CONFIRMATION: "PENDING CONFIRMATION",
  "Udhari / Khata & Repayments": "Udhari / Khata & Repayments",
  "Customer credit ledgers, repayments with customer verification, approvals, and disputes.": "Customer credit ledgers, repayments with customer verification, approvals, and disputes.",
  "Collect Repayment": "Collect Repayment",
  "Due:": "Due:",
  "Record Repayment": "Record Repayment",
  "Customer Acknowledgement Pending": "Customer Acknowledgement Pending",
  "Customer OTP (send to customer):": "Customer OTP (send to customer):",
  "Customer scans QR to confirm payment.": "Customer scans QR to confirm payment.",
  "Verify Acknowledgement": "Verify Acknowledgement",
  "Add Customer": "Add Customer",
  "Pending Udhari Approvals": "Pending Udhari Approvals",
  Approve: "Approve",
  "Open Customer Disputes": "Open Customer Disputes",
  "Mark Valid": "Mark Valid",
  "Customer Khata Accounts": "Customer Khata Accounts",
  Limit: "Limit",
  "Customer Self-Service Link": "Customer Self-Service Link",
  "Payment marked as Customer Acknowledged!": "Payment marked as Customer Acknowledged!",
  "Payment method": "Payment method",
  "Reversal failed": "Reversal failed",
  "Closing failed": "Closing failed",
  "Handover failed": "Handover failed",
  "Failed to create product": "Failed to create product",
  "Failed to add customer": "Failed to add customer",
  "Failed to add employee": "Failed to add employee",
  "Repayment failed": "Repayment failed",
  "Verification failed": "Verification failed",
  "Failed to record sale": "Failed to record sale",
  "Product created.": "Product created.",
  "Recipe saved as new version.": "Recipe saved as new version.",
  "Customer created.": "Customer created.",
  "Employee added with default Udhari access OFF.": "Employee added with default Udhari access OFF.",
  "Sale reversed and inventory/credit/cash adjusted.": "Sale reversed and inventory/credit/cash adjusted.",
  "Shift cash closing recorded.": "Shift cash closing recorded.",
  "Handover initiated — awaiting receiver confirmation.": "Handover initiated — awaiting receiver confirmation.",
  "Repayment recorded ({{receipt}}).": "Repayment recorded ({{receipt}}).",
  "Sale recorded: {{amount}}": "Sale recorded: {{amount}}",
  "Sale recorded as Pending Approval ({{amount}})": "Sale recorded as Pending Approval ({{amount}})",
  "Walk-in Supplier": "Walk-in Supplier",
  "Verified and reconciled": "Verified and reconciled",
  "No payment found": "No payment found",
  "Auto-approve within limits": "Auto-approve within limits",
  "Require approval above threshold": "Require approval above threshold",
  "Require approval for every credit sale": "Require approval for every credit sale",
  "Require active shift before employees can record sales": "Require active shift before employees can record sales",
  "Allow offline Udhari (restricted by default)": "Allow offline Udhari (restricted by default)",
  "Vendor Verification PIN (4–8 digits, optional)": "Vendor Verification PIN (4–8 digits, optional)",
  "Save Settings": "Save Settings",
  "Add Employee": "Add Employee",
  "Credit Cap: Custom (₹250)": "Credit Cap: Custom (₹250)",
  "Record Udhari": "Record Udhari",
  "Create Customers": "Create Customers",
  "Collect Repayments": "Collect Repayments",
  "View Balances": "View Balances",
  "Edit Customers": "Edit Customers",
  "Request Reversal": "Request Reversal",
  "Loading shop dashboard...": "Loading shop dashboard...",
  "All tracked products are above threshold.": "All tracked products are above threshold.",
  "Action Needed:": "Action Needed:",
};

const auditHi: MessageMap = {
  "Configure raw materials, sellable items, icons, prices, and versioned BOM recipes.": "कच्चे माल, बिक्री योग्य वस्तुओं, आइकन, कीमतों और संस्करणित BOM रेसिपी को कॉन्फ़िगर करें।",
  "Add Product": "उत्पाद जोड़ें", Sellable: "बिक्री योग्य", "Raw Material": "कच्चा माल", Both: "दोनों", "Purchase Price (₹):": "खरीद मूल्य (₹):", "Save Product": "उत्पाद सहेजें", "Configure Recipe Ingredients": "रेसिपी सामग्री कॉन्फ़िगर करें", "Add Ingredient": "सामग्री जोड़ें", "Publish Recipe Version": "रेसिपी संस्करण प्रकाशित करें", "Configure Recipe": "रेसिपी कॉन्फ़िगर करें", Deactivate: "निष्क्रिय करें", Activate: "सक्रिय करें", "Recipe v{{version}}:": "रेसिपी v{{version}}:", "Stock:": "स्टॉक:", "base:": "आधार:",
  "Expected stock is calculated from append-only movements. Reconcile physical counts here.": "अपेक्षित स्टॉक केवल-जोड़े जाने वाली गतिविधियों से गणना होता है। भौतिक गणना का मिलान यहाँ करें।", "-- Select Product --": "-- उत्पाद चुनें --", "Actual Physical Qty": "वास्तविक भौतिक मात्रा", "Reason (e.g. Evening count)": "कारण (जैसे शाम की गणना)", "Reconcile Stock": "स्टॉक का मिलान करें", LOW: "कम", "Recent Ledger Movements": "हाल की लेजर गतिविधियाँ", Product: "उत्पाद", Type: "प्रकार", Delta: "अंतर", Reason: "कारण", Time: "समय", "Expected:": "अपेक्षित:", "Physical stock reconciled and logged.": "भौतिक स्टॉक का मिलान और रिकॉर्ड किया गया।",
  "Record every stock delivery. Only confirmed receipts increase available inventory.": "हर स्टॉक डिलीवरी दर्ज करें। केवल पुष्ट रसीदें उपलब्ध इन्वेंटरी बढ़ाती हैं।", "Record Stock Receipt": "स्टॉक रसीद दर्ज करें", "-- Unlisted Supplier --": "-- असूचीबद्ध सप्लायर --", "-- Product --": "-- उत्पाद --", Qty: "मात्रा", "Confirm immediately": "तुरंत पुष्टि करें", "Save Receipt": "रसीद सहेजें", "Add Supplier": "सप्लायर जोड़ें", Add: "जोड़ें", "Receipt History": "रसीद इतिहास", Supplier: "सप्लायर", CONFIRMED: "पुष्ट", DRAFT: "ड्राफ्ट", Confirm: "पुष्टि करें",
  "Cash Custody & Settlement": "नकद अभिरक्षा और निपटान", "Physical cash held by employees is tracked separately from revenue. Handovers require receiver confirmation.": "कर्मचारियों के पास रखी नकदी को राजस्व से अलग ट्रैक किया जाता है। हस्तांतरण के लिए प्राप्तकर्ता की पुष्टि आवश्यक है।", "Declare Shift Cash Closing": "शिफ्ट नकद क्लोजिंग दर्ज करें", "Submit Cash Closing": "नकद क्लोजिंग जमा करें", "Hand Over Cash to Owner": "मालिक को नकद सौंपें", "Initiate Handover": "हस्तांतरण शुरू करें", "Cash Handovers": "नकद हस्तांतरण", "Confirm Receipt": "प्राप्ति की पुष्टि करें", "Recent Shift Closings": "हाल की शिफ्ट क्लोजिंग", "Diff:": "अंतर:", Expected: "अपेक्षित", Declared: "घोषित", PENDING_CONFIRMATION: "पुष्टि लंबित",
  "Udhari / Khata & Repayments": "उधारी / खाता और भुगतान", "Customer credit ledgers, repayments with customer verification, approvals, and disputes.": "ग्राहक क्रेडिट लेजर, ग्राहक सत्यापन वाले भुगतान, अनुमोदन और विवाद।", "Collect Repayment": "भुगतान लें", "Due:": "बकाया:", "Record Repayment": "भुगतान दर्ज करें", "Customer Acknowledgement Pending": "ग्राहक स्वीकृति लंबित", "Customer OTP (send to customer):": "ग्राहक OTP (ग्राहक को भेजें):", "Customer scans QR to confirm payment.": "भुगतान की पुष्टि के लिए ग्राहक QR स्कैन करता है।", "Verify Acknowledgement": "स्वीकृति सत्यापित करें", "Add Customer": "ग्राहक जोड़ें", "Pending Udhari Approvals": "लंबित उधारी अनुमोदन", Approve: "अनुमोदित करें", "Open Customer Disputes": "खुले ग्राहक विवाद", "Mark Valid": "मान्य चिह्नित करें", "Customer Khata Accounts": "ग्राहक खाता खाते", Limit: "सीमा", "Customer Self-Service Link": "ग्राहक स्व-सेवा लिंक", "Payment marked as Customer Acknowledged!": "भुगतान ग्राहक द्वारा स्वीकृत चिह्नित किया गया!",
  "Product created.": "उत्पाद बन गया।", "Recipe saved as new version.": "रेसिपी नए संस्करण के रूप में सहेजी गई।", "Customer created.": "ग्राहक बन गया।", "Employee added with default Udhari access OFF.": "कर्मचारी जोड़ा गया; डिफ़ॉल्ट उधारी एक्सेस बंद है।", "Sale reversed and inventory/credit/cash adjusted.": "बिक्री रिवर्स की गई और इन्वेंटरी/क्रेडिट/नकदी समायोजित हुई।", "Shift cash closing recorded.": "शिफ्ट नकद क्लोजिंग दर्ज हुई।", "Handover initiated — awaiting receiver confirmation.": "हस्तांतरण शुरू हुआ — प्राप्तकर्ता की पुष्टि लंबित है।", "Repayment recorded ({{receipt}}).": "भुगतान दर्ज हुआ ({{receipt}})।", "Walk-in Supplier": "वॉक-इन सप्लायर", "Verified and reconciled": "सत्यापित और मिलान किया गया", "No payment found": "कोई भुगतान नहीं मिला",
  "Auto-approve within limits": "सीमा के भीतर स्वतः अनुमोदन", "Require approval above threshold": "सीमा से ऊपर अनुमोदन आवश्यक", "Require approval for every credit sale": "हर क्रेडिट बिक्री के लिए अनुमोदन आवश्यक", "Require active shift before employees can record sales": "कर्मचारियों को बिक्री दर्ज करने से पहले सक्रिय शिफ्ट आवश्यक", "Allow offline Udhari (restricted by default)": "ऑफलाइन उधारी की अनुमति दें (डिफ़ॉल्ट रूप से सीमित)", "Vendor Verification PIN (4–8 digits, optional)": "विक्रेता सत्यापन PIN (4–8 अंक, वैकल्पिक)", "Save Settings": "सेटिंग्स सहेजें", "Add Employee": "कर्मचारी जोड़ें", "Credit Cap: Custom (₹250)": "क्रेडिट सीमा: कस्टम (₹250)", "Record Udhari": "उधारी दर्ज करें", "Create Customers": "ग्राहक बनाएँ", "Collect Repayments": "भुगतान लें", "View Balances": "शेष देखें", "Edit Customers": "ग्राहक संपादित करें", "Request Reversal": "रिवर्सल अनुरोध करें", "Loading shop dashboard...": "दुकान डैशबोर्ड लोड हो रहा है...", "All tracked products are above threshold.": "सभी ट्रैक किए गए उत्पाद सीमा से ऊपर हैं।", "Action Needed:": "कार्रवाई आवश्यक:",
};

const auditMr: MessageMap = {
  ...auditHi,
  "Add Product": "उत्पादन जोडा", "Configure raw materials, sellable items, icons, prices, and versioned BOM recipes.": "कच्चा माल, विक्रीयोग्य वस्तू, चिन्हे, किंमती आणि आवृत्तीतील BOM पाककृती कॉन्फिगर करा.", Sellable: "विक्रीयोग्य", "Raw Material": "कच्चा माल", Both: "दोन्ही", "Save Product": "उत्पादन जतन करा", "Add Ingredient": "साहित्य जोडा", "Configure Recipe Ingredients": "पाककृती साहित्य कॉन्फिगर करा", "Publish Recipe Version": "पाककृती आवृत्ती प्रकाशित करा", "Configure Recipe": "पाककृती कॉन्फिगर करा", Deactivate: "निष्क्रिय करा", Activate: "सक्रिय करा", "Stock:": "स्टॉक:", "base:": "आधार:", "Expected stock is calculated from append-only movements. Reconcile physical counts here.": "अपेक्षित स्टॉक फक्त-जोडल्या जाणाऱ्या हालचालींमधून मोजला जातो. प्रत्यक्ष मोजणी येथे जुळवा.", "-- Select Product --": "-- उत्पादन निवडा --", "Actual Physical Qty": "प्रत्यक्ष भौतिक प्रमाण", "Reason (e.g. Evening count)": "कारण (उदा. संध्याकाळची मोजणी)", "Reconcile Stock": "स्टॉक जुळवा", LOW: "कमी", "Recent Ledger Movements": "अलीकडील लेजर हालचाली", Product: "उत्पादन", Type: "प्रकार", Delta: "फरक", Reason: "कारण", Time: "वेळ", "Physical stock reconciled and logged.": "प्रत्यक्ष स्टॉक जुळवून नोंदवला.", "Record every stock delivery. Only confirmed receipts increase available inventory.": "प्रत्येक स्टॉक डिलिव्हरी नोंदवा. फक्त पुष्टी केलेल्या पावत्या उपलब्ध इन्व्हेंटरी वाढवतात.", "Record Stock Receipt": "स्टॉक पावती नोंदवा", "-- Unlisted Supplier --": "-- सूचीबद्ध नसलेला पुरवठादार --", "-- Product --": "-- उत्पादन --", Qty: "प्रमाण", "Confirm immediately": "त्वरित पुष्टी करा", "Save Receipt": "पावती जतन करा", "Add Supplier": "पुरवठादार जोडा", Add: "जोडा", "Receipt History": "पावती इतिहास", Supplier: "पुरवठादार", CONFIRMED: "पुष्टी", DRAFT: "मसुदा", Confirm: "पुष्टी करा", "Cash Custody & Settlement": "रोख ताबा आणि तडजोड", "Declare Shift Cash Closing": "शिफ्ट रोख क्लोजिंग नोंदवा", "Submit Cash Closing": "रोख क्लोजिंग सबमिट करा", "Hand Over Cash to Owner": "मालकाकडे रोख सोपवा", "Initiate Handover": "हस्तांतरण सुरू करा", "Cash Handovers": "रोख हस्तांतरण", "Confirm Receipt": "प्राप्तीची पुष्टी करा", "Recent Shift Closings": "अलीकडील शिफ्ट क्लोजिंग", "Udhari / Khata & Repayments": "उधारी / खाते आणि परतफेड", "Collect Repayment": "परतफेड घ्या", "Record Repayment": "परतफेड नोंदवा", "Customer Acknowledgement Pending": "ग्राहक स्वीकृती प्रलंबित", "Verify Acknowledgement": "स्वीकृती सत्यापित करा", "Pending Udhari Approvals": "प्रलंबित उधारी मंजुरी", Approve: "मंजूर करा", "Open Customer Disputes": "उघडे ग्राहक विवाद", "Mark Valid": "वैध म्हणून चिन्हांकित करा", "Customer Khata Accounts": "ग्राहक खाते", Limit: "मर्यादा", "Customer Self-Service Link": "ग्राहक स्व-सेवा लिंक", "Payment marked as Customer Acknowledged!": "ग्राहकाने पेमेंट स्वीकारल्याचे चिन्हांकित केले!", "Product created.": "उत्पादन तयार झाले.", "Recipe saved as new version.": "पाककृती नवीन आवृत्ती म्हणून जतन झाली.", "Customer created.": "ग्राहक तयार झाला.", "Employee added with default Udhari access OFF.": "कर्मचारी जोडला; डीफॉल्ट उधारी प्रवेश बंद आहे.", "Shift cash closing recorded.": "शिफ्ट रोख क्लोजिंग नोंदवले.", "Handover initiated — awaiting receiver confirmation.": "हस्तांतरण सुरू झाले — प्राप्तकर्त्याच्या पुष्टीची प्रतीक्षा आहे.", "Save Settings": "सेटिंग्ज जतन करा", "Add Employee": "कर्मचारी जोडा", "Record Udhari": "उधारी नोंदवा", "Create Customers": "ग्राहक तयार करा", "Collect Repayments": "परतफेड घ्या", "View Balances": "शिल्लक पहा", "Edit Customers": "ग्राहक संपादित करा", "Request Reversal": "रिव्हर्सल विनंती करा", "Loading shop dashboard...": "दुकान डॅशबोर्ड लोड होत आहे...", "All tracked products are above threshold.": "सर्व ट्रॅक केलेली उत्पादने मर्यादेपेक्षा वर आहेत.", "Action Needed:": "कृती आवश्यक:",
};

const auditGu: MessageMap = {
  ...auditHi,
  "Configure raw materials, sellable items, icons, prices, and versioned BOM recipes.": "કાચા માલ, વેચાણયોગ્ય વસ્તુઓ, આઇકન, કિંમતો અને વર્ઝનવાળી BOM રેસિપી ગોઠવો.", "Add Product": "ઉત્પાદન ઉમેરો", Sellable: "વેચાણયોગ્ય", "Raw Material": "કાચો માલ", Both: "બંને", "Save Product": "ઉત્પાદન સાચવો", "Configure Recipe Ingredients": "રેસિપી સામગ્રી ગોઠવો", "Add Ingredient": "સામગ્રી ઉમેરો", "Publish Recipe Version": "રેસિપી વર્ઝન પ્રકાશિત કરો", "Configure Recipe": "રેસિપી ગોઠવો", Deactivate: "નિષ્ક્રિય કરો", Activate: "સક્રિય કરો", "Stock:": "સ્ટોક:", "base:": "આધાર:", "Expected stock is calculated from append-only movements. Reconcile physical counts here.": "અપેક્ષિત સ્ટોક માત્ર ઉમેરાતી હિલચાલથી ગણાય છે. ભૌતિક ગણતરીનું સમાધાન અહીં કરો.", "-- Select Product --": "-- ઉત્પાદન પસંદ કરો --", "Actual Physical Qty": "વાસ્તવિક ભૌતિક જથ્થો", "Reason (e.g. Evening count)": "કારણ (દા.ત. સાંજની ગણતરી)", "Reconcile Stock": "સ્ટોકનું સમાધાન કરો", LOW: "ઓછું", "Recent Ledger Movements": "તાજેતરની લેજર હિલચાલ", Product: "ઉત્પાદન", Type: "પ્રકાર", Delta: "તફાવત", Reason: "કારણ", Time: "સમય", "Physical stock reconciled and logged.": "ભૌતિક સ્ટોકનું સમાધાન અને નોંધણી થઈ.", "Record every stock delivery. Only confirmed receipts increase available inventory.": "દરેક સ્ટોક ડિલિવરી નોંધો. ફક્ત પુષ્ટિ કરેલી રસીદો ઉપલબ્ધ ઇન્વેન્ટરી વધારે છે.", "Record Stock Receipt": "સ્ટોક રસીદ નોંધો", "-- Unlisted Supplier --": "-- સૂચિમાં ન હોય તેવો સપ્લાયર --", "-- Product --": "-- ઉત્પાદન --", Qty: "જથ્થો", "Confirm immediately": "તુરંત પુષ્ટિ કરો", "Save Receipt": "રસીદ સાચવો", "Add Supplier": "સપ્લાયર ઉમેરો", Add: "ઉમેરો", "Receipt History": "રસીદ ઇતિહાસ", Supplier: "સપ્લાયર", CONFIRMED: "પુષ્ટિ", DRAFT: "ડ્રાફ્ટ", Confirm: "પુષ્ટિ કરો", "Cash Custody & Settlement": "રોકડ કસ્ટડી અને સમાધાન", "Declare Shift Cash Closing": "શિફ્ટ રોકડ ક્લોઝિંગ જાહેર કરો", "Submit Cash Closing": "રોકડ ક્લોઝિંગ સબમિટ કરો", "Hand Over Cash to Owner": "માલિકને રોકડ સોંપો", "Initiate Handover": "હસ્તાંતરણ શરૂ કરો", "Cash Handovers": "રોકડ હસ્તાંતરણ", "Confirm Receipt": "રસીદની પુષ્ટિ કરો", "Recent Shift Closings": "તાજેતરની શિફ્ટ ક્લોઝિંગ", "Udhari / Khata & Repayments": "ઉધારી / ખાતું અને ચુકવણી", "Collect Repayment": "ચુકવણી મેળવો", "Record Repayment": "ચુકવણી નોંધો", "Customer Acknowledgement Pending": "ગ્રાહક સ્વીકૃતિ બાકી", "Verify Acknowledgement": "સ્વીકૃતિ ચકાસો", "Pending Udhari Approvals": "બાકી ઉધારી મંજૂરીઓ", Approve: "મંજૂર કરો", "Open Customer Disputes": "ગ્રાહકના ખુલ્લા વિવાદો", "Mark Valid": "માન્ય તરીકે ચિહ્નિત કરો", "Customer Khata Accounts": "ગ્રાહક ખાતા", Limit: "મર્યાદા", "Customer Self-Service Link": "ગ્રાહક સ્વ-સેવા લિંક", "Payment marked as Customer Acknowledged!": "ચુકવણી ગ્રાહક દ્વારા સ્વીકૃત તરીકે નોંધાઈ!", "Product created.": "ઉત્પાદન બન્યું.", "Recipe saved as new version.": "રેસિપી નવા વર્ઝન તરીકે સાચવાઈ.", "Customer created.": "ગ્રાહક બન્યો.", "Employee added with default Udhari access OFF.": "કર્મચારી ઉમેરાયો; ડિફૉલ્ટ ઉધારી ઍક્સેસ બંધ છે.", "Shift cash closing recorded.": "શિફ્ટ રોકડ ક્લોઝિંગ નોંધાયું.", "Handover initiated — awaiting receiver confirmation.": "હસ્તાંતરણ શરૂ થયું — પ્રાપ્તકર્તાની પુષ્ટિ બાકી છે.", "Save Settings": "સેટિંગ્સ સાચવો", "Add Employee": "કર્મચારી ઉમેરો", "Record Udhari": "ઉધારી નોંધો", "Create Customers": "ગ્રાહકો બનાવો", "Collect Repayments": "ચુકવણી મેળવો", "View Balances": "બેલેન્સ જુઓ", "Edit Customers": "ગ્રાહકો સંપાદિત કરો", "Request Reversal": "રિવર્સલની વિનંતી કરો", "Loading shop dashboard...": "દુકાન ડેશબોર્ડ લોડ થઈ રહ્યું છે...", "All tracked products are above threshold.": "બધા ટ્રૅક કરેલા ઉત્પાદનો મર્યાદાથી ઉપર છે.", "Action Needed:": "કાર્યવાહી જરૂરી:",
};

// The English overlay intentionally repeats a few base labels so the final overlay remains self-documenting.
// @ts-ignore -- duplicate literal keys are resolved by the final overlay value.
const auditExtrasEn: MessageMap = {
  "Tap Start Shift to track your attendance": "Tap Start Shift to track your attendance",
  "Initial opening stock": "Initial opening stock",
  "Recipe consumption for sale": "Recipe consumption for sale",
  "Direct stock sale": "Direct stock sale",
  "Confirmed stock receipt": "Confirmed stock receipt",
  "Stock receipt": "Stock receipt",
  "Sale reversal": "Sale reversal",
  pcs: "pcs", ml: "ml", l: "l", g: "g", kg: "kg",
  "Products & Recipes": "Products & Recipes", "Supplier Name": "Supplier Name", "Invoice Ref (optional)": "Invoice Ref (optional)", "Unit cost ₹": "Unit cost ₹", "Supplier name (e.g. Amul Dairy)": "Supplier name (e.g. Amul Dairy)", "Declared Physical Cash (₹)": "Declared Physical Cash (₹)", "Explanation (required if discrepancy)": "Explanation (required if discrepancy)", "Amount to Hand Over (₹)": "Amount to Hand Over (₹)", "Reference / Note (optional)": "Reference / Note (optional)", "Amount ₹": "Amount ₹", "OTP Verify": "OTP Verify", "Customer QR": "Customer QR", "Vendor PIN": "Vendor PIN", "No Verify": "No Verify", "Enter OTP": "Enter OTP", "Customer Name": "Customer Name", Phone: "Phone", "Credit Limit ₹": "Credit Limit ₹", "Employees & Udhari Permissions": "Employees & Udhari Permissions", "New employees start with Udhari permissions OFF. Configure per-employee credit caps below.": "New employees start with Udhari permissions OFF. Configure per-employee credit caps below.", "Credit Cap: N/A": "Credit Cap: N/A", "Credit Cap: ₹50": "Credit Cap: ₹50", "Credit Cap: ₹100": "Credit Cap: ₹100", "Credit Cap: ₹200": "Credit Cap: ₹200", "Credit Cap: ₹500": "Credit Cap: ₹500", "Credit Cap: ₹1,000": "Credit Cap: ₹1,000", "Udhari Approval Mode": "Udhari Approval Mode", "Leave blank to keep existing": "Leave blank to keep existing", "Start:": "Start:", "End:": "End:", "Manual Close": "Manual Close", "End Active Shift": "End Active Shift", "Products & Recipes": "Products & Recipes", "Inward & Stock Receipts": "Inward & Stock Receipts", "Inventory Ledger & Reconciliation": "Inventory Ledger & Reconciliation", "Udhari / Khata & Repayments": "Udhari / Khata & Repayments", "Customer credit ledgers, repayments with customer verification, approvals, and disputes.": "Customer credit ledgers, repayments with customer verification, approvals, and disputes.", "Cash Custody & Settlement": "Cash Custody & Settlement", "Attendance & Shifts": "Attendance & Shifts", "Employees & Udhari Permissions": "Employees & Udhari Permissions", "Shop Settings": "Shop Settings", "Shop Operational Dashboard": "Shop Operational Dashboard", "Sales & Reversals": "Sales & Reversals", "Quick Sales Terminal": "Quick Sales Terminal", "No sellable products configured yet. Add products in Products & Recipes.": "No sellable products configured yet. Add products in Products & Recipes.", "No sales recorded yet.": "No sales recorded yet.", "No sales recorded today.": "No sales recorded today.", "Low Stock Alerts": "Low Stock Alerts", "Employee-wise Sales Today": "Employee-wise Sales Today", "Active Shifts & Stock": "Active Shifts & Stock", "Today's Sales": "Today's Sales", "Udhari Outstanding": "Udhari Outstanding", "Cash Custody Held": "Cash Custody Held", "Sales & Reversals": "Sales & Reversals", "Every sale has an immutable transaction record. Corrections use audited reversals.": "Every sale has an immutable transaction record. Corrections use audited reversals.", "No notifications yet.": "No notifications yet.", "Mark all read": "Mark all read", "Started at": "Started at", "Shift Active": "Shift Active", "Shift Not Started": "Shift Not Started", "Tap Start Shift to track your attendance": "Tap Start Shift to track your attendance", "End Shift": "End Shift", "Start Shift": "Start Shift", "Complete Sale": "Complete Sale", "Clear": "Clear", "Order Cart": "Order Cart", "Total": "Total", "Cash ₹": "Cash ₹", "UPI ₹": "UPI ₹", "Udhari ₹": "Udhari ₹", "Select Customer": "Select Customer", "-- Choose customer --": "-- Choose customer --", "Recording...": "Recording...", "Add to multi-item cart": "Add to multi-item cart", "Reverse": "Reverse", "Confirm Reversal": "Confirm Reversal", "Reason for reversal...": "Reason for reversal...", "Loading shop dashboard...": "Loading shop dashboard...", "This screen is not available right now. You can continue safely.": "This screen is not available right now. You can continue safely.", "Follow the highlighted feature": "Follow the highlighted feature", "Step {{current}} of {{total}}": "Step {{current}} of {{total}}", "Skip Tour": "Skip Tour", Finish: "Finish", "OPEN": "OPEN", "CLOSED": "CLOSED", "CORRECTED": "CORRECTED", "PENDING_APPROVAL": "PENDING APPROVAL", "PENDING_CONFIRMATION": "PENDING CONFIRMATION", "SALE": "SALE", "PURCHASE_RECEIPT": "PURCHASE RECEIPT", "RECONCILIATION": "RECONCILIATION", "CONSUMPTION": "CONSUMPTION", "REVERSAL": "REVERSAL"
};

const auditExtrasHi: MessageMap = {
  "Tap Start Shift to track your attendance": "उपस्थिति दर्ज करने के लिए शिफ्ट शुरू करें दबाएँ",
  "Initial opening stock": "प्रारंभिक स्टॉक",
  "Recipe consumption for sale": "बिक्री के लिए रेसिपी खपत",
  "Direct stock sale": "सीधी स्टॉक बिक्री",
  "Confirmed stock receipt": "पुष्ट स्टॉक प्राप्ति",
  "Stock receipt": "स्टॉक प्राप्ति",
  "Sale reversal": "बिक्री रिवर्सल",
  pcs: "पीस", ml: "मिलीलीटर", l: "लीटर", g: "ग्राम", kg: "किलोग्राम",
  "Products & Recipes": "उत्पाद और रेसिपी", "Supplier Name": "सप्लायर का नाम", "Invoice Ref (optional)": "इनवॉइस संदर्भ (वैकल्पिक)", "Unit cost ₹": "इकाई लागत ₹", "Supplier name (e.g. Amul Dairy)": "सप्लायर का नाम (जैसे अमूल डेयरी)", "Declared Physical Cash (₹)": "घोषित भौतिक नकदी (₹)", "Explanation (required if discrepancy)": "स्पष्टीकरण (अंतर होने पर आवश्यक)", "Amount to Hand Over (₹)": "सौंपने की राशि (₹)", "Reference / Note (optional)": "संदर्भ / नोट (वैकल्पिक)", "Amount ₹": "राशि ₹", "OTP Verify": "OTP सत्यापित करें", "Customer QR": "ग्राहक QR", "Vendor PIN": "विक्रेता PIN", "No Verify": "सत्यापन नहीं", "Enter OTP": "OTP दर्ज करें", "Customer Name": "ग्राहक का नाम", Phone: "फ़ोन", "Credit Limit ₹": "क्रेडिट सीमा ₹", "New employees start with Udhari permissions OFF. Configure per-employee credit caps below.": "नए कर्मचारियों की उधारी अनुमतियाँ बंद रहती हैं। नीचे प्रति-कर्मचारी क्रेडिट सीमा तय करें।", "Credit Cap: N/A": "क्रेडिट सीमा: लागू नहीं", "Credit Cap: ₹50": "क्रेडिट सीमा: ₹50", "Credit Cap: ₹100": "क्रेडिट सीमा: ₹100", "Credit Cap: ₹200": "क्रेडिट सीमा: ₹200", "Credit Cap: ₹500": "क्रेडिट सीमा: ₹500", "Credit Cap: ₹1,000": "क्रेडिट सीमा: ₹1,000", "Udhari Approval Mode": "उधारी अनुमोदन मोड", "Leave blank to keep existing": "मौजूदा रखने के लिए खाली छोड़ें", "Start:": "शुरू:", "End:": "समाप्त:", "Manual Close": "मैनुअल बंद करें", "Complete Sale": "बिक्री पूरी करें", "Started at": "शुरू हुआ", "OPEN": "खुली", "CLOSED": "बंद", "CORRECTED": "सुधारी गई", "PENDING_APPROVAL": "अनुमोदन लंबित", "PENDING_CONFIRMATION": "पुष्टि लंबित", "SALE": "बिक्री", "PURCHASE_RECEIPT": "खरीद रसीद", "RECONCILIATION": "मिलान", "CONSUMPTION": "खपत", "REVERSAL": "रिवर्सल"
};

const auditExtrasMr: MessageMap = {
  ...auditExtrasHi,
  "Tap Start Shift to track your attendance": "उपस्थिती नोंदवण्यासाठी शिफ्ट सुरू करा दाबा", "Initial opening stock": "प्रारंभिक साठा", "Recipe consumption for sale": "विक्रीसाठी पाककृतीचा वापर", "Direct stock sale": "थेट साठा विक्री", "Confirmed stock receipt": "पुष्टी केलेली साठा प्राप्ती", "Stock receipt": "साठा प्राप्ती", "Sale reversal": "विक्री रिव्हर्सल", pcs: "नग", ml: "मिलीलीटर", l: "लिटर", g: "ग्रॅम", kg: "किलोग्रॅम",
  "Expected:": "अपेक्षित",
  "Purchase Price (₹):": "खरेदी किंमत (₹):", "Recipe v{{version}}:": "पाककृती आवृत्ती {{version}}:", Expected: "अपेक्षित", "Physical cash held by employees is tracked separately from revenue. Handovers require receiver confirmation.": "कर्मचाऱ्यांकडील रोख महसुलापासून वेगळी नोंदवली जाते. हस्तांतरणासाठी प्राप्तकर्त्याची पुष्टी आवश्यक आहे.", "Diff:": "फरक:", Declared: "जाहीर", PENDING_CONFIRMATION: "पुष्टी प्रलंबित", "Customer credit ledgers, repayments with customer verification, approvals, and disputes.": "ग्राहक क्रेडिट खाती, ग्राहक पडताळणीसह परतफेडी, मंजुरी आणि विवाद.", "Due:": "बाकी:", "Customer OTP (send to customer):": "ग्राहक OTP (ग्राहकाला पाठवा):", "Customer scans QR to confirm payment.": "पेमेंटची पुष्टी करण्यासाठी ग्राहक QR स्कॅन करतो.", "Add Customer": "ग्राहक जोडा", "Sale reversed and inventory/credit/cash adjusted.": "विक्री रिव्हर्स केली आणि इन्व्हेंटरी/क्रेडिट/रोख समायोजित केले.", "Repayment recorded ({{receipt}}).": "परतफेड नोंदवली ({{receipt}}).", "Walk-in Supplier": "वॉक-इन पुरवठादार", "Verified and reconciled": "पडताळले आणि जुळवले", "No payment found": "पेमेंट सापडले नाही", "Auto-approve within limits": "मर्यादेत स्वयंचलित मंजुरी", "Require approval above threshold": "मर्यादेपेक्षा जास्त मंजुरी आवश्यक", "Require approval for every credit sale": "प्रत्येक क्रेडिट विक्रीसाठी मंजुरी आवश्यक", "Require active shift before employees can record sales": "कर्मचाऱ्यांनी विक्री नोंदवण्यापूर्वी सक्रिय शिफ्ट आवश्यक", "Allow offline Udhari (restricted by default)": "ऑफलाइन उधारीला परवानगी द्या (डीफॉल्टने मर्यादित)", "Vendor Verification PIN (4–8 digits, optional)": "विक्रेता पडताळणी PIN (४–८ अंक, पर्यायी)", "Credit Cap: Custom (₹250)": "क्रेडिट मर्यादा: कस्टम (₹२५०)",
  "Products & Recipes": "उत्पादने आणि पाककृती", "Supplier Name": "पुरवठादाराचे नाव", "Invoice Ref (optional)": "इनव्हॉइस संदर्भ (पर्यायी)", "Unit cost ₹": "एकक किंमत ₹", "Supplier name (e.g. Amul Dairy)": "पुरवठादाराचे नाव (उदा. अमूल डेअरी)", "Declared Physical Cash (₹)": "घोषित प्रत्यक्ष रोख (₹)", "Explanation (required if discrepancy)": "स्पष्टीकरण (फरक असल्यास आवश्यक)", "Amount to Hand Over (₹)": "सोपवायची रक्कम (₹)", "Reference / Note (optional)": "संदर्भ / नोंद (पर्यायी)", "Amount ₹": "रक्कम ₹", "OTP Verify": "OTP सत्यापित करा", "Customer QR": "ग्राहक QR", "Vendor PIN": "विक्रेता PIN", "No Verify": "सत्यापन नाही", "Enter OTP": "OTP प्रविष्ट करा", "Customer Name": "ग्राहकाचे नाव", Phone: "फोन", "Credit Limit ₹": "क्रेडिट मर्यादा ₹", "New employees start with Udhari permissions OFF. Configure per-employee credit caps below.": "नवीन कर्मचाऱ्यांच्या उधारी परवानग्या बंद असतात. खाली प्रत्येक कर्मचाऱ्याची क्रेडिट मर्यादा ठरवा.", "Credit Cap: N/A": "क्रेडिट मर्यादा: लागू नाही", "Credit Cap: ₹50": "क्रेडिट मर्यादा: ₹50", "Credit Cap: ₹100": "क्रेडिट मर्यादा: ₹100", "Credit Cap: ₹200": "क्रेडिट मर्यादा: ₹200", "Credit Cap: ₹500": "क्रेडिट मर्यादा: ₹500", "Credit Cap: ₹1,000": "क्रेडिट मर्यादा: ₹1,000", "Udhari Approval Mode": "उधारी मंजुरी मोड", "Leave blank to keep existing": "विद्यमान ठेवण्यासाठी रिकामे सोडा", "Start:": "सुरुवात:", "End:": "समाप्ती:", "Manual Close": "मॅन्युअल बंद करा", "Complete Sale": "विक्री पूर्ण करा", "Started at": "सुरू झाले", "OPEN": "उघडी", "CLOSED": "बंद", "CORRECTED": "दुरुस्त", "PENDING_APPROVAL": "मंजुरी प्रलंबित", "PENDING_CONFIRMATION": "पुष्टी प्रलंबित", "SALE": "विक्री", "PURCHASE_RECEIPT": "खरेदी पावती", "RECONCILIATION": "जुळवणी", "CONSUMPTION": "वापर", "REVERSAL": "रिव्हर्सल"
};

const auditExtrasGu: MessageMap = {
  ...auditExtrasHi,
  "Tap Start Shift to track your attendance": "હાજરી નોંધવા માટે શિફ્ટ શરૂ કરો દબાવો", "Initial opening stock": "પ્રારંભિક સ્ટોક", "Recipe consumption for sale": "વેચાણ માટે રેસિપી વપરાશ", "Direct stock sale": "સીધું સ્ટોક વેચાણ", "Confirmed stock receipt": "પુષ્ટિ કરેલી સ્ટોક રસીદ", "Stock receipt": "સ્ટોક રસીદ", "Sale reversal": "વેચાણ રિવર્સલ", pcs: "નંગ", ml: "મિલીલીટર", l: "લિટર", g: "ગ્રામ", kg: "કિલોગ્રામ",
  "Expected:": "અપેક્ષિત",
  "Purchase Price (₹):": "ખરીદી કિંમત (₹):", "Recipe v{{version}}:": "રેસિપી આવૃત્તિ {{version}}:", Expected: "અપેક્ષિત", "Physical cash held by employees is tracked separately from revenue. Handovers require receiver confirmation.": "કર્મચારીઓ પાસેની રોકડ આવકથી અલગ ટ્રૅક થાય છે. હસ્તાંતરણ માટે પ્રાપ્તકર્તાની પુષ્ટિ જરૂરી છે.", "Diff:": "તફાવત:", Declared: "જાહેર કરેલ", PENDING_CONFIRMATION: "પુષ્ટિ બાકી", "Customer credit ledgers, repayments with customer verification, approvals, and disputes.": "ગ્રાહક ક્રેડિટ ખાતાં, ગ્રાહક ચકાસણી સાથેની ચુકવણીઓ, મંજૂરીઓ અને વિવાદો.", "Due:": "બાકી:", "Customer OTP (send to customer):": "ગ્રાહક OTP (ગ્રાહકને મોકલો):", "Customer scans QR to confirm payment.": "ચુકવણીની પુષ્ટિ કરવા ગ્રાહક QR સ્કૅન કરે છે.", "Add Customer": "ગ્રાહક ઉમેરો", "Sale reversed and inventory/credit/cash adjusted.": "વેચાણ રિવર્સ થયું અને ઇન્વેન્ટરી/ક્રેડિટ/રોકડ સમાયોજિત થઈ.", "Repayment recorded ({{receipt}}).": "ચુકવણી નોંધાઈ ({{receipt}}).", "Walk-in Supplier": "વૉક-ઇન સપ્લાયર", "Verified and reconciled": "ચકાસાયેલ અને સમાધાન કરેલ", "No payment found": "ચુકવણી મળી નથી", "Auto-approve within limits": "મર્યાદામાં આપમેળે મંજૂરી", "Require approval above threshold": "મર્યાદા ઉપર મંજૂરી જરૂરી", "Require approval for every credit sale": "દરેક ક્રેડિટ વેચાણ માટે મંજૂરી જરૂરી", "Require active shift before employees can record sales": "કર્મચારીઓ વેચાણ નોંધે તે પહેલાં સક્રિય શિફ્ટ જરૂરી", "Allow offline Udhari (restricted by default)": "ઑફલાઇન ઉધારીને મંજૂરી આપો (ડિફૉલ્ટ રૂપે મર્યાદિત)", "Vendor Verification PIN (4–8 digits, optional)": "વિક્રેતા ચકાસણી PIN (૪–૮ અંક, વૈકલ્પિક)", "Credit Cap: Custom (₹250)": "ક્રેડિટ મર્યાદા: કસ્ટમ (₹૨૫૦)",
  "Products & Recipes": "ઉત્પાદનો અને રેસિપી", "Supplier Name": "સપ્લાયરનું નામ", "Invoice Ref (optional)": "ઇન્વોઇસ સંદર્ભ (વૈકલ્પિક)", "Unit cost ₹": "એકમ કિંમત ₹", "Supplier name (e.g. Amul Dairy)": "સપ્લાયરનું નામ (દા.ત. અમૂલ ડેરી)", "Declared Physical Cash (₹)": "જાહેર કરેલી ભૌતિક રોકડ (₹)", "Explanation (required if discrepancy)": "સમજૂતી (તફાવત હોય તો જરૂરી)", "Amount to Hand Over (₹)": "સોંપવાની રકમ (₹)", "Reference / Note (optional)": "સંદર્ભ / નોંધ (વૈકલ્પિક)", "Amount ₹": "રકમ ₹", "OTP Verify": "OTP ચકાસો", "Customer QR": "ગ્રાહક QR", "Vendor PIN": "વિક્રેતા PIN", "No Verify": "ચકાસણી નહીં", "Enter OTP": "OTP દાખલ કરો", "Customer Name": "ગ્રાહકનું નામ", Phone: "ફોન", "Credit Limit ₹": "ક્રેડિટ મર્યાદા ₹", "New employees start with Udhari permissions OFF. Configure per-employee credit caps below.": "નવા કર્મચારીઓની ઉધારી પરવાનગી બંધ હોય છે. નીચે દરેક કર્મચારીની ક્રેડિટ મર્યાદા ગોઠવો.", "Credit Cap: N/A": "ક્રેડિટ મર્યાદા: લાગુ નથી", "Credit Cap: ₹50": "ક્રેડિટ મર્યાદા: ₹50", "Credit Cap: ₹100": "ક્રેડિટ મર્યાદા: ₹100", "Credit Cap: ₹200": "ક્રેડિટ મર્યાદા: ₹200", "Credit Cap: ₹500": "ક્રેડિટ મર્યાદા: ₹500", "Credit Cap: ₹1,000": "ક્રેડિટ મર્યાદા: ₹1,000", "Udhari Approval Mode": "ઉધારી મંજૂરી મોડ", "Leave blank to keep existing": "હાલનું રાખવા ખાલી છોડો", "Start:": "શરૂ:", "End:": "સમાપ્ત:", "Manual Close": "મેન્યુઅલ બંધ કરો", "Complete Sale": "વેચાણ પૂર્ણ કરો", "Started at": "શરૂ થયું", "OPEN": "ખુલ્લી", "CLOSED": "બંધ", "CORRECTED": "સુધારેલ", "PENDING_APPROVAL": "મંજૂરી બાકી", "PENDING_CONFIRMATION": "પુષ્ટિ બાકી", "SALE": "વેચાણ", "PURCHASE_RECEIPT": "ખરીદી રસીદ", "RECONCILIATION": "સમાધાન", "CONSUMPTION": "વપરાશ", "REVERSAL": "રિવર્સલ"
};

// @ts-ignore -- duplicate literal keys are resolved by the final overlay value.
const auditFinalEn: MessageMap = {
  "Live sales, Udhari receivables, cash custody, inventory, and active shifts.": "Live sales, Udhari receivables, cash custody, inventory, and active shifts.", tx: "tx", customers: "customers", "Repaid today": "Repaid today", "pending handovers": "pending handovers", discrepancies: "discrepancies", shifts: "shifts", "low stock items": "low stock items", "Udhari approval(s)": "Udhari approval(s)", "customer dispute(s)": "customer dispute(s)", "low stock item(s)": "low stock item(s)", "Offline Udhari is restricted. Please connect to internet for credit sales.": "Offline Udhari is restricted. Please connect to internet for credit sales.", "Saved offline ({{amount}}). Will sync when online.": "Saved offline ({{amount}}). Will sync when online.", "Network unreachable — saved offline ({{amount}}).": "Network unreachable — saved offline ({{amount}}).", "+1 Cash": "+1 Cash", per: "per", "Bal:": "Bal:", "Tap +1 Cash for instant single-item sales, or tap + to build a multi-item / UPI / Udhari / Split order.": "Tap +1 Cash for instant single-item sales, or tap + to build a multi-item / UPI / Udhari / Split order.", CASH: "CASH", UPI: "UPI", UDHARI: "UDHARI", SPLIT: "SPLIT", OTHER: "OTHER", "Failed to record sale": "Failed to record sale", "Started at": "Started at", "Complete Sale": "Complete Sale", "Cash": "Cash", "No product selected": "No product selected", "Product not found": "Product not found", "Sale not found": "Sale not found", "Sale must contain at least one item": "Sale must contain at least one item", "Sale must include at least one payment method": "Sale must include at least one payment method", "Please start your shift before recording sales.": "Please start your shift before recording sales.", "Customer selection is required for Udhari sales": "Customer selection is required for Udhari sales", "Offline Udhari is disabled by vendor policy": "Offline Udhari is disabled by vendor policy", "You do not have permission to record Udhari sales": "You do not have permission to record Udhari sales", "Customer account is not active for credit": "Customer account is not active for credit", "Only completed, non-reversed sales can be reversed": "Only completed, non-reversed sales can be reversed", "Sale not found": "Sale not found", "icon.Coffee": "Coffee", "icon.CupSoda": "Cup Soda", "icon.Cigarette": "Cigarette", "icon.Cookie": "Cookie", "icon.Croissant": "Croissant", "icon.Milk": "Milk", "icon.Droplets": "Droplets", "icon.Flame": "Flame", "icon.Package": "Package", "icon.ShoppingBag": "Shopping Bag", "icon.Utensils": "Utensils", "icon.Candy": "Candy", "icon.IceCream": "Ice Cream", "icon.Sandwich": "Sandwich", "icon.Soup": "Soup", "icon.Wine": "Wine", "icon.Apple": "Apple", "icon.Sparkles": "Sparkles", "icon.Tag": "Tag", "icon.Box": "Box"
};

const auditFinalHi: MessageMap = {
  "Live sales, Udhari receivables, cash custody, inventory, and active shifts.": "लाइव बिक्री, उधारी प्राप्तियाँ, नकद अभिरक्षा, इन्वेंटरी और सक्रिय शिफ्ट।", tx: "लेन-देन", customers: "ग्राहक", "Repaid today": "आज चुकाया गया", "pending handovers": "लंबित हस्तांतरण", discrepancies: "अंतर", shifts: "शिफ्ट", "low stock items": "कम स्टॉक आइटम", "Udhari approval(s)": "उधारी अनुमोदन", "customer dispute(s)": "ग्राहक विवाद", "low stock item(s)": "कम स्टॉक आइटम", "Offline Udhari is restricted. Please connect to internet for credit sales.": "ऑफलाइन उधारी सीमित है। क्रेडिट बिक्री के लिए इंटरनेट से कनेक्ट करें।", "Saved offline ({{amount}}). Will sync when online.": "ऑफलाइन सहेजा गया ({{amount}})। ऑनलाइन होने पर सिंक होगा।", "Network unreachable — saved offline ({{amount}}).": "नेटवर्क उपलब्ध नहीं — ऑफलाइन सहेजा गया ({{amount}})।", "+1 Cash": "+1 नकद", per: "प्रति", "Bal:": "शेष:", "Tap +1 Cash for instant single-item sales, or tap + to build a multi-item / UPI / Udhari / Split order.": "एक आइटम की तुरंत बिक्री के लिए +1 नकद दबाएँ, या बहु-आइटम / UPI / उधारी / विभाजित ऑर्डर बनाने के लिए + दबाएँ।", CASH: "नकद", UPI: "UPI", UDHARI: "उधारी", SPLIT: "विभाजित", OTHER: "अन्य", "Failed to record sale": "बिक्री दर्ज नहीं हो सकी", "Started at": "शुरू हुआ", "Complete Sale": "बिक्री पूरी करें", "Cash": "नकद", "Sale must contain at least one item": "बिक्री में कम से कम एक आइटम होना चाहिए", "Sale must include at least one payment method": "बिक्री में कम से कम एक भुगतान विधि होनी चाहिए", "Please start your shift before recording sales.": "बिक्री दर्ज करने से पहले अपनी शिफ्ट शुरू करें।", "Customer selection is required for Udhari sales": "उधारी बिक्री के लिए ग्राहक चुनना आवश्यक है", "Offline Udhari is disabled by vendor policy": "विक्रेता नीति के अनुसार ऑफलाइन उधारी बंद है", "You do not have permission to record Udhari sales": "आपको उधारी बिक्री दर्ज करने की अनुमति नहीं है", "Customer account is not active for credit": "ग्राहक खाता क्रेडिट के लिए सक्रिय नहीं है", "Only completed, non-reversed sales can be reversed": "केवल पूर्ण और गैर-रिवर्स की गई बिक्री को रिवर्स किया जा सकता है"
};

const auditFinalMr: MessageMap = {
  ...auditFinalHi,
  "Live sales, Udhari receivables, cash custody, inventory, and active shifts.": "थेट विक्री, उधारी येणी, रोख ताबा, इन्व्हेंटरी आणि सक्रिय शिफ्ट.", tx: "व्यवहार", customers: "ग्राहक", "Repaid today": "आज परतफेड", "pending handovers": "प्रलंबित हस्तांतरण", discrepancies: "फरक", shifts: "शिफ्ट", "low stock items": "कमी स्टॉक वस्तू", "Udhari approval(s)": "उधारी मंजुरी", "customer dispute(s)": "ग्राहक विवाद", "low stock item(s)": "कमी स्टॉक वस्तू", "Offline Udhari is restricted. Please connect to internet for credit sales.": "ऑफलाइन उधारी मर्यादित आहे. क्रेडिट विक्रीसाठी इंटरनेटशी कनेक्ट करा.", "Saved offline ({{amount}}). Will sync when online.": "ऑफलाइन जतन केले ({{amount}}). ऑनलाइन झाल्यावर सिंक होईल.", "Network unreachable — saved offline ({{amount}}).": "नेटवर्क उपलब्ध नाही — ऑफलाइन जतन केले ({{amount}}).", "+1 Cash": "+1 रोख", per: "प्रति", "Bal:": "शिल्लक:", "Tap +1 Cash for instant single-item sales, or tap + to build a multi-item / UPI / Udhari / Split order.": "एका वस्तूच्या त्वरित विक्रीसाठी +1 रोख दाबा, किंवा बहु-वस्तू / UPI / उधारी / विभाजित ऑर्डर तयार करण्यासाठी + दाबा.", CASH: "रोख", UPI: "UPI", UDHARI: "उधारी", SPLIT: "विभाजित", OTHER: "इतर", "Failed to record sale": "विक्री नोंदवता आली नाही", "Started at": "सुरू झाले", "Complete Sale": "विक्री पूर्ण करा", Cash: "रोख", "Sale must contain at least one item": "विक्रीमध्ये किमान एक वस्तू असावी", "Sale must include at least one payment method": "विक्रीमध्ये किमान एक पेमेंट पद्धत असावी", "Please start your shift before recording sales.": "विक्री नोंदवण्यापूर्वी तुमची शिफ्ट सुरू करा.", "Customer selection is required for Udhari sales": "उधारी विक्रीसाठी ग्राहक निवडणे आवश्यक आहे", "Offline Udhari is disabled by vendor policy": "विक्रेता धोरणानुसार ऑफलाइन उधारी बंद आहे", "You do not have permission to record Udhari sales": "तुम्हाला उधारी विक्री नोंदवण्याची परवानगी नाही", "Customer account is not active for credit": "ग्राहक खाते क्रेडिटसाठी सक्रिय नाही", "Only completed, non-reversed sales can be reversed": "फक्त पूर्ण आणि रिव्हर्स न केलेली विक्री रिव्हर्स करता येते"
};

const auditFinalGu: MessageMap = {
  ...auditFinalHi,
  "Live sales, Udhari receivables, cash custody, inventory, and active shifts.": "લાઇવ વેચાણ, ઉધારી વસૂલાત, રોકડ કસ્ટડી, ઇન્વેન્ટરી અને સક્રિય શિફ્ટ.", tx: "વ્યવહાર", customers: "ગ્રાહકો", "Repaid today": "આજે ચૂકવેલ", "pending handovers": "બાકી હસ્તાંતરણ", discrepancies: "તફાવતો", shifts: "શિફ્ટ", "low stock items": "ઓછા સ્ટોકની વસ્તુઓ", "Udhari approval(s)": "ઉધારી મંજૂરીઓ", "customer dispute(s)": "ગ્રાહક વિવાદો", "low stock item(s)": "ઓછા સ્ટોકની વસ્તુઓ", "Offline Udhari is restricted. Please connect to internet for credit sales.": "ઑફલાઇન ઉધારી મર્યાદિત છે. ક્રેડિટ વેચાણ માટે ઇન્ટરનેટથી કનેક્ટ કરો.", "Saved offline ({{amount}}). Will sync when online.": "ઑફલાઇન સાચવાયું ({{amount}}). ઑનલાઇન થયા પછી સિંક થશે.", "Network unreachable — saved offline ({{amount}}).": "નેટવર્ક ઉપલબ્ધ નથી — ઑફલાઇન સાચવાયું ({{amount}}).", "+1 Cash": "+1 રોકડ", per: "પ્રતિ", "Bal:": "બેલેન્સ:", "Tap +1 Cash for instant single-item sales, or tap + to build a multi-item / UPI / Udhari / Split order.": "એક વસ્તુના તાત્કાલિક વેચાણ માટે +1 રોકડ દબાવો, અથવા બહુ-વસ્તુ / UPI / ઉધારી / વિભાજિત ઓર્ડર માટે + દબાવો.", CASH: "રોકડ", UPI: "UPI", UDHARI: "ઉધારી", SPLIT: "વિભાજિત", OTHER: "અન્ય", "Failed to record sale": "વેચાણ નોંધાઈ શક્યું નહીં", "Started at": "શરૂ થયું", "Complete Sale": "વેચાણ પૂર્ણ કરો", Cash: "રોકડ", "Sale must contain at least one item": "વેચાણમાં ઓછામાં ઓછી એક વસ્તુ હોવી જોઈએ", "Sale must include at least one payment method": "વેચાણમાં ઓછામાં ઓછી એક ચુકવણી પદ્ધતિ હોવી જોઈએ", "Please start your shift before recording sales.": "વેચાણ નોંધતા પહેલાં તમારી શિફ્ટ શરૂ કરો.", "Customer selection is required for Udhari sales": "ઉધારી વેચાણ માટે ગ્રાહક પસંદ કરવો જરૂરી છે", "Offline Udhari is disabled by vendor policy": "વિક્રેતા નીતિ મુજબ ઑફલાઇન ઉધારી બંધ છે", "You do not have permission to record Udhari sales": "તમને ઉધારી વેચાણ નોંધવાની પરવાનગી નથી", "Customer account is not active for credit": "ગ્રાહક ખાતું ક્રેડિટ માટે સક્રિય નથી", "Only completed, non-reversed sales can be reversed": "ફક્ત પૂર્ણ અને રિવર્સ ન થયેલું વેચાણ રિવર્સ કરી શકાય છે"
};

const tourHi: MessageMap = {
  "This is your daily control room. Review sales totals, active shifts, cash exceptions, Udhari approvals, disputes, and low-stock alerts before you decide what needs attention.": "यह आपका दैनिक नियंत्रण कक्ष है। ज़रूरी कार्रवाई तय करने से पहले बिक्री कुल, सक्रिय शिफ्ट, नकद अपवाद, उधारी अनुमोदन, विवाद और कम स्टॉक चेतावनियाँ देखें।",
  "Sales & Reversals shows every transaction, its payment methods, employee, customer, and status. Completed sales are corrected through an audited reversal with a reason.": "बिक्री और रिवर्सल हर लेन-देन, भुगतान विधि, कर्मचारी, ग्राहक और स्थिति दिखाता है। पूर्ण बिक्री को कारण के साथ ऑडिट किए गए रिवर्सल से सुधारा जाता है।",
  "Create sellable products and raw materials here. Configure recipes on sellable products so each sale consumes the right ingredients from stock. Recipe saves create new versions for future sales.": "यहाँ बिक्री योग्य उत्पाद और कच्चा माल बनाएँ। बिक्री योग्य उत्पादों पर रेसिपी सेट करें ताकि हर बिक्री स्टॉक से सही सामग्री घटाए। रेसिपी सहेजने पर भविष्य की बिक्री के लिए नया संस्करण बनता है।",
  "Save supplier deliveries with products, quantities, units, purchase prices, and invoice references. Only confirmed receipts increase available inventory.": "सप्लायर डिलीवरी को उत्पाद, मात्रा, इकाई, खरीद मूल्य और इनवॉइस संदर्भ के साथ सहेजें। केवल पुष्ट रसीदें उपलब्ध इन्वेंटरी बढ़ाती हैं।",
  "Compare expected stock with a physical count, then record the actual quantity and a reason. Low-stock warnings and append-only movements make discrepancies easier to trace.": "अपेक्षित स्टॉक की भौतिक गणना से तुलना करें, फिर वास्तविक मात्रा और कारण दर्ज करें। कम स्टॉक चेतावनियाँ और केवल-जोड़े जाने वाली गतिविधियाँ अंतर को ट्रैक करना आसान बनाती हैं।",
  "Create customers, review balances, approve credit when required, collect repayments with customer verification, and resolve disputes from one workspace.": "ग्राहक बनाएँ, शेष देखें, आवश्यक होने पर क्रेडिट अनुमोदित करें, ग्राहक सत्यापन के साथ भुगतान लें और एक ही कार्यक्षेत्र से विवाद सुलझाएँ।",
  "Cash held by employees is tracked separately from revenue. Compare custody balances, record shift closings, and keep handovers pending until the receiver confirms them.": "कर्मचारियों के पास रखी नकदी को राजस्व से अलग ट्रैक किया जाता है। अभिरक्षा शेष की तुलना करें, शिफ्ट क्लोजिंग दर्ज करें और प्राप्तकर्ता की पुष्टि तक हस्तांतरण लंबित रखें।",
  "Attendance is based on explicit Start Shift and End Shift events. Review open shifts and manually close a forgotten shift with an audited reason when needed.": "उपस्थिति स्पष्ट शिफ्ट शुरू और शिफ्ट समाप्त घटनाओं पर आधारित है। खुली शिफ्ट देखें और ज़रूरत पड़ने पर ऑडिट किए गए कारण के साथ भूली हुई शिफ्ट मैन्युअली बंद करें।",
  "Create employee accounts and decide who can record Udhari, create customers, view balances, collect repayments, edit customer details, or request credit reversals.": "कर्मचारी खाते बनाएँ और तय करें कि कौन उधारी दर्ज, ग्राहक बनाए, शेष देखे, भुगतान ले, ग्राहक विवरण संपादित करे या क्रेडिट रिवर्सल का अनुरोध करे।",
  "Settings controls vendor policies such as active-shift requirements, Udhari approval behavior, and offline options. Your dashboard remains the place to review business performance.": "सेटिंग्स सक्रिय शिफ्ट की आवश्यकता, उधारी अनुमोदन व्यवहार और ऑफलाइन विकल्प जैसी विक्रेता नीतियाँ नियंत्रित करती हैं। व्यावसायिक प्रदर्शन की समीक्षा डैशबोर्ड पर करें।",
  "Tap Start Shift on the Sales Terminal before counter work. Chai CRM records an explicit attendance event and shows when your shift is active.": "काउंटर का काम शुरू करने से पहले बिक्री टर्मिनल पर शिफ्ट शुरू करें। Chai CRM स्पष्ट उपस्थिति घटना रिकॉर्ड करता है और सक्रिय शिफ्ट दिखाता है।",
  "Tap +1 Cash for a one-item sale, or tap + to build a multi-item order. Adjust quantities in the cart before checkout.": "एक आइटम की बिक्री के लिए +1 नकद दबाएँ या बहु-आइटम ऑर्डर के लिए + दबाएँ। भुगतान से पहले कार्ट में मात्रा बदलें।",
  "Use CASH or UPI for the order. For a split order, enter each portion so the payment total matches the cart. Cash and UPI sales can queue offline and sync later.": "ऑर्डर के लिए नकद या UPI उपयोग करें। विभाजित ऑर्डर में हर हिस्सा दर्ज करें ताकि भुगतान कुल कार्ट से मिले। नकद और UPI बिक्री ऑफलाइन कतार में जाकर बाद में सिंक हो सकती हैं।",
  "In Cash & Closing, enter the physical cash you hold and explain any difference from the expected amount. This creates your shift cash closing record.": "नकद और क्लोजिंग में अपने पास की भौतिक नकदी दर्ज करें और अपेक्षित राशि से अंतर समझाएँ। इससे आपकी शिफ्ट नकद क्लोजिंग रिकॉर्ड बनती है।",
  "Enter the amount and an optional reference to initiate a handover. The transfer is complete only after the vendor admin or designated receiver confirms it.": "हस्तांतरण शुरू करने के लिए राशि और वैकल्पिक संदर्भ दर्ज करें। विक्रेता व्यवस्थापक या निर्धारित प्राप्तकर्ता की पुष्टि के बाद ही हस्तांतरण पूरा होता है।",
  "My Shifts lists your start and end events. If you forgot to close a shift, tell the vendor admin so they can review it through the audited correction flow.": "मेरी शिफ्ट आपकी शुरुआत और समाप्ति घटनाएँ दिखाती है। शिफ्ट बंद करना भूलने पर विक्रेता व्यवस्थापक को बताएँ ताकि वे ऑडिट किए गए सुधार प्रवाह से समीक्षा कर सकें।",
  "My Sales shows your transactions, payment methods, customers when applicable, and current status. Historical sales cannot be deleted from the terminal.": "मेरी बिक्री आपके लेन-देन, भुगतान विधियाँ, लागू ग्राहकों और वर्तमान स्थिति दिखाती है। पुरानी बिक्री टर्मिनल से हटाई नहीं जा सकती।"
};

const tourMr: MessageMap = {
  ...tourHi,
  "This is your daily control room. Review sales totals, active shifts, cash exceptions, Udhari approvals, disputes, and low-stock alerts before you decide what needs attention.": "हे तुमचे दैनिक नियंत्रण केंद्र आहे. आवश्यक कृती ठरवण्यापूर्वी विक्रीची एकूण रक्कम, सक्रिय शिफ्ट, रोख अपवाद, उधारी मंजुरी, विवाद आणि कमी स्टॉक सूचना तपासा.",
  "Create sellable products and raw materials here. Configure recipes on sellable products so each sale consumes the right ingredients from stock. Recipe saves create new versions for future sales.": "येथे विक्रीयोग्य उत्पादने आणि कच्चा माल तयार करा. विक्रीयोग्य उत्पादनांवर पाककृती सेट करा, म्हणजे प्रत्येक विक्रीतून योग्य साहित्य स्टॉकमधून कमी होईल.",
  "Save supplier deliveries with products, quantities, units, purchase prices, and invoice references. Only confirmed receipts increase available inventory.": "पुरवठादाराच्या डिलिव्हरी उत्पादने, प्रमाण, एकके, खरेदी किंमती आणि इनव्हॉइस संदर्भासह जतन करा. फक्त पुष्टी केलेल्या पावत्या उपलब्ध इन्व्हेंटरी वाढवतात.",
  "Compare expected stock with a physical count, then record the actual quantity and a reason. Low-stock warnings and append-only movements make discrepancies easier to trace.": "अपेक्षित स्टॉकची प्रत्यक्ष मोजणीशी तुलना करा आणि प्रत्यक्ष प्रमाण व कारण नोंदवा. कमी स्टॉक सूचना आणि फक्त-जोडल्या जाणाऱ्या हालचाली फरक शोधणे सोपे करतात.",
  "Create customers, review balances, approve credit when required, collect repayments with customer verification, and resolve disputes from one workspace.": "ग्राहक तयार करा, शिल्लक तपासा, आवश्यक असल्यास क्रेडिट मंजूर करा, ग्राहक सत्यापनासह परतफेड घ्या आणि एकाच कार्यक्षेत्रातून विवाद सोडवा.",
  "Cash held by employees is tracked separately from revenue. Compare custody balances, record shift closings, and keep handovers pending until the receiver confirms them.": "कर्मचाऱ्यांकडील रोख महसुलापासून वेगळी नोंदवली जाते. ताब्यातील शिल्लक तपासा, शिफ्ट क्लोजिंग नोंदवा आणि प्राप्तकर्त्याच्या पुष्टीपर्यंत हस्तांतरण प्रलंबित ठेवा.",
  "Attendance is based on explicit Start Shift and End Shift events. Review open shifts and manually close a forgotten shift with an audited reason when needed.": "उपस्थिती स्पष्ट शिफ्ट सुरू आणि समाप्त घटनांवर आधारित आहे. खुल्या शिफ्ट तपासा आणि गरज असल्यास ऑडिट केलेल्या कारणासह विसरलेली शिफ्ट मॅन्युअली बंद करा.",
  "Create employee accounts and decide who can record Udhari, create customers, view balances, collect repayments, edit customer details, or request credit reversals.": "कर्मचारी खाती तयार करा आणि कोण उधारी नोंदवू, ग्राहक तयार करू, शिल्लक पाहू, परतफेड घेऊ, ग्राहक तपशील संपादित करू किंवा क्रेडिट रिव्हर्सल मागू शकतो ते ठरवा.",
  "Settings controls vendor policies such as active-shift requirements, Udhari approval behavior, and offline options. Your dashboard remains the place to review business performance.": "सेटिंग्ज सक्रिय शिफ्टची गरज, उधारी मंजुरीचे वर्तन आणि ऑफलाइन पर्याय यांसारखी विक्रेता धोरणे नियंत्रित करतात. व्यवसाय कामगिरी डॅशबोर्डवर तपासा.",
  "Tap Start Shift on the Sales Terminal before counter work. Chai CRM records an explicit attendance event and shows when your shift is active.": "काउंटरचे काम सुरू करण्यापूर्वी विक्री टर्मिनलवर शिफ्ट सुरू करा. Chai CRM स्पष्ट उपस्थिती घटना नोंदवते आणि शिफ्ट सक्रिय झाल्याचे दाखवते.",
  "Tap +1 Cash for a one-item sale, or tap + to build a multi-item order. Adjust quantities in the cart before checkout.": "एका वस्तूच्या विक्रीसाठी +1 रोख दाबा किंवा अनेक वस्तूंच्या ऑर्डरसाठी + दाबा. चेकआउटपूर्वी कार्टमधील प्रमाण बदला.",
  "Use CASH or UPI for the order. For a split order, enter each portion so the payment total matches the cart. Cash and UPI sales can queue offline and sync later.": "ऑर्डरसाठी रोख किंवा UPI वापरा. विभाजित ऑर्डरसाठी प्रत्येक हिस्सा नोंदवा, म्हणजे पेमेंटची बेरीज कार्टशी जुळेल. रोख आणि UPI विक्री ऑफलाइन रांगेत जाऊन नंतर सिंक होऊ शकतात.",
  "In Cash & Closing, enter the physical cash you hold and explain any difference from the expected amount. This creates your shift cash closing record.": "रोख आणि क्लोजिंगमध्ये तुमच्याकडील प्रत्यक्ष रोख नोंदवा आणि अपेक्षित रकमेतला फरक स्पष्ट करा. यामुळे शिफ्ट रोख क्लोजिंग नोंद तयार होते.",
  "Enter the amount and an optional reference to initiate a handover. The transfer is complete only after the vendor admin or designated receiver confirms it.": "हस्तांतरण सुरू करण्यासाठी रक्कम आणि पर्यायी संदर्भ नोंदवा. विक्रेता प्रशासक किंवा नियुक्त प्राप्तकर्ता पुष्टी केल्यानंतरच हस्तांतरण पूर्ण होते.",
  "My Shifts lists your start and end events. If you forgot to close a shift, tell the vendor admin so they can review it through the audited correction flow.": "माझ्या शिफ्ट तुमच्या सुरुवात आणि समाप्ती घटना दाखवतात. शिफ्ट बंद करणे विसरल्यास विक्रेता प्रशासकाला सांगा, ते ऑडिट केलेल्या दुरुस्ती प्रक्रियेतून तपासतील.",
  "My Sales shows your transactions, payment methods, customers when applicable, and current status. Historical sales cannot be deleted from the terminal.": "माझी विक्री तुमचे व्यवहार, पेमेंट पद्धती, लागू ग्राहक आणि सध्याची स्थिती दाखवते. जुनी विक्री टर्मिनलमधून हटवता येत नाही."
};

const tourGu: MessageMap = {
  ...tourHi,
  "This is your daily control room. Review sales totals, active shifts, cash exceptions, Udhari approvals, disputes, and low-stock alerts before you decide what needs attention.": "આ તમારું દૈનિક નિયંત્રણ કેન્દ્ર છે. જરૂરી કાર્યવાહી નક્કી કરતા પહેલાં વેચાણ કુલ, સક્રિય શિફ્ટ, રોકડ અપવાદો, ઉધારી મંજૂરીઓ, વિવાદો અને ઓછા સ્ટોકની ચેતવણીઓ તપાસો.",
  "Create sellable products and raw materials here. Configure recipes on sellable products so each sale consumes the right ingredients from stock. Recipe saves create new versions for future sales.": "અહીં વેચાણયોગ્ય ઉત્પાદનો અને કાચો માલ બનાવો. વેચાણયોગ્ય ઉત્પાદનોમાં રેસિપી ગોઠવો જેથી દરેક વેચાણમાં સ્ટોકમાંથી યોગ્ય સામગ્રી ઘટે.",
  "Save supplier deliveries with products, quantities, units, purchase prices, and invoice references. Only confirmed receipts increase available inventory.": "સપ્લાયર ડિલિવરીને ઉત્પાદનો, જથ્થા, એકમો, ખરીદી કિંમતો અને ઇન્વોઇસ સંદર્ભ સાથે સાચવો. ફક્ત પુષ્ટિ કરેલી રસીદો ઉપલબ્ધ ઇન્વેન્ટરી વધારે છે.",
  "Compare expected stock with a physical count, then record the actual quantity and a reason. Low-stock warnings and append-only movements make discrepancies easier to trace.": "અપેક્ષિત સ્ટોકની ભૌતિક ગણતરી સાથે સરખામણી કરો અને વાસ્તવિક જથ્થો તથા કારણ નોંધો. ઓછા સ્ટોકની ચેતવણીઓ અને ઉમેરાતી હિલચાલ તફાવતો શોધવામાં મદદ કરે છે.",
  "Create customers, review balances, approve credit when required, collect repayments with customer verification, and resolve disputes from one workspace.": "ગ્રાહકો બનાવો, બેલેન્સ જુઓ, જરૂરી હોય ત્યારે ક્રેડિટ મંજૂર કરો, ગ્રાહક ચકાસણી સાથે ચુકવણી મેળવો અને એક જ કાર્યસ્થળમાં વિવાદ ઉકેલો.",
  "Cash held by employees is tracked separately from revenue. Compare custody balances, record shift closings, and keep handovers pending until the receiver confirms them.": "કર્મચારીઓ પાસેની રોકડ આવકથી અલગ ટ્રૅક થાય છે. કસ્ટડી બેલેન્સ સરખાવો, શિફ્ટ ક્લોઝિંગ નોંધો અને પ્રાપ્તકર્તા પુષ્ટિ કરે ત્યાં સુધી હસ્તાંતરણ બાકી રાખો.",
  "Attendance is based on explicit Start Shift and End Shift events. Review open shifts and manually close a forgotten shift with an audited reason when needed.": "હાજરી સ્પષ્ટ શિફ્ટ શરૂ અને શિફ્ટ સમાપ્ત ઘટનાઓ પર આધારિત છે. ખુલ્લી શિફ્ટ જુઓ અને જરૂર પડે ત્યારે ઑડિટ કરેલા કારણ સાથે ભૂલાયેલી શિફ્ટ મેન્યુઅલી બંધ કરો.",
  "Create employee accounts and decide who can record Udhari, create customers, view balances, collect repayments, edit customer details, or request credit reversals.": "કર્મચારી ખાતા બનાવો અને કોણ ઉધારી નોંધે, ગ્રાહકો બનાવે, બેલેન્સ જુએ, ચુકવણી મેળવે, ગ્રાહક વિગતો સંપાદિત કરે અથવા ક્રેડિટ રિવર્સલની વિનંતી કરે તે નક્કી કરો.",
  "Settings controls vendor policies such as active-shift requirements, Udhari approval behavior, and offline options. Your dashboard remains the place to review business performance.": "સેટિંગ્સ સક્રિય શિફ્ટની જરૂરિયાત, ઉધારી મંજૂરી વર્તન અને ઑફલાઇન વિકલ્પો જેવી વિક્રેતા નીતિઓ નિયંત્રિત કરે છે. વ્યવસાય કામગીરી ડેશબોર્ડમાં તપાસો.",
  "Tap Start Shift on the Sales Terminal before counter work. Chai CRM records an explicit attendance event and shows when your shift is active.": "કાઉન્ટરનું કામ શરૂ કરતાં પહેલાં વેચાણ ટર્મિનલ પર શિફ્ટ શરૂ દબાવો. Chai CRM હાજરીની સ્પષ્ટ ઘટના નોંધે છે અને શિફ્ટ સક્રિય છે તે બતાવે છે.",
  "Tap +1 Cash for a one-item sale, or tap + to build a multi-item order. Adjust quantities in the cart before checkout.": "એક વસ્તુના વેચાણ માટે +1 રોકડ દબાવો અથવા બહુ-વસ્તુ ઓર્ડર માટે + દબાવો. ચેકઆઉટ પહેલાં કાર્ટમાં જથ્થો બદલો.",
  "Use CASH or UPI for the order. For a split order, enter each portion so the payment total matches the cart. Cash and UPI sales can queue offline and sync later.": "ઓર્ડર માટે રોકડ અથવા UPI વાપરો. વિભાજિત ઓર્ડરમાં દરેક ભાગ દાખલ કરો જેથી ચુકવણી કુલ કાર્ટ સાથે મળે. રોકડ અને UPI વેચાણ ઑફલાઇન કતારમાં જઈને પછી સિંક થઈ શકે છે.",
  "In Cash & Closing, enter the physical cash you hold and explain any difference from the expected amount. This creates your shift cash closing record.": "રોકડ અને ક્લોઝિંગમાં તમારી પાસેની ભૌતિક રોકડ દાખલ કરો અને અપેક્ષિત રકમથી તફાવત સમજાવો. આ તમારી શિફ્ટ રોકડ ક્લોઝિંગ નોંધ બનાવે છે.",
  "Enter the amount and an optional reference to initiate a handover. The transfer is complete only after the vendor admin or designated receiver confirms it.": "હસ્તાંતરણ શરૂ કરવા રકમ અને વૈકલ્પિક સંદર્ભ દાખલ કરો. વિક્રેતા સંચાલક અથવા નિયુક્ત પ્રાપ્તકર્તા પુષ્ટિ કરે પછી જ હસ્તાંતરણ પૂર્ણ થાય છે.",
  "My Shifts lists your start and end events. If you forgot to close a shift, tell the vendor admin so they can review it through the audited correction flow.": "મારી શિફ્ટ તમારી શરૂઆત અને સમાપ્તિ ઘટનાઓ બતાવે છે. શિફ્ટ બંધ કરવાનું ભૂલ્યા હો તો વિક્રેતા સંચાલકને કહો જેથી તેઓ ઑડિટ કરેલી સુધારા પ્રક્રિયામાં સમીક્ષા કરી શકે.",
  "My Sales shows your transactions, payment methods, customers when applicable, and current status. Historical sales cannot be deleted from the terminal.": "મારું વેચાણ તમારા વ્યવહારો, ચુકવણી પદ્ધતિઓ, લાગુ ગ્રાહકો અને વર્તમાન સ્થિતિ બતાવે છે. જૂનું વેચાણ ટર્મિનલમાંથી કાઢી શકાતું નથી."
};

const iconHi: MessageMap = { "icon.Coffee": "कॉफी", "icon.CupSoda": "सोडा कप", "icon.Cigarette": "सिगरेट", "icon.Cookie": "कुकी", "icon.Croissant": "क्रोइसाँ", "icon.Milk": "दूध", "icon.Droplets": "बूंदें", "icon.Flame": "लौ", "icon.Package": "पैकेज", "icon.ShoppingBag": "शॉपिंग बैग", "icon.Utensils": "बर्तन", "icon.Candy": "कैंडी", "icon.IceCream": "आइसक्रीम", "icon.Sandwich": "सैंडविच", "icon.Soup": "सूप", "icon.Wine": "वाइन", "icon.Apple": "सेब", "icon.Sparkles": "चमक", "icon.Tag": "टैग", "icon.Box": "डिब्बा" };
const iconMr: MessageMap = { "icon.Coffee": "कॉफी", "icon.CupSoda": "सोडा कप", "icon.Cigarette": "सिगारेट", "icon.Cookie": "कुकी", "icon.Croissant": "क्रोइसाँ", "icon.Milk": "दूध", "icon.Droplets": "थेंब", "icon.Flame": "ज्योत", "icon.Package": "पॅकेज", "icon.ShoppingBag": "शॉपिंग बॅग", "icon.Utensils": "भांडी", "icon.Candy": "कँडी", "icon.IceCream": "आईस्क्रीम", "icon.Sandwich": "सँडविच", "icon.Soup": "सूप", "icon.Wine": "वाइन", "icon.Apple": "सफरचंद", "icon.Sparkles": "चमक", "icon.Tag": "टॅग", "icon.Box": "डबा" };
const iconGu: MessageMap = { "icon.Coffee": "કોફી", "icon.CupSoda": "સોડા કપ", "icon.Cigarette": "સિગારેટ", "icon.Cookie": "કૂકી", "icon.Croissant": "ક્રોસાં", "icon.Milk": "દૂધ", "icon.Droplets": "ટીપાં", "icon.Flame": "જ્યોત", "icon.Package": "પેકેજ", "icon.ShoppingBag": "શોપિંગ બેગ", "icon.Utensils": "વાસણો", "icon.Candy": "કેન્ડી", "icon.IceCream": "આઇસક્રીમ", "icon.Sandwich": "સેન્ડવિચ", "icon.Soup": "સૂપ", "icon.Wine": "વાઇન", "icon.Apple": "સફરજન", "icon.Sparkles": "ચમક", "icon.Tag": "ટૅગ", "icon.Box": "બૉક્સ" };

const systemEn: MessageMap = {
  SUPER_ADMIN: "Super Admin", USER: "User", ACTIVE: "Active", SUSPENDED: "Suspended", VENDOR_ADMIN: "Vendor Admin", EMPLOYEE: "Employee", INACTIVE: "Inactive", RAW_MATERIAL: "Raw material", SELLABLE: "Sellable", BOTH: "Both", DRAFT: "Draft", CONFIRMED: "Confirmed", OPENING_STOCK: "Opening stock", STOCK_RECEIPT: "Stock receipt", SALE_CONSUMPTION: "Sale consumption", SPOILAGE: "Spoilage", WASTAGE: "Wastage", PERSONAL_CONSUMPTION: "Personal consumption", STOCK_ADJUSTMENT: "Stock adjustment", REVERSAL: "Reversal", INTERNAL_TRANSFER: "Internal transfer", COMPLETED: "Completed", REJECTED: "Rejected", PENDING_APPROVAL: "Pending approval", CASH: "Cash", UPI: "UPI", UDHARI: "Udhari", OTHER: "Other", AUTO_WITHIN_LIMIT: "Auto-approve within limits", ABOVE_THRESHOLD: "Require approval above threshold", EVERY_CREDIT_SALE: "Require approval for every credit sale", NONE_NA: "Not applicable", CUSTOM: "Custom", BLOCKED: "Blocked", CREDIT_ISSUANCE: "Credit issued", REPAYMENT: "Repayment", CREDIT_REVERSAL: "Credit reversal", REPAYMENT_REVERSAL: "Repayment reversal", WRITE_OFF: "Written off", APPROVED: "Approved", NONE: "No verification", CUSTOMER_QR: "Customer QR", SECURE_LINK: "Secure link", PRINTED_RECEIPT: "Printed receipt", UNVERIFIED_EMPLOYEE_RECORDED: "Recorded by employee", PENDING_CUSTOMER_ACK: "Customer acknowledgement pending", CUSTOMER_ACKNOWLEDGED: "Customer acknowledged", DISPUTED: "Disputed", UNDER_REVIEW: "Under review", RESOLVED_VALID: "Resolved — valid", RESOLVED_REJECTED: "Resolved — rejected", AUTO_CLOSED: "Auto-closed", OPENING_FLOAT: "Opening float", CASH_SALE: "Cash sale", CASH_REPAYMENT: "Cash repayment", OTHER_RECEIPT: "Other receipt", APPROVED_EXPENSE: "Approved expense", AUTHORISED_WITHDRAWAL: "Authorised withdrawal", HANDOVER_OUT: "Handover out", HANDOVER_IN: "Handover in", PENDING_CONFIRMATION: "Pending confirmation", DISPUTED: "Disputed", MATCHED: "Matched", DISCREPANCY_FLAGGED: "Discrepancy flagged", REVIEWED_APPROVED: "Reviewed — approved", REVIEWED_ACTION_TAKEN: "Reviewed — action taken",
};

const systemHi: MessageMap = {
  SUPER_ADMIN: "सुपर एडमिन", USER: "उपयोगकर्ता", ACTIVE: "सक्रिय", SUSPENDED: "निलंबित", VENDOR_ADMIN: "विक्रेता व्यवस्थापक", EMPLOYEE: "कर्मचारी", INACTIVE: "निष्क्रिय", RAW_MATERIAL: "कच्चा माल", SELLABLE: "बिक्री योग्य", BOTH: "दोनों", DRAFT: "ड्राफ्ट", CONFIRMED: "पुष्ट", OPENING_STOCK: "प्रारंभिक स्टॉक", STOCK_RECEIPT: "स्टॉक प्राप्ति", SALE_CONSUMPTION: "बिक्री खपत", SPOILAGE: "खराबी", WASTAGE: "बर्बादी", PERSONAL_CONSUMPTION: "व्यक्तिगत खपत", STOCK_ADJUSTMENT: "स्टॉक समायोजन", REVERSAL: "रिवर्सल", INTERNAL_TRANSFER: "आंतरिक स्थानांतरण", COMPLETED: "पूर्ण", REJECTED: "अस्वीकृत", PENDING_APPROVAL: "अनुमोदन लंबित", CASH: "नकद", UPI: "UPI", UDHARI: "उधारी", OTHER: "अन्य", AUTO_WITHIN_LIMIT: "सीमा के भीतर स्वतः अनुमोदन", ABOVE_THRESHOLD: "सीमा से ऊपर अनुमोदन आवश्यक", EVERY_CREDIT_SALE: "हर क्रेडिट बिक्री के लिए अनुमोदन आवश्यक", NONE_NA: "लागू नहीं", CUSTOM: "कस्टम", BLOCKED: "अवरोधित", CREDIT_ISSUANCE: "क्रेडिट जारी", REPAYMENT: "भुगतान", CREDIT_REVERSAL: "क्रेडिट रिवर्सल", REPAYMENT_REVERSAL: "भुगतान रिवर्सल", WRITE_OFF: "राइट-ऑफ", APPROVED: "अनुमोदित", NONE: "सत्यापन नहीं", CUSTOMER_QR: "ग्राहक QR", SECURE_LINK: "सुरक्षित लिंक", PRINTED_RECEIPT: "प्रिंटेड रसीद", UNVERIFIED_EMPLOYEE_RECORDED: "कर्मचारी द्वारा दर्ज", PENDING_CUSTOMER_ACK: "ग्राहक पुष्टि लंबित", CUSTOMER_ACKNOWLEDGED: "ग्राहक द्वारा पुष्ट", DISPUTED: "विवादित", UNDER_REVIEW: "समीक्षा में", RESOLVED_VALID: "सुलझाया — मान्य", RESOLVED_REJECTED: "सुलझाया — अस्वीकृत", AUTO_CLOSED: "स्वतः बंद", OPENING_FLOAT: "प्रारंभिक नकद", CASH_SALE: "नकद बिक्री", CASH_REPAYMENT: "नकद भुगतान", OTHER_RECEIPT: "अन्य प्राप्ति", APPROVED_EXPENSE: "अनुमोदित खर्च", AUTHORISED_WITHDRAWAL: "अधिकृत निकासी", HANDOVER_OUT: "बाहर हस्तांतरण", HANDOVER_IN: "अंदर हस्तांतरण", PENDING_CONFIRMATION: "पुष्टि लंबित", MATCHED: "मिलान हुआ", DISCREPANCY_FLAGGED: "अंतर चिह्नित", REVIEWED_APPROVED: "समीक्षा — अनुमोदित", REVIEWED_ACTION_TAKEN: "समीक्षा — कार्रवाई की गई",
};

const systemMr: MessageMap = {
  SUPER_ADMIN: "सुपर अॅडमिन", USER: "वापरकर्ता", ACTIVE: "सक्रिय", SUSPENDED: "निलंबित", VENDOR_ADMIN: "विक्रेता प्रशासक", EMPLOYEE: "कर्मचारी", INACTIVE: "निष्क्रिय", RAW_MATERIAL: "कच्चा माल", SELLABLE: "विक्रीयोग्य", BOTH: "दोन्ही", DRAFT: "मसुदा", CONFIRMED: "पुष्टी", OPENING_STOCK: "प्रारंभिक साठा", STOCK_RECEIPT: "साठा प्राप्ती", SALE_CONSUMPTION: "विक्री वापर", SPOILAGE: "नासाडी", WASTAGE: "अपव्यय", PERSONAL_CONSUMPTION: "वैयक्तिक वापर", STOCK_ADJUSTMENT: "साठा समायोजन", REVERSAL: "रिव्हर्सल", INTERNAL_TRANSFER: "अंतर्गत हस्तांतरण", COMPLETED: "पूर्ण", REJECTED: "नाकारले", PENDING_APPROVAL: "मंजुरी प्रलंबित", CASH: "रोख", UPI: "UPI", UDHARI: "उधारी", OTHER: "इतर", AUTO_WITHIN_LIMIT: "मर्यादेत स्वयंचलित मंजुरी", ABOVE_THRESHOLD: "मर्यादेपेक्षा जास्त मंजुरी आवश्यक", EVERY_CREDIT_SALE: "प्रत्येक क्रेडिट विक्रीसाठी मंजुरी आवश्यक", NONE_NA: "लागू नाही", CUSTOM: "कस्टम", BLOCKED: "अवरोधित", CREDIT_ISSUANCE: "क्रेडिट जारी", REPAYMENT: "परतफेड", CREDIT_REVERSAL: "क्रेडिट रिव्हर्सल", REPAYMENT_REVERSAL: "परतफेड रिव्हर्सल", WRITE_OFF: "राइट-ऑफ", APPROVED: "मंजूर", NONE: "सत्यापन नाही", CUSTOMER_QR: "ग्राहक QR", SECURE_LINK: "सुरक्षित लिंक", PRINTED_RECEIPT: "छापील पावती", UNVERIFIED_EMPLOYEE_RECORDED: "कर्मचाऱ्याने नोंदवले", PENDING_CUSTOMER_ACK: "ग्राहक पुष्टी प्रलंबित", CUSTOMER_ACKNOWLEDGED: "ग्राहकाने पुष्टी केली", DISPUTED: "विवादित", UNDER_REVIEW: "पुनरावलोकनात", RESOLVED_VALID: "सोडवले — वैध", RESOLVED_REJECTED: "सोडवले — नाकारले", AUTO_CLOSED: "स्वयंचलित बंद", OPENING_FLOAT: "प्रारंभिक रोख", CASH_SALE: "रोख विक्री", CASH_REPAYMENT: "रोख परतफेड", OTHER_RECEIPT: "इतर प्राप्ती", APPROVED_EXPENSE: "मंजूर खर्च", AUTHORISED_WITHDRAWAL: "अधिकृत पैसे काढणे", HANDOVER_OUT: "बाह्य हस्तांतरण", HANDOVER_IN: "अंतर्गत हस्तांतरण", PENDING_CONFIRMATION: "पुष्टी प्रलंबित", MATCHED: "जुळले", DISCREPANCY_FLAGGED: "फरक नोंदवला", REVIEWED_APPROVED: "पुनरावलोकन — मंजूर", REVIEWED_ACTION_TAKEN: "पुनरावलोकन — कृती केली",
};

const systemGu: MessageMap = {
  SUPER_ADMIN: "સુપર એડમિન", USER: "વપરાશકર્તા", ACTIVE: "સક્રિય", SUSPENDED: "સસ્પેન્ડેડ", VENDOR_ADMIN: "વિક્રેતા એડમિન", EMPLOYEE: "કર્મચારી", INACTIVE: "નિષ્ક્રિય", RAW_MATERIAL: "કાચો માલ", SELLABLE: "વેચાણયોગ્ય", BOTH: "બંને", DRAFT: "ડ્રાફ્ટ", CONFIRMED: "પુષ્ટિ કરેલ", OPENING_STOCK: "પ્રારંભિક સ્ટોક", STOCK_RECEIPT: "સ્ટોક રસીદ", SALE_CONSUMPTION: "વેચાણ વપરાશ", SPOILAGE: "બગાડ", WASTAGE: "બગાડેલો જથ્થો", PERSONAL_CONSUMPTION: "વ્યક્તિગત વપરાશ", STOCK_ADJUSTMENT: "સ્ટોક સમાયોજન", REVERSAL: "રિવર્સલ", INTERNAL_TRANSFER: "આંતરિક હસ્તાંતરણ", COMPLETED: "પૂર્ણ", REJECTED: "નામંજૂર", PENDING_APPROVAL: "મંજૂરી બાકી", CASH: "રોકડ", UPI: "UPI", UDHARI: "ઉધારી", OTHER: "અન્ય", AUTO_WITHIN_LIMIT: "મર્યાદામાં આપમેળે મંજૂરી", ABOVE_THRESHOLD: "મર્યાદા ઉપર મંજૂરી જરૂરી", EVERY_CREDIT_SALE: "દરેક ક્રેડિટ વેચાણ માટે મંજૂરી જરૂરી", NONE_NA: "લાગુ પડતું નથી", CUSTOM: "કસ્ટમ", BLOCKED: "અવરોધિત", CREDIT_ISSUANCE: "ક્રેડિટ જારી", REPAYMENT: "ચુકવણી", CREDIT_REVERSAL: "ક્રેડિટ રિવર્સલ", REPAYMENT_REVERSAL: "ચુકવણી રિવર્સલ", WRITE_OFF: "રાઇટ-ઓફ", APPROVED: "મંજૂર", NONE: "ચકાસણી નહીં", CUSTOMER_QR: "ગ્રાહક QR", SECURE_LINK: "સુરક્ષિત લિંક", PRINTED_RECEIPT: "પ્રિન્ટેડ રસીદ", UNVERIFIED_EMPLOYEE_RECORDED: "કર્મચારી દ્વારા નોંધાયેલ", PENDING_CUSTOMER_ACK: "ગ્રાહક પુષ્ટિ બાકી", CUSTOMER_ACKNOWLEDGED: "ગ્રાહકે પુષ્ટિ કરી", DISPUTED: "વિવાદિત", UNDER_REVIEW: "સમીક્ષા હેઠળ", RESOLVED_VALID: "ઉકેલાયેલ — માન્ય", RESOLVED_REJECTED: "ઉકેલાયેલ — નામંજૂર", AUTO_CLOSED: "આપમેળે બંધ", OPENING_FLOAT: "પ્રારંભિક રોકડ", CASH_SALE: "રોકડ વેચાણ", CASH_REPAYMENT: "રોકડ ચુકવણી", OTHER_RECEIPT: "અન્ય રસીદ", APPROVED_EXPENSE: "મંજૂર ખર્ચ", AUTHORISED_WITHDRAWAL: "અધિકૃત ઉપાડ", HANDOVER_OUT: "બહારનું હસ્તાંતરણ", HANDOVER_IN: "અંદરનું હસ્તાંતરણ", PENDING_CONFIRMATION: "પુષ્ટિ બાકી", MATCHED: "મેળ થયું", DISCREPANCY_FLAGGED: "તફાવત નોંધાયો", REVIEWED_APPROVED: "સમીક્ષા — મંજૂર", REVIEWED_ACTION_TAKEN: "સમીક્ષા — કાર્યવાહી કરાઈ",
};

const systemEnumExtrasEn: MessageMap = {
  REVERSED: "Reversed", FIXED_50: "₹50 limit", FIXED_100: "₹100 limit", FIXED_200: "₹200 limit", FIXED_500: "₹500 limit", FIXED_1000: "₹1,000 limit", ADJUSTMENT: "Adjustment", PENDING: "Pending", OTP: "One-time password", VENDOR_PIN: "Vendor PIN", OPEN: "Open", CLOSED: "Closed", CORRECTED: "Corrected",
};

const systemEnumExtrasHi: MessageMap = {
  REVERSED: "उलट किया गया", FIXED_50: "₹50 की सीमा", FIXED_100: "₹100 की सीमा", FIXED_200: "₹200 की सीमा", FIXED_500: "₹500 की सीमा", FIXED_1000: "₹1,000 की सीमा", ADJUSTMENT: "समायोजन", PENDING: "लंबित", OTP: "वन-टाइम पासवर्ड", VENDOR_PIN: "विक्रेता PIN", OPEN: "खुला", CLOSED: "बंद", CORRECTED: "सुधारा गया",
};

const systemEnumExtrasMr: MessageMap = {
  REVERSED: "रिव्हर्स केलेले", FIXED_50: "₹50 मर्यादा", FIXED_100: "₹100 मर्यादा", FIXED_200: "₹200 मर्यादा", FIXED_500: "₹500 मर्यादा", FIXED_1000: "₹1,000 मर्यादा", ADJUSTMENT: "समायोजन", PENDING: "प्रलंबित", OTP: "वन-टाइम पासवर्ड", VENDOR_PIN: "विक्रेता PIN", OPEN: "उघडे", CLOSED: "बंद", CORRECTED: "दुरुस्त केलेले",
};

const systemEnumExtrasGu: MessageMap = {
  REVERSED: "રિવર્સ કરેલું", FIXED_50: "₹50 મર્યાદા", FIXED_100: "₹100 મર્યાદા", FIXED_200: "₹200 મર્યાદા", FIXED_500: "₹500 મર્યાદા", FIXED_1000: "₹1,000 મર્યાદા", ADJUSTMENT: "સમાયોજન", PENDING: "બાકી", OTP: "વન-ટાઇમ પાસવર્ડ", VENDOR_PIN: "વિક્રેતા PIN", OPEN: "ખુલ્લું", CLOSED: "બંધ", CORRECTED: "સુધારેલું",
};

const approvalMessageEn: MessageMap = {
  "Credit Sale Approval Required": "Credit Sale Approval Required",
  "Customer credit limit exceeded": "Customer credit limit exceeded",
  "Vendor policy requires approval for every credit sale": "Vendor policy requires approval for every credit sale",
};

const approvalMessageHi: MessageMap = {
  "Credit Sale Approval Required": "क्रेडिट बिक्री अनुमोदन आवश्यक है",
  "Customer credit limit exceeded": "ग्राहक की क्रेडिट सीमा पार हो गई है",
  "Vendor policy requires approval for every credit sale": "विक्रेता की नीति के अनुसार हर क्रेडिट बिक्री का अनुमोदन आवश्यक है",
};

const approvalMessageMr: MessageMap = {
  "Credit Sale Approval Required": "क्रेडिट विक्री मंजुरी आवश्यक",
  "Customer credit limit exceeded": "ग्राहकाची क्रेडिट मर्यादा ओलांडली आहे",
  "Vendor policy requires approval for every credit sale": "विक्रेत्याच्या धोरणानुसार प्रत्येक क्रेडिट विक्रीसाठी मंजुरी आवश्यक आहे",
};

const approvalMessageGu: MessageMap = {
  "Credit Sale Approval Required": "ક્રેડિટ વેચાણની મંજૂરી જરૂરી છે",
  "Customer credit limit exceeded": "ગ્રાહકની ક્રેડિટ મર્યાદા ઓળંગાઈ ગઈ છે",
  "Vendor policy requires approval for every credit sale": "વિક્રેતાની નીતિ મુજબ દરેક ક્રેડિટ વેચાણ માટે મંજૂરી જરૂરી છે",
};

const notificationEn: MessageMap = {
  APPROVAL_REQUEST: "Approval request", CASH_DISCREPANCY: "Cash discrepancy", CASH_HANDOVER_REQUEST: "Cash handover request", PAYMENT_VERIFIED: "Payment verified", UDHARI_REPAYMENT: "Udhari repayment", INVENTORY_DISCREPANCY: "Inventory discrepancy", ATTENDANCE_EXCEPTION: "Attendance exception", NEW_UDHARI: "New Udhari", "Shift Cash Discrepancy Flagged": "Shift Cash Discrepancy Flagged", "Cash Handover Pending Confirmation": "Cash Handover Pending Confirmation", "New Udhari Recorded": "New Udhari Recorded", "Shift Manually Closed": "Shift Manually Closed",
};

const notificationHi: MessageMap = {
  APPROVAL_REQUEST: "अनुमोदन अनुरोध", CASH_DISCREPANCY: "नकद अंतर", CASH_HANDOVER_REQUEST: "नकद हस्तांतरण अनुरोध", PAYMENT_VERIFIED: "भुगतान सत्यापित", UDHARI_REPAYMENT: "उधारी भुगतान", INVENTORY_DISCREPANCY: "इन्वेंटरी अंतर", ATTENDANCE_EXCEPTION: "उपस्थिति अपवाद", NEW_UDHARI: "नई उधारी", "Shift Cash Discrepancy Flagged": "शिफ्ट नकद अंतर चिह्नित", "Cash Handover Pending Confirmation": "नकद हस्तांतरण पुष्टि लंबित", "New Udhari Recorded": "नई उधारी दर्ज", "Shift Manually Closed": "शिफ्ट मैन्युअली बंद",
};

const notificationMr: MessageMap = {
  APPROVAL_REQUEST: "मंजुरी विनंती", CASH_DISCREPANCY: "रोख तफावत", CASH_HANDOVER_REQUEST: "रोख हस्तांतरण विनंती", PAYMENT_VERIFIED: "पेमेंटची पडताळणी झाली", UDHARI_REPAYMENT: "उधारी परतफेड", INVENTORY_DISCREPANCY: "साठा तफावत", ATTENDANCE_EXCEPTION: "उपस्थिती अपवाद", NEW_UDHARI: "नवीन उधारी", "Shift Cash Discrepancy Flagged": "शिफ्ट रोख तफावत नोंदवली", "Cash Handover Pending Confirmation": "रोख हस्तांतरण पुष्टी प्रलंबित", "New Udhari Recorded": "नवीन उधारी नोंदवली", "Shift Manually Closed": "शिफ्ट मॅन्युअली बंद केली",
};

const notificationGu: MessageMap = {
  APPROVAL_REQUEST: "મંજૂરી વિનંતી", CASH_DISCREPANCY: "રોકડ તફાવત", CASH_HANDOVER_REQUEST: "રોકડ હસ્તાંતરણ વિનંતી", PAYMENT_VERIFIED: "ચુકવણી ચકાસાઈ", UDHARI_REPAYMENT: "ઉધારી ચુકવણી", INVENTORY_DISCREPANCY: "ઇન્વેન્ટરી તફાવત", ATTENDANCE_EXCEPTION: "હાજરી અપવાદ", NEW_UDHARI: "નવી ઉધારી", "Shift Cash Discrepancy Flagged": "શિફ્ટ રોકડ તફાવત નોંધાયો", "Cash Handover Pending Confirmation": "રોકડ હસ્તાંતરણની પુષ્ટિ બાકી", "New Udhari Recorded": "નવી ઉધારી નોંધાઈ", "Shift Manually Closed": "શિફ્ટ મેન્યુઅલી બંધ કરી",
};

const serviceHi: MessageMap = {
  "Declared cash must be a non-negative integer (paise)": "घोषित नकद शून्य या उससे अधिक पूर्णांक होना चाहिए (पैसे)",
  "Explanation is required when declared cash differs from expected cash": "घोषित नकद अपेक्षित नकद से अलग होने पर स्पष्टीकरण आवश्यक है",
  "Handover amount must be positive (paise)": "हस्तांतरण राशि सकारात्मक होनी चाहिए (पैसे)",
  "Handover not found": "हस्तांतरण नहीं मिला",
  "Handover already processed": "हस्तांतरण पहले ही संसाधित हो चुका है",
  "Vendor is not active": "विक्रेता सक्रिय नहीं है",
  "Item quantity must be a positive integer": "आइटम की मात्रा सकारात्मक पूर्णांक होनी चाहिए",
  "Payment amounts must be positive integers (paise)": "भुगतान राशि सकारात्मक पूर्णांक होनी चाहिए (पैसे)",
  "Repayment amount must be a positive integer (paise)": "भुगतान राशि सकारात्मक पूर्णांक होनी चाहिए (पैसे)",
  "You do not have permission to collect repayments": "आपको भुगतान लेने की अनुमति नहीं है",
  "Manual allocation total exceeds payment amount": "मैनुअल आवंटन का योग भुगतान राशि से अधिक है",
  "Invalid manual allocation target or amount": "मैनुअल आवंटन का लक्ष्य या राशि अमान्य है",
  "Approval request not found": "अनुमोदन अनुरोध नहीं मिला",
  "Approval request already reviewed": "अनुमोदन अनुरोध की पहले ही समीक्षा हो चुकी है",
  "Payment record not found": "भुगतान रिकॉर्ड नहीं मिला",
  "Payment is already customer-acknowledged": "भुगतान की ग्राहक पुष्टि पहले ही हो चुकी है",
  "Verification challenge not found": "सत्यापन चुनौती नहीं मिली",
  "Verification token/OTP has already been used": "सत्यापन टोकन/OTP पहले ही उपयोग हो चुका है",
  "Maximum verification attempts exceeded": "सत्यापन के अधिकतम प्रयास पूरे हो गए हैं",
  "Verification code has expired": "सत्यापन कोड की अवधि समाप्त हो गई है",
  "Invalid verification code": "सत्यापन कोड अमान्य है",
  "Stock receipt not found": "स्टॉक रसीद नहीं मिली",
  "Only DRAFT receipts can be confirmed": "केवल ड्राफ्ट रसीदों की पुष्टि की जा सकती है",
  "You do not have permission to edit customer details": "आपको ग्राहक विवरण संपादित करने की अनुमति नहीं है",
  "You do not have permission to view customers": "आपको ग्राहक देखने की अनुमति नहीं है",
  "You do not have permission to create customers": "आपको ग्राहक बनाने की अनुमति नहीं है",
  "A customer with this phone number already exists": "इस फोन नंबर वाला ग्राहक पहले से मौजूद है",
  "Employee not found": "कर्मचारी नहीं मिला",
  "An employee with this phone already exists in your shop": "इस फोन वाला कर्मचारी आपकी दुकान में पहले से मौजूद है",
  "Internal server error": "सर्वर में आंतरिक त्रुटि हुई",
};

const serviceMr: MessageMap = {
  "Declared cash must be a non-negative integer (paise)": "जाहीर केलेली रोख शून्य किंवा त्याहून अधिक पूर्णांक असावी (पैसे)",
  "Explanation is required when declared cash differs from expected cash": "जाहीर रोख अपेक्षित रोखेपेक्षा वेगळी असल्यास स्पष्टीकरण आवश्यक आहे",
  "Handover amount must be positive (paise)": "हस्तांतरणाची रक्कम सकारात्मक असावी (पैसे)",
  "Handover not found": "हस्तांतरण सापडले नाही",
  "Handover already processed": "हस्तांतरणावर आधीच प्रक्रिया झाली आहे",
  "Vendor is not active": "विक्रेता सक्रिय नाही",
  "Item quantity must be a positive integer": "वस्तूचे प्रमाण सकारात्मक पूर्णांक असावे",
  "Payment amounts must be positive integers (paise)": "पेमेंटची रक्कम सकारात्मक पूर्णांक असावी (पैसे)",
  "Repayment amount must be a positive integer (paise)": "परतफेडीची रक्कम सकारात्मक पूर्णांक असावी (पैसे)",
  "You do not have permission to collect repayments": "तुम्हाला परतफेड घेण्याची परवानगी नाही",
  "Manual allocation total exceeds payment amount": "मॅन्युअल वाटपाची एकूण रक्कम पेमेंटपेक्षा जास्त आहे",
  "Invalid manual allocation target or amount": "मॅन्युअल वाटपाचे लक्ष्य किंवा रक्कम अवैध आहे",
  "Approval request not found": "मंजुरीची विनंती सापडली नाही",
  "Approval request already reviewed": "मंजुरीच्या विनंतीचे आधीच पुनरावलोकन झाले आहे",
  "Payment record not found": "पेमेंट नोंद सापडली नाही",
  "Payment is already customer-acknowledged": "पेमेंटची ग्राहकाने आधीच पुष्टी केली आहे",
  "Verification challenge not found": "सत्यापन आव्हान सापडले नाही",
  "Verification token/OTP has already been used": "सत्यापन टोकन/OTP आधीच वापरले आहे",
  "Maximum verification attempts exceeded": "सत्यापनाचे कमाल प्रयत्न पूर्ण झाले आहेत",
  "Verification code has expired": "सत्यापन कोडची मुदत संपली आहे",
  "Invalid verification code": "सत्यापन कोड अवैध आहे",
  "Stock receipt not found": "स्टॉक पावती सापडली नाही",
  "Only DRAFT receipts can be confirmed": "फक्त ड्राफ्ट पावत्यांची पुष्टी करता येते",
  "You do not have permission to edit customer details": "तुम्हाला ग्राहक तपशील संपादित करण्याची परवानगी नाही",
  "You do not have permission to view customers": "तुम्हाला ग्राहक पाहण्याची परवानगी नाही",
  "You do not have permission to create customers": "तुम्हाला ग्राहक तयार करण्याची परवानगी नाही",
  "A customer with this phone number already exists": "या फोन क्रमांकाचा ग्राहक आधीपासून आहे",
  "Employee not found": "कर्मचारी सापडला नाही",
  "An employee with this phone already exists in your shop": "या फोनचा कर्मचारी तुमच्या दुकानात आधीपासून आहे",
  "Internal server error": "सर्व्हरमध्ये अंतर्गत त्रुटी झाली",
};

const serviceGu: MessageMap = {
  "Declared cash must be a non-negative integer (paise)": "જાહેર કરેલી રોકડ શૂન્ય અથવા વધુ પૂર્ણાંક હોવી જોઈએ (પૈસા)",
  "Explanation is required when declared cash differs from expected cash": "જાહેર કરેલી રોકડ અપેક્ષિત રોકડથી અલગ હોય ત્યારે સમજૂતી જરૂરી છે",
  "Handover amount must be positive (paise)": "હસ્તાંતરણની રકમ હકારાત્મક હોવી જોઈએ (પૈસા)",
  "Handover not found": "હસ્તાંતરણ મળ્યું નથી",
  "Handover already processed": "હસ્તાંતરણ પર પહેલેથી પ્રક્રિયા થઈ છે",
  "Vendor is not active": "વિક્રેતા સક્રિય નથી",
  "Item quantity must be a positive integer": "વસ્તુનું પ્રમાણ હકારાત્મક પૂર્ણાંક હોવું જોઈએ",
  "Payment amounts must be positive integers (paise)": "ચુકવણીની રકમ હકારાત્મક પૂર્ણાંક હોવી જોઈએ (પૈસા)",
  "Repayment amount must be a positive integer (paise)": "ચુકવણીની રકમ હકારાત્મક પૂર્ણાંક હોવી જોઈએ (પૈસા)",
  "You do not have permission to collect repayments": "તમને ચુકવણી વસૂલવાની પરવાનગી નથી",
  "Manual allocation total exceeds payment amount": "મેન્યુઅલ ફાળવણીનું કુલ ચુકવણીની રકમ કરતાં વધુ છે",
  "Invalid manual allocation target or amount": "મેન્યુઅલ ફાળવણીનું લક્ષ્ય અથવા રકમ અમાન્ય છે",
  "Approval request not found": "મંજૂરી વિનંતી મળી નથી",
  "Approval request already reviewed": "મંજૂરી વિનંતીની પહેલેથી સમીક્ષા થઈ છે",
  "Payment record not found": "ચુકવણી રેકોર્ડ મળ્યો નથી",
  "Payment is already customer-acknowledged": "ચુકવણીની ગ્રાહકે પહેલેથી પુષ્ટિ કરી છે",
  "Verification challenge not found": "ચકાસણી પડકાર મળ્યો નથી",
  "Verification token/OTP has already been used": "ચકાસણી ટોકન/OTP પહેલેથી વપરાઈ ગયું છે",
  "Maximum verification attempts exceeded": "ચકાસણીના મહત્તમ પ્રયાસો પૂર્ણ થયા છે",
  "Verification code has expired": "ચકાસણી કોડની સમયમર્યાદા પૂરી થઈ છે",
  "Invalid verification code": "ચકાસણી કોડ અમાન્ય છે",
  "Stock receipt not found": "સ્ટોક રસીદ મળી નથી",
  "Only DRAFT receipts can be confirmed": "માત્ર ડ્રાફ્ટ રસીદોની પુષ્ટિ કરી શકાય છે",
  "You do not have permission to edit customer details": "તમને ગ્રાહક વિગતો સંપાદિત કરવાની પરવાનગી નથી",
  "You do not have permission to view customers": "તમને ગ્રાહકો જોવાની પરવાનગી નથી",
  "You do not have permission to create customers": "તમને ગ્રાહકો બનાવવાની પરવાનગી નથી",
  "A customer with this phone number already exists": "આ ફોન નંબરનો ગ્રાહક પહેલેથી અસ્તિત્વમાં છે",
  "Employee not found": "કર્મચારી મળ્યો નથી",
  "An employee with this phone already exists in your shop": "આ ફોનનો કર્મચારી તમારી દુકાનમાં પહેલેથી છે",
  "Internal server error": "સર્વરમાં આંતરિક ભૂલ થઈ",
};

const udhariChatEn: MessageMap = {
  Home: "Home",
  "Udhari Chat": "Udhari Chat",
  Menu: "Menu",
  "Add / Import Contacts": "Add / Import Contacts",
  "Customer Chats": "Customer Chats",
  "Monthly Khata": "Monthly Khata",
  Approvals: "Approvals",
  Disputes: "Disputes",
  "Give Udhari": "Give Udhari",
  "Got Payment": "Got Payment",
  "Auto-Save .txt Folder": "Auto-Save .txt Folder",
  "Folder Sync On": "Folder Sync On",
  "Search customer by name or phone...": "Search customer by name or phone...",
  "Monthly Khata Summary": "Monthly Khata Summary",
  "Opening Balance": "Opening Balance",
  "Udhari Given": "Udhari Given",
  "Payments Received": "Payments Received",
  "Closing Outstanding": "Closing Outstanding",
  Customer: "Customer",
  Opening: "Opening",
  Udhari: "Udhari",
  Payments: "Payments",
  Balance: "Balance",
  Backup: "Backup",
  "Add or Import Customers": "Add or Import Customers",
  "Phone Contacts": "Phone Contacts",
  "Upload .vcf": "Upload .vcf",
  "Import Selected Contacts": "Import Selected Contacts",
  "Or Add Customer Manually": "Or Add Customer Manually",
  "Customer Name": "Customer Name",
  "Phone Number": "Phone Number",
  "Create & Open Chat": "Create & Open Chat",
  "No transactions yet": "No transactions yet",
  Today: "Today",
  Yesterday: "Yesterday",
  "₹0 Settled": "₹0 Settled",
  "₹ Amount": "₹ Amount",
  "Note (e.g. 2 chai + 1 biscuit)": "Note (e.g. 2 chai + 1 biscuit)",
  "Today:": "Today:",
  "This Month:": "This Month:",
  "Loading conversation...": "Loading conversation...",
  "Loading Udhari...": "Loading Udhari...",
};

const udhariChatHi: MessageMap = {
  Home: "होम",
  "Udhari Chat": "उधारी चैट",
  Menu: "मेनू",
  "Add / Import Contacts": "संपर्क जोड़ें / आयात करें",
  "Customer Chats": "ग्राहक चैट",
  "Monthly Khata": "मासिक खाता",
  Approvals: "अनुमोदन",
  Disputes: "विवाद",
  "Give Udhari": "उधारी दें",
  "Got Payment": "भुगतान मिला",
  "Auto-Save .txt Folder": "ऑटो-सेव .txt फ़ोल्डर",
  "Folder Sync On": "फ़ोल्डर सिंक चालू",
  "Search customer by name or phone...": "नाम या फ़ोन से ग्राहक खोजें...",
  "Monthly Khata Summary": "मासिक खाता सारांश",
  "Opening Balance": "प्रारंभिक शेष",
  "Udhari Given": "दी गई उधारी",
  "Payments Received": "प्राप्त भुगतान",
  "Closing Outstanding": "अंतिम बकाया",
  Customer: "ग्राहक",
  Opening: "प्रारंभिक",
  Udhari: "उधारी",
  Payments: "भुगतान",
  Balance: "शेष",
  Backup: "बैकअप",
  "Add or Import Customers": "ग्राहक जोड़ें या आयात करें",
  "Phone Contacts": "फ़ोन संपर्क",
  "Upload .vcf": ".vcf अपलोड करें",
  "Import Selected Contacts": "चयनित संपर्क आयात करें",
  "Or Add Customer Manually": "या मैन्युअल रूप से ग्राहक जोड़ें",
  "Customer Name": "ग्राहक का नाम",
  "Phone Number": "फ़ोन नंबर",
  "Create & Open Chat": "बनाएँ और चैट खोलें",
  "No transactions yet": "अभी तक कोई लेन-देन नहीं",
  Today: "आज",
  Yesterday: "कल",
  "₹0 Settled": "₹0 चुकता",
  "₹ Amount": "₹ राशि",
  "Note (e.g. 2 chai + 1 biscuit)": "नोट (जैसे 2 चाय + 1 बिस्कुट)",
  "Today:": "आज:",
  "This Month:": "इस महीने:",
  "Loading conversation...": "बातचीत लोड हो रही है...",
  "Loading Udhari...": "उधारी लोड हो रही है...",
};

const udhariChatMr: MessageMap = {
  Home: "होम",
  "Udhari Chat": "उधारी चॅट",
  Menu: "मेनू",
  "Add / Import Contacts": "संपर्क जोडा / आयात करा",
  "Customer Chats": "ग्राहक चॅट",
  "Monthly Khata": "मासिक खाते",
  Approvals: "मंजुरी",
  Disputes: "तक्रारी",
  "Give Udhari": "उधारी द्या",
  "Got Payment": "पेमेंट मिळाले",
  "Auto-Save .txt Folder": "ऑटो-सेव्ह .txt फोल्डर",
  "Folder Sync On": "फोल्डर सिंक चालू",
  "Search customer by name or phone...": "नाव किंवा फोनवरून ग्राहक शोधा...",
  "Monthly Khata Summary": "मासिक खाते सारांश",
  "Opening Balance": "सुरुवातीची शिल्लक",
  "Udhari Given": "दिलेली उधारी",
  "Payments Received": "मिळालेले पेमेंट",
  "Closing Outstanding": "शेवटची थकबाकी",
  Customer: "ग्राहक",
  Opening: "सुरुवात",
  Udhari: "उधारी",
  Payments: "पेमेंट",
  Balance: "शिल्लक",
  Backup: "बॅकअप",
  "Add or Import Customers": "ग्राहक जोडा किंवा आयात करा",
  "Phone Contacts": "फोन संपर्क",
  "Upload .vcf": ".vcf अपलोड करा",
  "Import Selected Contacts": "निवडलेले संपर्क आयात करा",
  "Or Add Customer Manually": "किंवा मॅन्युअली ग्राहक जोडा",
  "Customer Name": "ग्राहकाचे नाव",
  "Phone Number": "फोन नंबर",
  "Create & Open Chat": "तयार करा आणि चॅट उघडा",
  "No transactions yet": "अद्याप कोणतेही व्यवहार नाहीत",
  Today: "आज",
  Yesterday: "काल",
  "₹0 Settled": "₹0 चुकते",
  "₹ Amount": "₹ रक्कम",
  "Note (e.g. 2 chai + 1 biscuit)": "टीप (उदा. 2 चहा + 1 बिस्कीट)",
  "Today:": "आज:",
  "This Month:": "या महिन्यात:",
  "Loading conversation...": "संभाषण लोड होत आहे...",
  "Loading Udhari...": "उधारी लोड होत आहे...",
};

const udhariChatGu: MessageMap = {
  Home: "હોમ",
  "Udhari Chat": "ઉધારી ચેટ",
  Menu: "મેનુ",
  "Add / Import Contacts": "સંપર્ક ઉમેરો / આયાત કરો",
  "Customer Chats": "ગ્રાહક ચેટ્સ",
  "Monthly Khata": "માસિક ખાતું",
  Approvals: "મંજૂરી",
  Disputes: "વિવાદ",
  "Give Udhari": "ઉધારી આપો",
  "Got Payment": "ચુકવણી મળી",
  "Auto-Save .txt Folder": "ઑટો-સેવ .txt ફોલ્ડર",
  "Folder Sync On": "ફોલ્ડર સિંક ચાલુ",
  "Search customer by name or phone...": "નામ અથવા ફોનથી ગ્રાહક શોધો...",
  "Monthly Khata Summary": "માસિક ખાતાનો સારાંશ",
  "Opening Balance": "શરૂઆતની બાકી",
  "Udhari Given": "આપેલી ઉધારી",
  "Payments Received": "મળેલી ચુકવણી",
  "Closing Outstanding": "આખરની બાકી",
  Customer: "ગ્રાહક",
  Opening: "શરૂઆત",
  Udhari: "ઉધારી",
  Payments: "ચુકવણી",
  Balance: "બેલેન્સ",
  Backup: "બેકઅપ",
  "Add or Import Customers": "ગ્રાહક ઉમેરો અથવા આયાત કરો",
  "Phone Contacts": "ફોન સંપર્કો",
  "Upload .vcf": ".vcf અપલોડ કરો",
  "Import Selected Contacts": "પસંદ કરેલા સંપર્કો આયાત કરો",
  "Or Add Customer Manually": "અથવા જાતે ગ્રાહક ઉમેરો",
  "Customer Name": "ગ્રાહકનું નામ",
  "Phone Number": "ફોન નંબર",
  "Create & Open Chat": "બનાવો અને ચેટ ખોલો",
  "No transactions yet": "હજી સુધી કોઈ વ્યવહાર નથી",
  Today: "આજે",
  Yesterday: "ગઈકાલે",
  "₹0 Settled": "₹0 પૂર્ણ",
  "₹ Amount": "₹ રકમ",
  "Note (e.g. 2 chai + 1 biscuit)": "નોંધ (દા.ત. 2 ચા + 1 બિસ્કિટ)",
  "Today:": "આજે:",
  "This Month:": "આ મહિને:",
  "Loading conversation...": "વાતચીત લોડ થઈ રહી છે...",
  "Loading Udhari...": "ઉધારી લોડ થઈ રહી છે...",
};

const messages: Record<Locale, MessageMap> = {
  en: { ...en, ...auditEn, ...auditExtrasEn, ...auditFinalEn, ...systemEn, ...systemEnumExtrasEn, ...approvalMessageEn, ...notificationEn, ...udhariChatEn },
  hi: { ...hi, ...auditHi, ...auditExtrasHi, ...auditFinalHi, ...tourHi, ...iconHi, ...serviceHi, ...systemHi, ...systemEnumExtrasHi, ...approvalMessageHi, ...notificationHi, ...udhariChatHi },
  mr: { ...mr, ...auditMr, ...auditExtrasMr, ...auditFinalMr, ...tourMr, ...iconMr, ...serviceMr, ...systemMr, ...systemEnumExtrasMr, ...approvalMessageMr, ...notificationMr, ...udhariChatMr },
  gu: { ...gu, ...auditGu, ...auditExtrasGu, ...auditFinalGu, ...tourGu, ...iconGu, ...serviceGu, ...systemGu, ...systemEnumExtrasGu, ...approvalMessageGu, ...notificationGu, ...udhariChatGu },
};

const textSources = new WeakMap<Text, string>();
const renderedTexts = new WeakMap<Text, string>();
const attributeSources = new WeakMap<Element, Map<string, string>>();

function preserveWhitespace(source: string, translated: string) {
  const leading = source.match(/^\s*/)?.[0] ?? "";
  const trailing = source.match(/\s*$/)?.[0] ?? "";
  return `${leading}${translated}${trailing}`;
}

function translateDynamic(source: string, locale: Locale): string | null {
  const values = messages[locale];
  let match = source.match(/^Started at (.+)$/);
  if (match) return `${locale === "hi" ? "शुरू हुआ:" : locale === "mr" ? "सुरू झाले:" : locale === "gu" ? "શરૂ થયું:" : "Started at"} ${match[1]}`;
  match = source.match(/^Customer: (.+)$/);
  if (match) return `${values["Customer:"] ?? "Customer:"} ${match[1]}`;
  match = source.match(/^by (.+)$/);
  if (match) return `${values.by ?? "by"} ${match[1]}`;
  match = source.match(/^Complete Sale (.+)$/);
  if (match) return `${locale === "hi" ? "बिक्री पूरी करें" : locale === "mr" ? "विक्री पूर्ण करा" : locale === "gu" ? "વેચાણ પૂર્ણ કરો" : "Complete Sale"} ${match[1]}`;
  match = source.match(/^(\d+) \/ (.+)$/);
  if (match) {
    const labels: Record<Locale, Record<string, string>> = {
      en: {},
      hi: { "Shop overview": "दुकान अवलोकन", Sales: "बिक्री", Catalog: "कैटलॉग", Purchasing: "खरीद", Inventory: "इन्वेंटरी", "Customer credit": "ग्राहक क्रेडिट", "Cash control": "नकद नियंत्रण", Attendance: "उपस्थिति", "People and access": "लोग और एक्सेस", Policies: "नीतियाँ", "Before serving": "सेवा से पहले", "At the counter": "काउंटर पर", Payment: "भुगतान", "Enabled for you": "आपके लिए सक्षम", "End of shift": "शिफ्ट का अंत", Handover: "हस्तांतरण", "Your record": "आपका रिकॉर्ड", "Your activity": "आपकी गतिविधि" },
      mr: { "Shop overview": "दुकान आढावा", Sales: "विक्री", Catalog: "कॅटलॉग", Purchasing: "खरेदी", Inventory: "इन्व्हेंटरी", "Customer credit": "ग्राहक क्रेडिट", "Cash control": "रोख नियंत्रण", Attendance: "उपस्थिती", "People and access": "लोक आणि प्रवेश", Policies: "धोरणे", "Before serving": "सेवा देण्यापूर्वी", "At the counter": "काउंटरवर", Payment: "पेमेंट", "Enabled for you": "तुमच्यासाठी सक्षम", "End of shift": "शिफ्टचा शेवट", Handover: "हस्तांतरण", "Your record": "तुमचा रेकॉर्ड", "Your activity": "तुमची कृती" },
      gu: { "Shop overview": "દુકાન ઝાંખી", Sales: "વેચાણ", Catalog: "કૅટલૉગ", Purchasing: "ખરીદી", Inventory: "ઇન્વેન્ટરી", "Customer credit": "ગ્રાહક ક્રેડિટ", "Cash control": "રોકડ નિયંત્રણ", Attendance: "હાજરી", "People and access": "લોકો અને ઍક્સેસ", Policies: "નીતિઓ", "Before serving": "સેવા પહેલાં", "At the counter": "કાઉન્ટર પર", Payment: "ચુકવણી", "Enabled for you": "તમારા માટે સક્ષમ", "End of shift": "શિફ્ટનો અંત", Handover: "હસ્તાંતરણ", "Your record": "તમારો રેકોર્ડ", "Your activity": "તમારી પ્રવૃત્તિ" },
    };
    return `${match[1]} / ${labels[locale][match[2]] ?? match[2]}`;
  }
  match = source.match(/^Your vendor has enabled you to (.+)\. Use the Udhari & Repayments screen; credit limits and vendor approval rules still apply\.$/);
  if (match) {
    const actionMap: Record<Locale, Record<string, string>> = {
      en: {},
      hi: { "record Udhari sales": "उधारी बिक्री दर्ज करें", "create customers": "ग्राहक बनाएँ", "view balances": "शेष देखें", "edit customer details": "ग्राहक विवरण संपादित करें", "collect repayments": "भुगतान लें" },
      mr: { "record Udhari sales": "उधारी विक्री नोंदवा", "create customers": "ग्राहक तयार करा", "view balances": "शिल्लक पहा", "edit customer details": "ग्राहक तपशील संपादित करा", "collect repayments": "परतफेड घ्या" },
      gu: { "record Udhari sales": "ઉધારી વેચાણ નોંધો", "create customers": "ગ્રાહકો બનાવો", "view balances": "બેલેન્સ જુઓ", "edit customer details": "ગ્રાહક વિગતો સંપાદિત કરો", "collect repayments": "ચુકવણી મેળવો" },
    };
    const actions = match[1].split(", ").map((action) => actionMap[locale][action] ?? action).join(locale === "hi" ? ", " : ", ");
    return locale === "hi" ? `आपके विक्रेता ने आपको ${actions} सक्षम किया है। उधारी और भुगतान स्क्रीन का उपयोग करें; क्रेडिट सीमाएँ और विक्रेता अनुमोदन नियम लागू हैं।` : locale === "mr" ? `तुमच्या विक्रेत्याने तुम्हाला ${actions} सक्षम केले आहे. उधारी आणि परतफेड स्क्रीन वापरा; क्रेडिट मर्यादा आणि विक्रेता मंजुरी नियम लागू आहेत.` : locale === "gu" ? `તમારા વિક્રેતાએ તમને ${actions} સક્ષમ કર્યું છે. ઉધારી અને ચુકવણી સ્ક્રીન વાપરો; ક્રેડિટ મર્યાદા અને વિક્રેતા મંજૂરી નિયમો લાગુ પડે છે.` : source;
  }
  match = source.match(/^Exceeds employee credit limit \((.+) paise\)$/);
  if (match) {
    const label = locale === "hi" ? "कर्मचारी की क्रेडिट सीमा से अधिक" : locale === "mr" ? "कर्मचाऱ्याच्या क्रेडिट मर्यादेपेक्षा जास्त" : locale === "gu" ? "કર્મચારીની ક્રેડિટ મર્યાદાથી વધુ" : "Exceeds employee credit limit";
    return `${label} (${match[1]} ${locale === "hi" ? "पैसे" : locale === "mr" ? "पैसे" : locale === "gu" ? "પૈસા" : "paise"})`;
  }
  match = source.match(/^Payment verified: (.+)$/);
  if (match) return `${locale === "hi" ? "भुगतान सत्यापित" : locale === "mr" ? "पेमेंटची पडताळणी झाली" : locale === "gu" ? "ચુકવણી ચકાસાઈ" : "Payment verified"}: ${match[1]}`;
  match = source.match(/^Repayment collected: (.+)$/);
  if (match) return `${locale === "hi" ? "भुगतान प्राप्त" : locale === "mr" ? "परतफेड जमा झाली" : locale === "gu" ? "ચુકવણી પ્રાપ્ત" : "Repayment collected"}: ${match[1]}`;
  match = source.match(/^Stock discrepancy: (.+)$/);
  if (match) return `${locale === "hi" ? "इन्वेंटरी अंतर" : locale === "mr" ? "साठा तफावत" : locale === "gu" ? "સ્ટોક તફાવત" : "Stock discrepancy"}: ${match[1]}`;
  match = source.match(/^Expected ₹(.+), declared ₹(.+) \(diff ₹(.+)\)\.$/);
  if (match) return `${locale === "hi" ? "अपेक्षित" : locale === "mr" ? "अपेक्षित" : locale === "gu" ? "અપેક્ષિત" : "Expected"} ₹${match[1]}, ${locale === "hi" ? "घोषित" : locale === "mr" ? "जाहीर" : locale === "gu" ? "જાહેર" : "declared"} ₹${match[2]} (${locale === "hi" ? "अंतर" : locale === "mr" ? "फरक" : locale === "gu" ? "તફાવત" : "diff"} ₹${match[3]}).`;
  match = source.match(/^Employee initiated handover of ₹(.+)\. Receiver confirmation required\.$/);
  if (match) return `${locale === "hi" ? "कर्मचारी ने ₹" : locale === "mr" ? "कर्मचाऱ्याने ₹" : locale === "gu" ? "કર્મચારીએ ₹" : "Employee initiated handover of ₹"}${match[1]}${locale === "hi" ? " का हस्तांतरण शुरू किया। प्राप्तकर्ता की पुष्टि आवश्यक है।" : locale === "mr" ? " चे हस्तांतरण सुरू केले. प्राप्तकर्त्याची पुष्टी आवश्यक आहे." : locale === "gu" ? "નું હસ્તાંતરણ શરૂ કર્યું. પ્રાપ્તકર્તાની પુષ્ટિ જરૂરી છે." : ". Receiver confirmation required."}`;
  match = source.match(/^Customer acknowledged ₹(.+) \((.+)\) via (.+)\.$/);
  if (match) return `${locale === "hi" ? "ग्राहक ने ₹" : locale === "mr" ? "ग्राहकाने ₹" : locale === "gu" ? "ગ્રાહકે ₹" : "Customer acknowledged ₹"}${match[1]} (${match[2]}) ${locale === "hi" ? "को" : locale === "mr" ? "ची" : locale === "gu" ? "ની" : "via"} ${messages[locale][match[3]] ?? match[3]}${locale === "en" ? "." : locale === "hi" ? " ग्राहक द्वारा स्वीकार किया।" : locale === "mr" ? " ग्राहकाने स्वीकारले." : " ગ્રાહકે સ્વીકારી."}`;
  match = source.match(/^₹(.+) via (.+) \((.+)\)\. Remaining balance: ₹(.+)$/);
  if (match) return `₹${match[1]} ${locale === "hi" ? "का भुगतान" : locale === "mr" ? "पेमेंट" : locale === "gu" ? "ચુકવણી" : "via"} ${messages[locale][match[2]] ?? match[2]} (${match[3]}). ${locale === "hi" ? "शेष शेषराशि" : locale === "mr" ? "उर्वरित शिल्लक" : locale === "gu" ? "બાકી બેલેન્સ" : "Remaining balance"}: ₹${match[4]}`;
  match = source.match(/^Shift (.+) was manually closed: (.+)$/);
  if (match) return `${locale === "hi" ? "शिफ्ट" : locale === "mr" ? "शिफ्ट" : locale === "gu" ? "શિફ્ટ" : "Shift"} ${match[1]} ${locale === "hi" ? "मैन्युअली बंद की गई" : locale === "mr" ? "मॅन्युअली बंद केली" : locale === "gu" ? "મેન્યુઅલી બંધ કરી" : "was manually closed"}: ${match[2]}`;
  match = source.match(/^₹(.+) credit issued on sale (.+)$/);
  if (match) return `₹${match[1]} ${locale === "hi" ? "का क्रेडिट बिक्री" : locale === "mr" ? "क्रेडिट विक्री" : locale === "gu" ? "ક્રેડિટ વેચાણ" : "credit issued on sale"} ${match[2]}`;
  match = source.match(/^Projected balance \((.+)\) exceeds customer limit \((.+)\)$/);
  if (match) {
    const label = locale === "hi" ? "अनुमानित शेष ग्राहक सीमा से अधिक" : locale === "mr" ? "अंदाजित शिल्लक ग्राहकाच्या मर्यादेपेक्षा जास्त" : locale === "gu" ? "અંદાજિત બેલેન્સ ગ્રાહકની મર્યાદાથી વધુ" : "Projected balance exceeds customer limit";
    return `${label} (${match[1]} / ${match[2]})`;
  }
  match = source.match(/^Udhari amount exceeds threshold \((.+) paise\)$/);
  if (match) {
    const label = locale === "hi" ? "उधारी राशि सीमा से अधिक" : locale === "mr" ? "उधारीची रक्कम मर्यादेपेक्षा जास्त" : locale === "gu" ? "ઉધારીની રકમ મર્યાદાથી વધુ" : "Udhari amount exceeds threshold";
    return `${label} (${match[1]} ${locale === "hi" ? "पैसे" : locale === "mr" ? "पैसे" : locale === "gu" ? "પૈસા" : "paise"})`;
  }
  match = source.match(/^Employee requested ₹(.+) Udhari: (.+)$/);
  if (match) {
    const label = locale === "hi" ? "कर्मचारी ने उधारी का अनुरोध किया" : locale === "mr" ? "कर्मचाऱ्याने उधारीची विनंती केली" : locale === "gu" ? "કર્મચારીએ ઉધારીની વિનંતી કરી" : "Employee requested Udhari";
    return `${label} ₹${match[1]}: ${translateDynamic(match[2], locale) ?? messages[locale][match[2]] ?? match[2]}`;
  }
  match = source.match(/^Recipe consumption for sale (.+)$/);
  if (match) {
    const label = locale === "hi" ? "बिक्री के लिए रेसिपी खपत" : locale === "mr" ? "विक्रीसाठी पाककृतीचा वापर" : locale === "gu" ? "વેચાણ માટે રેસિપી વપરાશ" : "Recipe consumption for sale";
    return `${label} ${match[1]}`;
  }
  match = source.match(/^Direct stock sale (.+)$/);
  if (match) {
    const label = locale === "hi" ? "सीधी स्टॉक बिक्री" : locale === "mr" ? "थेट साठा विक्री" : locale === "gu" ? "સીધું સ્ટોક વેચાણ" : "Direct stock sale";
    return `${label} ${match[1]}`;
  }
  match = source.match(/^Confirmed stock receipt (.+)$/);
  if (match) {
    const label = locale === "hi" ? "पुष्ट स्टॉक प्राप्ति" : locale === "mr" ? "पुष्टी केलेली साठा प्राप्ती" : locale === "gu" ? "પુષ્ટિ કરેલી સ્ટોક રસીદ" : "Confirmed stock receipt";
    return `${label} ${match[1]}`;
  }
  match = source.match(/^Stock receipt (.+)$/);
  if (match) {
    const label = locale === "hi" ? "स्टॉक प्राप्ति" : locale === "mr" ? "साठा प्राप्ती" : locale === "gu" ? "સ્ટોક રસીદ" : "Stock receipt";
    return `${label} ${match[1]}`;
  }
  match = source.match(/^Sale reversal: (.+)$/);
  if (match) {
    const label = locale === "hi" ? "बिक्री रिवर्सल" : locale === "mr" ? "विक्री रिव्हर्सल" : locale === "gu" ? "વેચાણ રિવર્સલ" : "Sale reversal";
    return `${label}: ${match[1]}`;
  }
  match = source.match(/^Expected (.+) ([^,]+), counted (.+) ([^ ]+) \(diff (.+)\)\. Reason: (.+)$/);
  if (match) {
    const label = locale === "hi" ? "अपेक्षित {{expected}} {{unit}}, गिनी गई {{counted}} {{unit}} (अंतर {{diff}})। कारण: {{reason}}" : locale === "mr" ? "अपेक्षित {{expected}} {{unit}}, मोजलेले {{counted}} {{unit}} (फरक {{diff}}). कारण: {{reason}}" : locale === "gu" ? "અપેક્ષિત {{expected}} {{unit}}, ગણતરી કરેલ {{counted}} {{unit}} (તફાવત {{diff}}). કારણ: {{reason}}" : "Expected {{expected}} {{unit}}, counted {{counted}} {{unit}} (diff {{diff}}). Reason: {{reason}}";
    return label.replace("{{expected}}", match[1]).replaceAll("{{unit}}", values[match[2]] ?? values[match[4]] ?? match[2]).replace("{{counted}}", match[3]).replace("{{diff}}", match[5]).replace("{{reason}}", match[6]);
  }
  match = source.match(/^Product not found or inactive: (.+)$/);
  if (match) {
    const label = locale === "hi" ? "उत्पाद नहीं मिला या निष्क्रिय है" : locale === "mr" ? "उत्पादन सापडले नाही किंवा निष्क्रिय आहे" : locale === "gu" ? "ઉત્પાદન મળ્યું નથી અથવા નિષ્ક્રિય છે" : "Product not found or inactive";
    return `${label}: ${match[1]}`;
  }
  match = source.match(/^(.+) is a raw material and cannot be sold directly$/);
  if (match) {
    const suffix = locale === "hi" ? "कच्चा माल है और सीधे बेचा नहीं जा सकता" : locale === "mr" ? "कच्चा माल आहे आणि थेट विकता येत नाही" : locale === "gu" ? "કાચો માલ છે અને સીધો વેચી શકાતો નથી" : "is a raw material and cannot be sold directly";
    return `${match[1]} ${suffix}`;
  }
  match = source.match(/^Product not found: (.+)$/);
  if (match) {
    const label = locale === "hi" ? "उत्पाद नहीं मिला" : locale === "mr" ? "उत्पादन सापडले नाही" : locale === "gu" ? "ઉત્પાદન મળ્યું નથી" : "Product not found";
    return `${label}: ${match[1]}`;
  }
  match = source.match(/^Repayment \((\d+) paise\) exceeds outstanding balance \((\d+) paise\)$/);
  if (match) {
    const template = locale === "hi" ? "भुगतान ({{amount}} पैसे) बकाया शेष ({{balance}} पैसे) से अधिक है" : locale === "mr" ? "परतफेड ({{amount}} पैसे) बाकी शिल्लक ({{balance}} पैसे) पेक्षा जास्त आहे" : locale === "gu" ? "ચુકવણી ({{amount}} પૈસા) બાકી બેલેન્સ ({{balance}} પૈસા) કરતાં વધુ છે" : "Repayment ({{amount}} paise) exceeds outstanding balance ({{balance}} paise)";
    return template.replace("{{amount}}", match[1]).replace("{{balance}}", match[2]);
  }
  match = source.match(/^Offline Mode — (.+)$/);
  if (match) return `${values["Offline Mode"] ?? "Offline Mode"} — ${match[1]}`;
  match = source.match(/^(\d+) pending transaction\(s\) saved locally$/);
  if (match) return `${match[1]} ${locale === "hi" ? "लंबित लेन-देन स्थानीय रूप से सहेजे गए" : locale === "mr" ? "प्रलंबित व्यवहार स्थानिकरित्या जतन" : locale === "gu" ? "બાકી વ્યવહારો સ્થાનિક રીતે સાચવાયા" : "pending transaction(s) saved locally"}`;
  match = source.match(/^(\d+) offline transaction\(s\) waiting to sync$/);
  if (match) return `${match[1]} ${locale === "hi" ? "ऑफलाइन लेन-देन सिंक होने की प्रतीक्षा में" : locale === "mr" ? "ऑफलाइन व्यवहार सिंक होण्याच्या प्रतीक्षेत" : locale === "gu" ? "ઑફલાઇન વ્યવહારો સિંક થવાની રાહમાં" : "offline transaction(s) waiting to sync"}`;
  match = source.match(/^Sale recorded: (.+)$/);
  if (match) return `${locale === "hi" ? "बिक्री दर्ज हुई" : locale === "mr" ? "विक्री नोंदली" : locale === "gu" ? "વેચાણ નોંધાયું" : "Sale recorded"}: ${match[1]}`;
  match = source.match(/^(.+) due$/);
  if (match) return `${match[1]} ${locale === "hi" ? "बाकी" : locale === "mr" ? "थकबाकी" : locale === "gu" ? "બાકી" : "due"}`;
  match = source.match(/^(.+) Due$/);
  if (match) return `${match[1]} ${locale === "hi" ? "बाकी" : locale === "mr" ? "थकबाकी" : locale === "gu" ? "બાકી" : "Due"}`;
  match = source.match(/^✓ Paid (.+)$/);
  if (match) return `✓ ${locale === "hi" ? "भुगतान" : locale === "mr" ? "भरले" : locale === "gu" ? "ચુકવ્યા" : "Paid"} ${match[1]}`;
  match = source.match(/^Sale recorded as Pending Approval \((.+)\)$/);
  if (match) return `${locale === "hi" ? "बिक्री अनुमोदन के लिए लंबित" : locale === "mr" ? "विक्री मंजुरीसाठी प्रलंबित" : locale === "gu" ? "વેચાણ મંજૂરી માટે બાકી" : "Sale recorded as Pending Approval"} (${match[1]})`;
  return null;
}

export function translateSource(source: string, locale: Locale): string {
  const trimmed = source.trim().replace(/\s+/g, " ");
  if (!trimmed) return source;
  const translated = messages[locale][trimmed] ?? translateDynamic(trimmed, locale) ?? trimmed;
  return preserveWhitespace(source, translated);
}

export function translateInterfaceMessage(source: string, locale: Locale): string {
  return translateSource(source, locale);
}

function shouldSkipText(node: Text) {
  const parent = node.parentElement;
  return !parent || ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"].includes(parent.tagName);
}

function translateDom(root: ParentNode, locale: Locale) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const textNode = node as Text;
    if (shouldSkipText(textNode)) continue;
    const source = textSources.get(textNode) ?? textNode.nodeValue ?? "";
    textSources.set(textNode, source);
    const next = translateSource(source, locale);
    if (textNode.nodeValue !== next) textNode.nodeValue = next;
    renderedTexts.set(textNode, next);
  }

  const elements = root instanceof Element ? [root, ...root.querySelectorAll("*")] : [...root.querySelectorAll("*")];
  for (const element of elements) {
    if (["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"].includes(element.tagName)) continue;
    let sources = attributeSources.get(element);
    if (!sources) {
      sources = new Map();
      attributeSources.set(element, sources);
    }
    for (const attribute of ["placeholder", "title", "aria-label"]) {
      const current = element.getAttribute(attribute);
      if (current === null) continue;
      const source = sources.get(attribute) ?? current;
      sources.set(attribute, source);
      const next = translateSource(source, locale);
      if (current !== next) element.setAttribute(attribute, next);
    }
  }
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, variables?: Record<string, string | number>) => string;
  enabled: boolean;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  setLocale: () => undefined,
  t: (key) => messages.en[key] ?? key,
  enabled: false,
});

export function I18nProvider({
  storageKey,
  enabled = true,
  children,
}: {
  storageKey?: string;
  enabled?: boolean;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    if (!enabled || !storageKey) return;
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(storageKey);
    } catch {
      return;
    }
    if (stored !== "en" && stored !== "hi" && stored !== "mr" && stored !== "gu") return;
    const timer = window.setTimeout(() => setLocaleState(stored), 0);
    return () => window.clearTimeout(timer);
  }, [enabled, storageKey]);

  useEffect(() => {
    document.documentElement.lang = locale;
    if (!enabled) return;

    const apply = (root: ParentNode = document.body) => translateDom(root, locale);
    apply();
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "characterData" && record.target.parentNode) {
          const textNode = record.target as Text;
          const current = textNode.nodeValue ?? "";
          const rendered = renderedTexts.get(textNode);
          if (rendered !== undefined && current !== rendered) textSources.set(textNode, current);
          apply(record.target.parentNode);
        }
        if (record.type === "attributes") {
          const element = record.target as Element;
          const attribute = record.attributeName;
          if (attribute) {
            const sources = attributeSources.get(element);
            const source = sources?.get(attribute);
            const current = element.getAttribute(attribute);
            if (source && current !== translateSource(source, locale)) sources?.set(attribute, current ?? "");
          }
          apply(element);
        }
        for (const added of record.addedNodes) {
          if (added.nodeType === Node.ELEMENT_NODE) apply(added as Element);
          else if (added.nodeType === Node.TEXT_NODE && added.parentNode) apply(added.parentNode);
        }
      }
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label"],
    });
    return () => observer.disconnect();
  }, [enabled, locale]);

  const value = useMemo<I18nContextValue>(() => ({
    locale,
    enabled,
    setLocale: (next) => {
      setLocaleState(next);
      if (enabled && storageKey) {
        try {
          window.localStorage.setItem(storageKey, next);
        } catch {
          // Keep the in-memory preference when storage is unavailable.
        }
      }
    },
    t: (key, variables) => {
      let result = messages[locale][key] ?? messages.en[key] ?? key;
      for (const [name, replacement] of Object.entries(variables ?? {})) {
        result = result.replaceAll(`{{${name}}}`, String(replacement));
      }
      return result;
    },
  }), [enabled, locale, storageKey]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  return useContext(I18nContext);
}
