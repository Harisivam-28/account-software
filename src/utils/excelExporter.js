// Excel Generation and Routing Utility using SheetJS (xlsx)
// Formatted according to the official SRI GANAPATHY WATER SUPPLIERS invoice template
import * as XLSX from 'xlsx';
import { COMPANY_PROFILE } from '../constants/companyProfile';

// Helper to sanitize sheet names for Excel (max 31 chars, no invalid characters)
function sanitizeSheetName(name, index) {
  let clean = name.replace(/[:\\/?*\[\]]/g, '').trim();
  if (clean.length > 27) {
    clean = clean.substring(0, 27);
  }
  return clean || `Client_${index + 1}`;
}

export function exportMasterClientsWorkbook(deliveries, clients, lorries, drivers, selectedMonth) {
  const wb = XLSX.utils.book_new();

  // Filter deliveries by selected month if provided (e.g. '2026-10')
  const monthFilteredDeliveries = selectedMonth && selectedMonth !== 'all'
    ? deliveries.filter(d => d.date.startsWith(selectedMonth))
    : deliveries;

  const monthLabel = selectedMonth === 'all' ? 'All Time' : selectedMonth;

  // -------------------------------------------------------------
  // SHEET 1: Master Executive Overview
  // -------------------------------------------------------------
  const overviewRows = [
    ['INVOICE SUMMARY REGISTER'],
    [COMPANY_PROFILE.name],
    [`${COMPANY_PROFILE.addressLine1} ${COMPANY_PROFILE.addressLine2}`],
    [`MOB NO: ${COMPANY_PROFILE.phoneDisplay} | GST NO: ${COMPANY_PROFILE.gstin}`],
    [`BANK: ${COMPANY_PROFILE.bank.bankName} | A/C: ${COMPANY_PROFILE.bank.accountNo} | IFSC: ${COMPANY_PROFILE.bank.ifsc}`],
    [`Billing Period: ${monthLabel}`, '', '', '', '', '', '', '', `Generated: ${new Date().toLocaleDateString()}`],
    [''],
    [
      'S NO',
      'CLIENT ID',
      'COMPANY',
      'UNIT / SITE',
      'SECTOR',
      'LOADS (TRIPS)',
      'TOTAL QUANTITY (L)',
      'SUBTOTAL (INR)',
      'CGST 2.5% (INR)',
      'SGST 2.5% (INR)',
      'GRAND TOTAL (INR)',
      'PAID (INR)',
      'BALANCE DUE (INR)',
      'STATUS'
    ]
  ];

  let grandTotalLoads = 0;
  let grandTotalQuantity = 0;
  let grandSubtotal = 0;
  let grandCGST = 0;
  let grandSGST = 0;
  let grandTotalAmount = 0;
  let grandPaid = 0;
  let grandBalance = 0;

  clients.forEach((client, idx) => {
    const clientDeliveries = monthFilteredDeliveries.filter(d => d.clientId === client.id);
    const totalLoads = clientDeliveries.reduce((sum, d) => sum + (Number(d.loads) || 1), 0);
    const totalQty = clientDeliveries.reduce((sum, d) => sum + (Number(d.volumeLiters) || 0), 0);
    const subtotal = clientDeliveries.reduce((sum, d) => sum + (Number(d.totalAmount) || 0), 0);
    const cgst = Math.round(subtotal * (COMPANY_PROFILE.taxRates.cgst / 100));
    const sgst = Math.round(subtotal * (COMPANY_PROFILE.taxRates.sgst / 100));
    const grand = subtotal + cgst + sgst;
    const paid = clientDeliveries
      .filter(d => d.paymentStatus === 'Paid')
      .reduce((sum, d) => sum + (Number(d.totalAmount) || 0) * 1.05, 0);
    const balance = Math.max(0, grand - Math.round(paid));

    grandTotalLoads += totalLoads;
    grandTotalQuantity += totalQty;
    grandSubtotal += subtotal;
    grandCGST += cgst;
    grandSGST += sgst;
    grandTotalAmount += grand;
    grandPaid += Math.round(paid);
    grandBalance += balance;

    overviewRows.push([
      idx + 1,
      client.id,
      client.name,
      client.unit || client.address,
      client.category,
      totalLoads,
      totalQty,
      subtotal,
      cgst,
      sgst,
      grand,
      Math.round(paid),
      balance,
      balance === 0 && clientDeliveries.length > 0 ? 'Fully Paid' : (balance > 0 ? 'Pending' : 'No Trips')
    ]);
  });

  // Grand total row
  overviewRows.push(['']);
  overviewRows.push([
    'TOTAL',
    '',
    'GRAND TOTAL ALL CLIENTS',
    '',
    '',
    grandTotalLoads,
    grandTotalQuantity,
    grandSubtotal,
    grandCGST,
    grandSGST,
    grandTotalAmount,
    grandPaid,
    grandBalance,
    grandBalance === 0 ? 'All Settled' : 'Action Required'
  ]);

  const overviewSheet = XLSX.utils.aoa_to_sheet(overviewRows);
  overviewSheet['!cols'] = [
    { wch: 6 },
    { wch: 10 },
    { wch: 38 },
    { wch: 25 },
    { wch: 16 },
    { wch: 14 },
    { wch: 20 },
    { wch: 18 },
    { wch: 16 },
    { wch: 16 },
    { wch: 20 },
    { wch: 16 },
    { wch: 18 },
    { wch: 14 }
  ];
  XLSX.utils.book_append_sheet(wb, overviewSheet, 'Summary Overview');

  // -------------------------------------------------------------
  // SHEETS 2 TO N: Dedicated Individual Official Sheet for Every Client
  // Matching the SRI GANAPATHY WATER SUPPLIERS Invoice Template
  // -------------------------------------------------------------
  const usedSheetNames = new Set(['Summary Overview']);

  clients.forEach((client, cIdx) => {
    let rawSheetName = sanitizeSheetName(client.name, cIdx);
    let sheetName = rawSheetName;
    let counter = 1;
    while (usedSheetNames.has(sheetName)) {
      sheetName = `${rawSheetName.substring(0, 25)}_${counter++}`;
    }
    usedSheetNames.add(sheetName);

    const clientDeliveries = monthFilteredDeliveries.filter(d => d.clientId === client.id);

    // Header exactly as per the uploaded invoice format
    const invoiceNo = `SGW-${(client.id.replace('CLI-', '')) || '01'}-${selectedMonth.replace('-', '')}`;
    const poNumber = client.defaultPo || `PO-${selectedMonth.replace('-', '')}-${cIdx + 101}`;

    const clientRows = [
      ['INVOICE'],
      [COMPANY_PROFILE.name],
      [COMPANY_PROFILE.addressLine1],
      [COMPANY_PROFILE.addressLine2],
      [`MOB NO:${COMPANY_PROFILE.phoneDisplay},GST NO:${COMPANY_PROFILE.gstin}`],
      [`BILL TO: ${client.name}`, '', '', '', `DATE: ${new Date().toLocaleDateString('en-GB')}`],
      [`UNIT: ${client.unit || client.address}`, '', '', '', `INVOICE NO: ${invoiceNo}`],
      ['', '', '', '', `PO NO: ${poNumber}`],
      [''],
      [
        'S NO',
        'COMPANY',
        'DATE',
        'PRODUCT',
        'QUANTITY',
        'LOADS',
        'PRICE'
      ]
    ];

    let subtotalPrice = 0;
    let totalLoadsCount = 0;
    let totalQuantity = 0;

    if (clientDeliveries.length === 0) {
      clientRows.push([
        1,
        client.name,
        new Date().toLocaleDateString('en-GB'),
        client.waterCategory || 'Commercial Water Supply',
        0,
        0,
        0
      ]);
    } else {
      clientDeliveries.forEach((del, dIdx) => {
        const loads = Number(del.loads) || 1;
        const qty = Number(del.volumeLiters) || 0;
        const price = Number(del.totalAmount) || 0;

        subtotalPrice += price;
        totalLoadsCount += loads;
        totalQuantity += qty;

        clientRows.push([
          dIdx + 1,
          client.name,
          del.date,
          del.waterCategory,
          `${qty.toLocaleString()} L`,
          loads,
          price
        ]);
      });
    }

    const cgst = Math.round(subtotalPrice * (COMPANY_PROFILE.taxRates.cgst / 100));
    const sgst = Math.round(subtotalPrice * (COMPANY_PROFILE.taxRates.sgst / 100));
    const igst = 0;
    const grandTotal = subtotalPrice + cgst + sgst + igst;

    const paidAmount = clientDeliveries
      .filter(d => d.paymentStatus === 'Paid')
      .reduce((sum, d) => sum + (Number(d.totalAmount) || 0) * 1.05, 0);
    const balanceDue = Math.max(0, grandTotal - Math.round(paidAmount));

    // Summary block matching template exactly
    clientRows.push(['']);
    clientRows.push([
      `BALANCE: INR ${balanceDue.toLocaleString()}`,
      '',
      '',
      '',
      '',
      'TOTAL',
      subtotalPrice
    ]);
    clientRows.push([
      `BANK A/C NAME:${COMPANY_PROFILE.bank.accountName}`,
      '',
      '',
      '',
      '',
      'CGST(2.5%)',
      cgst
    ]);
    clientRows.push([
      `BANK NAME:${COMPANY_PROFILE.bank.bankName}`,
      '',
      '',
      '',
      '',
      'SGST(2.5%)',
      sgst
    ]);
    clientRows.push([
      `BANK A/C NO:${COMPANY_PROFILE.bank.accountNo}`,
      '',
      '',
      '',
      '',
      'IGST(2.5%)',
      igst
    ]);
    clientRows.push([
      `IFSC CODE:${COMPANY_PROFILE.bank.ifsc}`,
      '',
      '',
      '',
      '',
      'GRAND TOTAL',
      grandTotal
    ]);

    const clientSheet = XLSX.utils.aoa_to_sheet(clientRows);
    clientSheet['!cols'] = [
      { wch: 8 },
      { wch: 38 },
      { wch: 14 },
      { wch: 36 },
      { wch: 18 },
      { wch: 12 },
      { wch: 18 }
    ];
    XLSX.utils.book_append_sheet(wb, clientSheet, sheetName);
  });

  // Write and trigger download
  const filename = `Sri_Ganapathy_Water_All_Clients_${monthLabel.replace(/\s+/g, '_')}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

// Export single client statement workbook matching official invoice format
export function exportSingleClientWorkbook(client, deliveries, lorries, drivers, selectedMonth) {
  const wb = XLSX.utils.book_new();
  const monthFiltered = selectedMonth && selectedMonth !== 'all'
    ? deliveries.filter(d => d.clientId === client.id && d.date.startsWith(selectedMonth))
    : deliveries.filter(d => d.clientId === client.id);

  const monthLabel = selectedMonth === 'all' ? 'All Time' : selectedMonth;
  const invoiceNo = `SGW-${(client.id.replace('CLI-', '')) || '01'}-${selectedMonth.replace('-', '')}`;
  const poNumber = client.defaultPo || `PO-${selectedMonth.replace('-', '')}-401`;

  const rows = [
    ['INVOICE'],
    [COMPANY_PROFILE.name],
    [COMPANY_PROFILE.addressLine1],
    [COMPANY_PROFILE.addressLine2],
    [`MOB NO:${COMPANY_PROFILE.phoneDisplay},GST NO:${COMPANY_PROFILE.gstin}`],
    [`BILL TO: ${client.name}`, '', '', '', `DATE: ${new Date().toLocaleDateString('en-GB')}`],
    [`UNIT: ${client.unit || client.address}`, '', '', '', `INVOICE NO: ${invoiceNo}`],
    ['', '', '', '', `PO NO: ${poNumber}`],
    [''],
    [
      'S NO',
      'COMPANY',
      'DATE',
      'PRODUCT',
      'QUANTITY',
      'LOADS',
      'PRICE'
    ]
  ];

  let subtotalPrice = 0;
  let totalLoadsCount = 0;
  let totalQuantity = 0;

  if (monthFiltered.length === 0) {
    rows.push([
      1,
      client.name,
      new Date().toLocaleDateString('en-GB'),
      client.waterCategory || 'Commercial Water Supply',
      '0 L',
      0,
      0
    ]);
  } else {
    monthFiltered.forEach((del, dIdx) => {
      const loads = Number(del.loads) || 1;
      const qty = Number(del.volumeLiters) || 0;
      const price = Number(del.totalAmount) || 0;

      subtotalPrice += price;
      totalLoadsCount += loads;
      totalQuantity += qty;

      rows.push([
        dIdx + 1,
        client.name,
        del.date,
        del.waterCategory,
        `${qty.toLocaleString()} L`,
        loads,
        price
      ]);
    });
  }

  const cgst = Math.round(subtotalPrice * (COMPANY_PROFILE.taxRates.cgst / 100));
  const sgst = Math.round(subtotalPrice * (COMPANY_PROFILE.taxRates.sgst / 100));
  const igst = 0;
  const grandTotal = subtotalPrice + cgst + sgst + igst;

  const paidAmount = monthFiltered
    .filter(d => d.paymentStatus === 'Paid')
    .reduce((sum, d) => sum + (Number(d.totalAmount) || 0) * 1.05, 0);
  const balanceDue = Math.max(0, grandTotal - Math.round(paidAmount));

  rows.push(['']);
  rows.push([
    `BALANCE: INR ${balanceDue.toLocaleString()}`,
    '',
    '',
    '',
    '',
    'TOTAL',
    subtotalPrice
  ]);
  rows.push([
    `BANK A/C NAME:${COMPANY_PROFILE.bank.accountName}`,
    '',
    '',
    '',
    '',
    'CGST(2.5%)',
    cgst
  ]);
  rows.push([
    `BANK NAME:${COMPANY_PROFILE.bank.bankName}`,
    '',
    '',
    '',
    '',
    'SGST(2.5%)',
    sgst
  ]);
  rows.push([
    `BANK A/C NO:${COMPANY_PROFILE.bank.accountNo}`,
    '',
    '',
    '',
    '',
    'IGST(2.5%)',
    igst
  ]);
  rows.push([
    `IFSC CODE:${COMPANY_PROFILE.bank.ifsc}`,
    '',
    '',
    '',
    '',
    'GRAND TOTAL',
    grandTotal
  ]);

  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet['!cols'] = [
    { wch: 8 },
    { wch: 38 },
    { wch: 14 },
    { wch: 36 },
    { wch: 18 },
    { wch: 12 },
    { wch: 18 }
  ];

  XLSX.utils.book_append_sheet(wb, sheet, 'INVOICE');
  const filename = `Invoice_${client.name.replace(/[^a-zA-Z0-9]/g, '_')}_${monthLabel}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

// Export Transport & Fleet Expenses Excel
export function exportTransportExpensesWorkbook(fuelExpenses, maintenanceExpenses, lorries, drivers, selectedMonth) {
  const wb = XLSX.utils.book_new();
  const monthLabel = selectedMonth === 'all' ? 'All Time' : selectedMonth;

  const filteredFuel = selectedMonth && selectedMonth !== 'all'
    ? fuelExpenses.filter(f => f.date.startsWith(selectedMonth))
    : fuelExpenses;

  const filteredMnt = selectedMonth && selectedMonth !== 'all'
    ? maintenanceExpenses.filter(m => m.date.startsWith(selectedMonth))
    : maintenanceExpenses;

  // Sheet 1: Fuel Logs
  const fuelRows = [
    [`${COMPANY_PROFILE.name} - DIESEL & FUEL CONSUMPTION LOG`],
    [`${COMPANY_PROFILE.addressLine1} ${COMPANY_PROFILE.addressLine2} | GSTIN: ${COMPANY_PROFILE.gstin}`],
    [`Period: ${monthLabel}`, '', `Exported: ${new Date().toLocaleDateString()}`],
    [''],
    ['ENTRY ID', 'DATE', 'LORRY REG NO', 'DRIVER IN-CHARGE', 'DIESEL LITERS', 'PRICE / LITER', 'TOTAL FUEL COST (INR)', 'ODOMETER READING', 'FUEL STATION / PUMP', 'RECEIPT NO', 'NOTES']
  ];

  let totalFuelLiters = 0;
  let totalFuelCost = 0;

  filteredFuel.forEach(f => {
    const lorry = lorries.find(l => l.id === f.lorryId) || { vehicleNumber: f.lorryId };
    const driver = drivers.find(d => d.id === f.driverId) || { name: f.driverId || '-' };
    totalFuelLiters += Number(f.liters) || 0;
    totalFuelCost += Number(f.totalCost) || 0;

    fuelRows.push([
      f.id,
      f.date,
      lorry.vehicleNumber,
      driver.name,
      f.liters,
      f.ratePerLiter,
      f.totalCost,
      f.odometer,
      f.fuelStation,
      f.receiptNo,
      f.notes || ''
    ]);
  });

  fuelRows.push(['']);
  fuelRows.push(['TOTAL', '', '', '', totalFuelLiters.toFixed(1), '', totalFuelCost.toFixed(2), '', '', '', '']);

  const fuelSheet = XLSX.utils.aoa_to_sheet(fuelRows);
  fuelSheet['!cols'] = [
    { wch: 12 },
    { wch: 14 },
    { wch: 18 },
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
    { wch: 20 },
    { wch: 18 },
    { wch: 30 },
    { wch: 16 },
    { wch: 25 }
  ];
  XLSX.utils.book_append_sheet(wb, fuelSheet, 'Fuel Logs');

  // Sheet 2: Maintenance Logs
  const mntRows = [
    [`${COMPANY_PROFILE.name} - LORRY REPAIR & MAINTENANCE REGISTER`],
    [`Period: ${monthLabel}`, '', `Exported: ${new Date().toLocaleDateString()}`],
    [''],
    ['ENTRY ID', 'DATE', 'LORRY REG NO', 'SERVICE / REPAIR CATEGORY', 'COST (INR)', 'WORKSHOP / GARAGE', 'INVOICE NO', 'DOWNTIME (HRS)', 'SERVICE DETAILS']
  ];

  let totalMntCost = 0;
  filteredMnt.forEach(m => {
    const lorry = lorries.find(l => l.id === m.lorryId) || { vehicleNumber: m.lorryId };
    totalMntCost += Number(m.cost) || 0;

    mntRows.push([
      m.id,
      m.date,
      lorry.vehicleNumber,
      m.serviceType,
      m.cost,
      m.garageName,
      m.invoiceNo,
      m.downtimeHours || 0,
      m.notes || ''
    ]);
  });

  mntRows.push(['']);
  mntRows.push(['TOTAL MAINTENANCE COST', '', '', '', totalMntCost, '', '', '', '']);

  const mntSheet = XLSX.utils.aoa_to_sheet(mntRows);
  mntSheet['!cols'] = [
    { wch: 12 },
    { wch: 14 },
    { wch: 18 },
    { wch: 34 },
    { wch: 16 },
    { wch: 32 },
    { wch: 18 },
    { wch: 16 },
    { wch: 45 }
  ];
  XLSX.utils.book_append_sheet(wb, mntSheet, 'Maintenance Logs');

  const filename = `Sri_Ganapathy_Transport_Expenses_${monthLabel.replace(/\s+/g, '_')}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

// Export Driver Payroll Excel
export function exportPayrollWorkbook(payrollRecords, driverAdvances, drivers, selectedMonth) {
  const wb = XLSX.utils.book_new();
  const monthLabel = selectedMonth === 'all' ? 'All Time' : selectedMonth;

  const filteredPayroll = selectedMonth && selectedMonth !== 'all'
    ? payrollRecords.filter(p => p.month === selectedMonth)
    : payrollRecords;

  const payrollRows = [
    [`${COMPANY_PROFILE.name} - DRIVER PAYROLL REGISTER`],
    [`${COMPANY_PROFILE.addressLine1} ${COMPANY_PROFILE.addressLine2}`],
    [`Pay Period: ${monthLabel}`, '', `Exported: ${new Date().toLocaleDateString()}`],
    [''],
    [
      'DISBURSEMENT ID',
      'DRIVER NAME',
      'LICENSE NO',
      'ASSIGNED LORRY',
      'BASE SALARY (INR)',
      'TRIPS COMPLETED',
      'DAILY BATA (INR)',
      'BONUS / INCENTIVES (INR)',
      'ADVANCE DEDUCTIONS (INR)',
      'NET DISBURSED (INR)',
      'DISBURSEMENT DATE',
      'PAYMENT MODE',
      'TRANSACTION REF ID',
      'STATUS'
    ]
  ];

  let totalBase = 0;
  let totalBata = 0;
  let totalBonus = 0;
  let totalDeductions = 0;
  let totalNet = 0;

  filteredPayroll.forEach(p => {
    const driver = drivers.find(d => d.id === p.driverId) || { name: p.driverId, licenseNumber: '-', assignedLorryId: '-' };
    totalBase += Number(p.baseSalary) || 0;
    totalBata += Number(p.tripBataEarned) || 0;
    totalBonus += Number(p.bonus) || 0;
    totalDeductions += Number(p.advanceDeduction) || 0;
    totalNet += Number(p.amountPaid || p.netPayable) || 0;

    payrollRows.push([
      p.id,
      driver.name,
      driver.licenseNumber,
      driver.assignedLorryId,
      p.baseSalary,
      p.tripsCompleted,
      p.tripBataEarned,
      p.bonus,
      p.advanceDeduction,
      p.amountPaid || p.netPayable,
      p.disbursementDate,
      p.paymentMode,
      p.referenceId,
      p.status
    ]);
  });

  payrollRows.push(['']);
  payrollRows.push([
    'TOTALS',
    '',
    '',
    '',
    totalBase,
    '',
    totalBata,
    totalBonus,
    totalDeductions,
    totalNet,
    '',
    '',
    '',
    ''
  ]);

  const payrollSheet = XLSX.utils.aoa_to_sheet(payrollRows);
  payrollSheet['!cols'] = [
    { wch: 16 },
    { wch: 20 },
    { wch: 22 },
    { wch: 16 },
    { wch: 18 },
    { wch: 16 },
    { wch: 30 },
    { wch: 22 },
    { wch: 24 },
    { wch: 20 },
    { wch: 18 },
    { wch: 20 },
    { wch: 24 },
    { wch: 14 }
  ];
  XLSX.utils.book_append_sheet(wb, payrollSheet, 'Driver Payroll');

  const filename = `Sri_Ganapathy_Driver_Payroll_${monthLabel.replace(/\s+/g, '_')}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

// Export Complete Profit & Loss Financial Statement
export function exportProfitLossWorkbook(summaryData, selectedMonth) {
  const wb = XLSX.utils.book_new();
  const monthLabel = selectedMonth === 'all' ? 'All Time' : selectedMonth;

  const rows = [
    [`${COMPANY_PROFILE.name} - MONTHLY PROFIT & LOSS STATEMENT`],
    [`${COMPANY_PROFILE.addressLine1} ${COMPANY_PROFILE.addressLine2}`],
    [`GSTIN: ${COMPANY_PROFILE.gstin} | Bank: ${COMPANY_PROFILE.bank.bankName} (A/C: ${COMPANY_PROFILE.bank.accountNo})`],
    [`Accounting Period: ${monthLabel}`, '', `Exported: ${new Date().toLocaleDateString()}`],
    [''],
    ['CATEGORY / ACCOUNT HEAD', 'AMOUNT (INR)', '% OF REVENUE', 'NOTES'],
    [''],
    ['1. INTAKE (REVENUE)', '', '', ''],
    ['   Gross Client Water Supply Revenue', summaryData.revenue, '100.00%', `From ${summaryData.deliveriesCount} deliveries across clients`],
    ['   Total Water Volume Supplied', `${summaryData.totalLiters.toLocaleString()} Liters`, '-', 'Avg Rate: INR ' + (summaryData.revenue / (summaryData.totalLiters || 1)).toFixed(3) + ' / L'],
    ['   Net Client Intake Received', summaryData.collectedRevenue, ((summaryData.collectedRevenue / (summaryData.revenue || 1)) * 100).toFixed(1) + '%', 'Payments settled to date'],
    ['   Client Outstanding Receivables', summaryData.pendingReceivables, ((summaryData.pendingReceivables / (summaryData.revenue || 1)) * 100).toFixed(1) + '%', 'Pending collection'],
    [''],
    ['2. OUTTAKE (OPERATING EXPENSES)', '', '', ''],
    ['   Transport: Fleet Diesel & Fuel Cost', summaryData.fuelExpense, ((summaryData.fuelExpense / (summaryData.revenue || 1)) * 100).toFixed(2) + '%', `${summaryData.totalFuelLiters.toFixed(1)} L consumed`],
    ['   Transport: Lorry Maintenance & Repairs', summaryData.maintenanceExpense, ((summaryData.maintenanceExpense / (summaryData.revenue || 1)) * 100).toFixed(2) + '%', 'Preventive service, tires, valves'],
    ['   Staff: Driver Payroll & Trip Allowances', summaryData.payrollExpense, ((summaryData.payrollExpense / (summaryData.revenue || 1)) * 100).toFixed(2) + '%', 'Base salaries + trip bata disbursed'],
    ['   TOTAL OPERATIONAL OUTTAKE', summaryData.totalExpenses, ((summaryData.totalExpenses / (summaryData.revenue || 1)) * 100).toFixed(2) + '%', 'Combined operating costs'],
    [''],
    ['3. NET FINANCIAL RESULTS', '', '', ''],
    [
      summaryData.netProfit >= 0 ? '   NET OPERATING PROFIT' : '   NET OPERATING LOSS',
      summaryData.netProfit,
      summaryData.profitMargin + '%',
      summaryData.netProfit >= 0 ? 'Healthy Operating Margin' : 'Operating Deficit'
    ],
    [''],
    ['4. EXECUTIVE SIGN-OFF & CERTIFICATION'],
    [`Authorized Signatory for ${COMPANY_PROFILE.name}: ________________________`],
    [`Managing Partner / Proprietor: ________________________`],
    ['Date: _______________', '', 'Official Company Seal: _______________']
  ];

  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet['!cols'] = [
    { wch: 45 },
    { wch: 22 },
    { wch: 18 },
    { wch: 45 }
  ];

  XLSX.utils.book_append_sheet(wb, sheet, 'P&L Statement');
  const filename = `Sri_Ganapathy_PnL_${monthLabel.replace(/\s+/g, '_')}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}
