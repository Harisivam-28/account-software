// Storage utility for local persistence and state management
import {
  INITIAL_CLIENTS,
  INITIAL_LORRIES,
  INITIAL_DRIVERS,
  INITIAL_DELIVERIES,
  INITIAL_FUEL_EXPENSES,
  INITIAL_MAINTENANCE_EXPENSES,
  INITIAL_PAYROLL_RECORDS,
  INITIAL_DRIVER_ADVANCES
} from '../constants/initialData';

const STORAGE_KEYS = {
  CLIENTS: 'aquaflow_clients_v1',
  LORRIES: 'aquaflow_lorries_v1',
  DRIVERS: 'aquaflow_drivers_v1',
  DELIVERIES: 'aquaflow_deliveries_v1',
  FUEL_EXPENSES: 'aquaflow_fuel_expenses_v1',
  MAINTENANCE_EXPENSES: 'aquaflow_maintenance_v1',
  PAYROLL: 'aquaflow_payroll_v1',
  ADVANCES: 'aquaflow_advances_v1'
};

function safeGet(key, fallback) {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    return JSON.parse(item);
  } catch (err) {
    console.error(`Error loading from localStorage for key ${key}`, err);
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error saving to localStorage for key ${key}`, err);
  }
}

export function loadAllData() {
  return {
    clients: safeGet(STORAGE_KEYS.CLIENTS, INITIAL_CLIENTS),
    lorries: safeGet(STORAGE_KEYS.LORRIES, INITIAL_LORRIES),
    drivers: safeGet(STORAGE_KEYS.DRIVERS, INITIAL_DRIVERS),
    deliveries: safeGet(STORAGE_KEYS.DELIVERIES, INITIAL_DELIVERIES),
    fuelExpenses: safeGet(STORAGE_KEYS.FUEL_EXPENSES, INITIAL_FUEL_EXPENSES),
    maintenanceExpenses: safeGet(STORAGE_KEYS.MAINTENANCE_EXPENSES, INITIAL_MAINTENANCE_EXPENSES),
    payrollRecords: safeGet(STORAGE_KEYS.PAYROLL, INITIAL_PAYROLL_RECORDS),
    driverAdvances: safeGet(STORAGE_KEYS.ADVANCES, INITIAL_DRIVER_ADVANCES)
  };
}

export function saveAllData(data) {
  if (data.clients) safeSet(STORAGE_KEYS.CLIENTS, data.clients);
  if (data.lorries) safeSet(STORAGE_KEYS.LORRIES, data.lorries);
  if (data.drivers) safeSet(STORAGE_KEYS.DRIVERS, data.drivers);
  if (data.deliveries) safeSet(STORAGE_KEYS.DELIVERIES, data.deliveries);
  if (data.fuelExpenses) safeSet(STORAGE_KEYS.FUEL_EXPENSES, data.fuelExpenses);
  if (data.maintenanceExpenses) safeSet(STORAGE_KEYS.MAINTENANCE_EXPENSES, data.maintenanceExpenses);
  if (data.payrollRecords) safeSet(STORAGE_KEYS.PAYROLL, data.payrollRecords);
  if (data.driverAdvances) safeSet(STORAGE_KEYS.ADVANCES, data.driverAdvances);
}

export function resetToDemoData() {
  localStorage.clear();
  safeSet(STORAGE_KEYS.CLIENTS, INITIAL_CLIENTS);
  safeSet(STORAGE_KEYS.LORRIES, INITIAL_LORRIES);
  safeSet(STORAGE_KEYS.DRIVERS, INITIAL_DRIVERS);
  safeSet(STORAGE_KEYS.DELIVERIES, INITIAL_DELIVERIES);
  safeSet(STORAGE_KEYS.FUEL_EXPENSES, INITIAL_FUEL_EXPENSES);
  safeSet(STORAGE_KEYS.MAINTENANCE_EXPENSES, INITIAL_MAINTENANCE_EXPENSES);
  safeSet(STORAGE_KEYS.PAYROLL, INITIAL_PAYROLL_RECORDS);
  safeSet(STORAGE_KEYS.ADVANCES, INITIAL_DRIVER_ADVANCES);
  return loadAllData();
}

export function exportBackupJSON() {
  const data = loadAllData();
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AquaFlow_Backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importBackupJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (parsed.clients && parsed.deliveries) {
          saveAllData(parsed);
          resolve(parsed);
        } else {
          reject(new Error('Invalid backup file format'));
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
