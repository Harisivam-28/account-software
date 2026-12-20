import React, { useState, useEffect, useCallback } from 'react';
import DeviceFrame from './components/DeviceFrame';
import TopHeader from './components/TopHeader';
import BottomNav from './components/BottomNav';
import DashboardTab from './components/DashboardTab';
import WaterSupplyTab from './components/WaterSupplyTab';
import TransportTab from './components/TransportTab';
import DriverPayrollTab from './components/DriverPayrollTab';
import ExcelCenterTab from './components/ExcelCenterTab';

import DeliveryModal from './components/DeliveryModal';
import ClientDirectoryModal from './components/ClientDirectoryModal';
import ClientSheetPreviewModal from './components/ClientSheetPreviewModal';
import OfficialInvoiceModal from './components/OfficialInvoiceModal';
import CompanyProfileModal from './components/CompanyProfileModal';
import FuelModal from './components/FuelModal';
import MaintenanceModal from './components/MaintenanceModal';
import PayrollModal from './components/PayrollModal';
import DriverAdvanceModal from './components/DriverAdvanceModal';
import SalarySlipModal from './components/SalarySlipModal';
import QuickActionModal from './components/QuickActionModal';
import Toast from './components/Toast';

import {
  loadAllData,
  saveAllData,
  resetToDemoData,
  exportBackupJSON,
  importBackupJSON
} from './utils/storage';

import {
  exportMasterClientsWorkbook,
  exportSingleClientWorkbook,
  exportTransportExpensesWorkbook,
  exportPayrollWorkbook,
  exportProfitLossWorkbook
} from './utils/excelExporter';

import {
  loadClientSchema,
  saveClientSchema,
  loadDeletedClients,
  saveDeletedClients,
  softDeleteClient,
  restoreDeletedClient,
  permanentlyDeleteClient,
  duplicateClientRecord
} from './utils/clientStorage';

import { openWhatsAppChat, formatWaterOrderWhatsAppMessage } from './utils/whatsapp';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentMonth, setCurrentMonth] = useState('2026-10');

  // Application Data State
  const [clients, setClients] = useState([]);
  const [lorries, setLorries] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [fuelExpenses, setFuelExpenses] = useState([]);
  const [maintenanceExpenses, setMaintenanceExpenses] = useState([]);
  const [payrollRecords, setPayrollRecords] = useState([]);
  const [driverAdvances, setDriverAdvances] = useState([]);

  // Dynamic Client Details Schema & Recycle Bin State
  const [clientSchema, setClientSchema] = useState(() => loadClientSchema());
  const [deletedClients, setDeletedClients] = useState(() => loadDeletedClients());

  // Theme Management (Defaults to 'light')
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('aquaflow_theme') || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('aquaflow_theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      return next;
    });
  };

  // Modals
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [isClientDirectoryOpen, setIsClientDirectoryOpen] = useState(false);
  const [isSheetPreviewOpen, setIsSheetPreviewOpen] = useState(false);
  const [previewClientId, setPreviewClientId] = useState('');
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isCompanyProfileOpen, setIsCompanyProfileOpen] = useState(false);
  const [isFuelModalOpen, setIsFuelModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [isPayrollModalOpen, setIsPayrollModalOpen] = useState(false);
  const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
  const [isSalarySlipOpen, setIsSalarySlipOpen] = useState(false);
  const [salarySlipData, setSalarySlipData] = useState({ record: null, driver: null });

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Load Initial Data on Mount
  useEffect(() => {
    const data = loadAllData();
    setClients(data.clients || []);
    setLorries(data.lorries || []);
    setDrivers(data.drivers || []);
    setDeliveries(data.deliveries || []);
    setFuelExpenses(data.fuelExpenses || []);
    setMaintenanceExpenses(data.maintenanceExpenses || []);
    setPayrollRecords(data.payrollRecords || []);
    setDriverAdvances(data.driverAdvances || []);
  }, []);

  // Save changes to storage whenever datasets change
  const persist = (updated) => {
    saveAllData({
      clients: updated.clients ?? clients,
      lorries: updated.lorries ?? lorries,
      drivers: updated.drivers ?? drivers,
      deliveries: updated.deliveries ?? deliveries,
      fuelExpenses: updated.fuelExpenses ?? fuelExpenses,
      maintenanceExpenses: updated.maintenanceExpenses ?? maintenanceExpenses,
      payrollRecords: updated.payrollRecords ?? payrollRecords,
      driverAdvances: updated.driverAdvances ?? driverAdvances
    });
  };

  // ----------------------------------------------------------------
  // Handlers for Data Mutations
  // ----------------------------------------------------------------
  const handleAddDelivery = (newDelivery) => {
    const updatedDeliveries = [newDelivery, ...deliveries];
    setDeliveries(updatedDeliveries);
    persist({ deliveries: updatedDeliveries });

    const client = clients.find((c) => c.id === newDelivery.clientId);
    const clientName = client ? client.name : 'Client';
    addToast(`Invoice Saved Successfully (${clientName})`, 'success');

    const requiredWaterLiters =
      (Number(newDelivery.volumeLiters) || 0) * (Number(newDelivery.loads) || 1);
    const waResult = openWhatsAppChat(
      formatWaterOrderWhatsAppMessage({
        companyName: clientName,
        requiredWaterLiters
      })
    );

    if (waResult.ok) {
      addToast('WhatsApp Message Sent Successfully', 'success');
    } else {
      addToast(`WhatsApp Sending Failed: ${waResult.reason}`, 'error');
    }
  };

  const handleSaveSchema = (updatedSections, updatedFields) => {
    setClientSchema({ sections: updatedSections, fields: updatedFields });
    saveClientSchema(updatedSections, updatedFields);
    addToast('Dynamic custom fields & schema configuration saved!', 'success');
  };

  const handleAddClient = (newClient) => {
    const updated = [newClient, ...clients];
    setClients(updated);
    persist({ clients: updated });
    addToast(`Client [${newClient.name}] registered with dedicated invoice ledger!`, 'success');
  };

  const handleUpdateClient = (clientId, updatedValues) => {
    const updated = clients.map((c) =>
      c.id === clientId ? { ...c, ...updatedValues } : c
    );
    setClients(updated);
    persist({ clients: updated });
    addToast(`Updated [${updatedValues.name || 'client'}] details successfully!`, 'success');
  };

  const handleDeleteClient = (clientId) => {
    const { updatedClients, updatedDeleted } = softDeleteClient(clientId, clients, deletedClients);
    setClients(updatedClients);
    setDeletedClients(updatedDeleted);
    persist({ clients: updatedClients });
    addToast('Client moved to Recycle Bin. You can restore them anytime.', 'info');
  };

  const handleRestoreClient = (clientId) => {
    const { updatedClients, updatedDeleted } = restoreDeletedClient(clientId, clients, deletedClients);
    setClients(updatedClients);
    setDeletedClients(updatedDeleted);
    persist({ clients: updatedClients });
    addToast('Client restored to active directory!', 'success');
  };

  const handlePermanentlyDeleteClient = (clientId) => {
    const updatedDeleted = permanentlyDeleteClient(clientId, deletedClients);
    setDeletedClients(updatedDeleted);
    addToast('Client permanently deleted from database.', 'info');
  };

  const handleEmptyTrash = () => {
    saveDeletedClients([]);
    setDeletedClients([]);
    addToast('Client Recycle Bin emptied.', 'info');
  };

  const handleDuplicateClient = (client) => {
    const updated = duplicateClientRecord(client, clients);
    setClients(updated);
    persist({ clients: updated });
    addToast(`Duplicated client: ${client.name} (Copy)`, 'success');
  };

  const handleImportClients = (importedList, mode) => {
    let updated;
    if (mode === 'merge') {
      const existingMap = new Map(clients.map((c) => [c.id, c]));
      importedList.forEach((inc) => {
        existingMap.set(inc.id, { ...(existingMap.get(inc.id) || {}), ...inc });
      });
      updated = Array.from(existingMap.values());
    } else {
      updated = [...importedList, ...clients];
    }
    setClients(updated);
    persist({ clients: updated });
    addToast(`Imported ${importedList.length} clients into directory!`, 'success');
  };

  const handleAddFuel = (newFuel) => {
    const updatedFuel = [newFuel, ...fuelExpenses];
    setFuelExpenses(updatedFuel);

    // Update lorry current odometer
    const updatedLorries = lorries.map((l) =>
      l.id === newFuel.lorryId ? { ...l, currentOdometer: newFuel.odometer } : l
    );
    setLorries(updatedLorries);

    persist({ fuelExpenses: updatedFuel, lorries: updatedLorries });
    addToast('Diesel fuel consumption entry logged!', 'success');
  };

  const handleAddMaintenance = (newMnt) => {
    const updatedMnt = [newMnt, ...maintenanceExpenses];
    setMaintenanceExpenses(updatedMnt);
    persist({ maintenanceExpenses: updatedMnt });
    addToast('Lorry maintenance repair record logged!', 'success');
  };

  const handleAddPayroll = (newPayroll) => {
    const updated = [newPayroll, ...payrollRecords];
    setPayrollRecords(updated);
    persist({ payrollRecords: updated });
    addToast('Driver salary disbursement confirmed!', 'success');
  };

  const handleAddAdvance = (newAdvance) => {
    const updated = [newAdvance, ...driverAdvances];
    setDriverAdvances(updated);
    persist({ driverAdvances: updated });
    addToast('Mid-month driver advance recorded!', 'info');
  };

  const handleResetData = () => {
    const fresh = resetToDemoData();
    setClients(fresh.clients);
    setLorries(fresh.lorries);
    setDrivers(fresh.drivers);
    setDeliveries(fresh.deliveries);
    setFuelExpenses(fresh.fuelExpenses);
    setMaintenanceExpenses(fresh.maintenanceExpenses);
    setPayrollRecords(fresh.payrollRecords);
    setDriverAdvances(fresh.driverAdvances);
    addToast('Reset to Sri Ganapathy Water Suppliers dataset!', 'info');
  };

  const handleBackupData = () => {
    exportBackupJSON();
    addToast('Backup JSON downloaded successfully!', 'info');
  };

  const handleImportData = async (file) => {
    try {
      const data = await importBackupJSON(file);
      setClients(data.clients || []);
      setLorries(data.lorries || []);
      setDrivers(data.drivers || []);
      setDeliveries(data.deliveries || []);
      setFuelExpenses(data.fuelExpenses || []);
      setMaintenanceExpenses(data.maintenanceExpenses || []);
      setPayrollRecords(data.payrollRecords || []);
      setDriverAdvances(data.driverAdvances || []);
      addToast('Backup restored successfully!', 'success');
    } catch (err) {
      addToast('Failed to import backup: ' + err.message, 'error');
    }
  };

  // ----------------------------------------------------------------
  // Excel Export Handlers
  // ----------------------------------------------------------------
  const handleExportMasterExcel = () => {
    const filename = exportMasterClientsWorkbook(
      deliveries,
      clients,
      lorries,
      drivers,
      currentMonth
    );
    addToast(`Exported Sri Ganapathy Master Excel: ${filename}`, 'success');
  };

  const handleExportSingleClient = (client) => {
    if (!client) return;
    const filename = exportSingleClientWorkbook(
      client,
      deliveries,
      lorries,
      drivers,
      currentMonth
    );
    addToast(`Exported [${client.name}] Invoice Sheet: ${filename}`, 'success');
  };

  const handleExportTransportExcel = () => {
    const filename = exportTransportExpensesWorkbook(
      fuelExpenses,
      maintenanceExpenses,
      lorries,
      drivers,
      currentMonth
    );
    addToast(`Exported Fleet Transport Excel: ${filename}`, 'success');
  };

  const handleExportPayrollExcel = () => {
    const filename = exportPayrollWorkbook(
      payrollRecords,
      driverAdvances,
      drivers,
      currentMonth
    );
    addToast(`Exported Driver Payroll Excel: ${filename}`, 'success');
  };

  const handleExportPnLExcel = (summaryData) => {
    let sData = summaryData;
    if (!sData) {
      const mDels = currentMonth === 'all' ? deliveries : deliveries.filter((d) => d.date.startsWith(currentMonth));
      const mFuel = currentMonth === 'all' ? fuelExpenses : fuelExpenses.filter((f) => f.date.startsWith(currentMonth));
      const mMnt = currentMonth === 'all' ? maintenanceExpenses : maintenanceExpenses.filter((m) => m.date.startsWith(currentMonth));
      const mPay = currentMonth === 'all' ? payrollRecords : payrollRecords.filter((p) => p.month === currentMonth);

      const rev = mDels.reduce((s, d) => s + (Number(d.totalAmount) || 0), 0);
      const coll = mDels.filter((d) => d.paymentStatus === 'Paid').reduce((s, d) => s + (Number(d.totalAmount) || 0), 0);
      const lit = mDels.reduce((s, d) => s + (Number(d.volumeLiters) || 0), 0);
      const fuelCost = mFuel.reduce((s, f) => s + (Number(f.totalCost) || 0), 0);
      const fuelLit = mFuel.reduce((s, f) => s + (Number(f.liters) || 0), 0);
      const mntCost = mMnt.reduce((s, m) => s + (Number(m.cost) || 0), 0);
      const payCost = mPay.reduce((s, p) => s + (Number(p.amountPaid || p.netPayable) || 0), 0);
      const totalExp = fuelCost + mntCost + payCost;
      const net = rev - totalExp;

      sData = {
        revenue: rev,
        collectedRevenue: coll,
        pendingReceivables: rev - coll,
        totalLiters: lit,
        deliveriesCount: mDels.length,
        fuelExpense: fuelCost,
        totalFuelLiters: fuelLit,
        maintenanceExpense: mntCost,
        payrollExpense: payCost,
        totalExpenses: totalExp,
        netProfit: net,
        profitMargin: rev > 0 ? ((net / rev) * 100).toFixed(1) : 0
      };
    }

    const filename = exportProfitLossWorkbook(sData, currentMonth);
    addToast(`Exported Financial P&L Statement: ${filename}`, 'success');
  };

  const handleOpenSheetPreview = (clientId) => {
    if (clientId) setPreviewClientId(clientId);
    setIsSheetPreviewOpen(true);
  };

  const handleOpenInvoiceModal = (clientId) => {
    if (clientId) setPreviewClientId(clientId);
    setIsInvoiceModalOpen(true);
  };

  const handleOpenSalarySlip = (record, driver) => {
    setSalarySlipData({ record, driver });
    setIsSalarySlipOpen(true);
  };

  return (
    <DeviceFrame
      activeTab={activeTab}
      currentMonth={currentMonth}
      onMonthChange={setCurrentMonth}
      onExportAllExcel={handleExportMasterExcel}
      theme={theme}
      onToggleTheme={handleToggleTheme}
    >
      {/* Toast Alert Component */}
      <Toast toasts={toasts} onDismiss={dismissToast} />

      {/* Top Application Header */}
      <TopHeader
        activeTab={activeTab}
        currentMonth={currentMonth}
        onMonthChange={setCurrentMonth}
        onExportMasterExcel={handleExportMasterExcel}
        onResetData={handleResetData}
        onBackupData={handleBackupData}
        onImportData={handleImportData}
        onOpenCompanyProfile={() => setIsCompanyProfileOpen(true)}
        onOpenInvoiceModal={() => setIsInvoiceModalOpen(true)}
        onOpenClientDirectory={() => setIsClientDirectoryOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Tab Screen Content */}
      {activeTab === 'dashboard' && (
        <DashboardTab
          deliveries={deliveries}
          fuelExpenses={fuelExpenses}
          maintenanceExpenses={maintenanceExpenses}
          payrollRecords={payrollRecords}
          clients={clients}
          lorries={lorries}
          drivers={drivers}
          selectedMonth={currentMonth}
          onOpenDeliveryModal={() => setIsDeliveryModalOpen(true)}
          onOpenFuelModal={() => setIsFuelModalOpen(true)}
          onOpenPayrollModal={() => setIsPayrollModalOpen(true)}
          onExportPnLExcel={handleExportPnLExcel}
          onNavigateTab={setActiveTab}
        />
      )}

      {activeTab === 'water' && (
        <WaterSupplyTab
          deliveries={deliveries}
          clients={clients}
          lorries={lorries}
          drivers={drivers}
          selectedMonth={currentMonth}
          onOpenDeliveryModal={() => setIsDeliveryModalOpen(true)}
          onOpenClientDirectory={() => setIsClientDirectoryOpen(true)}
          onOpenSheetPreview={handleOpenSheetPreview}
          onOpenInvoiceModal={handleOpenInvoiceModal}
          onExportMasterExcel={handleExportMasterExcel}
          onExportSingleClient={handleExportSingleClient}
        />
      )}

      {activeTab === 'transport' && (
        <TransportTab
          lorries={lorries}
          drivers={drivers}
          fuelExpenses={fuelExpenses}
          maintenanceExpenses={maintenanceExpenses}
          selectedMonth={currentMonth}
          onOpenFuelModal={() => setIsFuelModalOpen(true)}
          onOpenMaintenanceModal={() => setIsMaintenanceModalOpen(true)}
          onExportTransportExcel={handleExportTransportExcel}
        />
      )}

      {activeTab === 'payroll' && (
        <DriverPayrollTab
          drivers={drivers}
          lorries={lorries}
          deliveries={deliveries}
          payrollRecords={payrollRecords}
          driverAdvances={driverAdvances}
          selectedMonth={currentMonth}
          onOpenPayrollModal={() => setIsPayrollModalOpen(true)}
          onOpenAdvanceModal={() => setIsAdvanceModalOpen(true)}
          onOpenSalarySlip={handleOpenSalarySlip}
          onExportPayrollExcel={handleExportPayrollExcel}
        />
      )}

      {activeTab === 'excel' && (
        <ExcelCenterTab
          clients={clients}
          deliveries={deliveries}
          lorries={lorries}
          drivers={drivers}
          fuelExpenses={fuelExpenses}
          maintenanceExpenses={maintenanceExpenses}
          payrollRecords={payrollRecords}
          selectedMonth={currentMonth}
          onExportMasterExcel={handleExportMasterExcel}
          onExportSingleClient={handleExportSingleClient}
          onExportTransportExcel={handleExportTransportExcel}
          onExportPayrollExcel={handleExportPayrollExcel}
          onExportPnLExcel={handleExportPnLExcel}
          onOpenSheetPreview={handleOpenSheetPreview}
        />
      )}

      {/* Floating Speed Dial Action Button */}
      <QuickActionModal
        onOpenDelivery={() => setIsDeliveryModalOpen(true)}
        onOpenFuel={() => setIsFuelModalOpen(true)}
        onOpenMaintenance={() => setIsMaintenanceModalOpen(true)}
        onOpenPayroll={() => setIsPayrollModalOpen(true)}
      />

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={{
          deliveries: deliveries.filter(
            (d) => !currentMonth || currentMonth === 'all' || d.date.startsWith(currentMonth)
          ).length,
          lorries: lorries.length,
          drivers: drivers.length
        }}
      />

      {/* Modals */}
      <DeliveryModal
        isOpen={isDeliveryModalOpen}
        onClose={() => setIsDeliveryModalOpen(false)}
        onSave={handleAddDelivery}
        clients={clients}
        lorries={lorries}
        drivers={drivers}
      />

      <ClientDirectoryModal
        isOpen={isClientDirectoryOpen}
        onClose={() => setIsClientDirectoryOpen(false)}
        clients={clients}
        deletedClients={deletedClients}
        schema={clientSchema}
        deliveries={deliveries}
        selectedMonth={currentMonth}
        onAddClient={handleAddClient}
        onUpdateClient={handleUpdateClient}
        onDeleteClient={handleDeleteClient}
        onRestoreClient={handleRestoreClient}
        onPermanentlyDeleteClient={handlePermanentlyDeleteClient}
        onEmptyTrash={handleEmptyTrash}
        onDuplicateClient={handleDuplicateClient}
        onImportClients={handleImportClients}
        onSaveSchema={handleSaveSchema}
        onExportSingleClient={handleExportSingleClient}
        onOpenSheetPreview={handleOpenSheetPreview}
        onOpenInvoiceModal={handleOpenInvoiceModal}
        showToast={addToast}
      />

      <ClientSheetPreviewModal
        isOpen={isSheetPreviewOpen}
        onClose={() => setIsSheetPreviewOpen(false)}
        initialClientId={previewClientId}
        clients={clients}
        deliveries={deliveries}
        lorries={lorries}
        drivers={drivers}
        selectedMonth={currentMonth}
        onExportSingleClient={handleExportSingleClient}
      />

      {/* Official Sri Ganapathy Water Suppliers Tax Invoice Modal */}
      <OfficialInvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        initialClientId={previewClientId}
        clients={clients}
        deliveries={deliveries}
        selectedMonth={currentMonth}
        onExportSingleClient={handleExportSingleClient}
        showToast={addToast}
      />

      {/* Registered Company Profile Modal */}
      <CompanyProfileModal
        isOpen={isCompanyProfileOpen}
        onClose={() => setIsCompanyProfileOpen(false)}
        onOpenInvoiceModal={() => setIsInvoiceModalOpen(true)}
      />

      <FuelModal
        isOpen={isFuelModalOpen}
        onClose={() => setIsFuelModalOpen(false)}
        onSave={handleAddFuel}
        lorries={lorries}
        drivers={drivers}
      />

      <MaintenanceModal
        isOpen={isMaintenanceModalOpen}
        onClose={() => setIsMaintenanceModalOpen(false)}
        onSave={handleAddMaintenance}
        lorries={lorries}
      />

      <PayrollModal
        isOpen={isPayrollModalOpen}
        onClose={() => setIsPayrollModalOpen(false)}
        onSave={handleAddPayroll}
        drivers={drivers}
        deliveries={deliveries}
        selectedMonth={currentMonth}
      />

      <DriverAdvanceModal
        isOpen={isAdvanceModalOpen}
        onClose={() => setIsAdvanceModalOpen(false)}
        onSave={handleAddAdvance}
        drivers={drivers}
      />

      <SalarySlipModal
        isOpen={isSalarySlipOpen}
        onClose={() => setIsSalarySlipOpen(false)}
        payrollRecord={salarySlipData.record}
        driver={salarySlipData.driver}
      />
    </DeviceFrame>
  );
}
