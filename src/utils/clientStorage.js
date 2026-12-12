// Storage & schema management for Dynamic Client Details
import { DEFAULT_SECTIONS, DEFAULT_FIELDS } from '../constants/clientSchema';

const SCHEMA_KEYS = {
  SECTIONS: 'aquaflow_client_sections_v2',
  FIELDS: 'aquaflow_client_fields_v2',
  DELETED_CLIENTS: 'aquaflow_deleted_clients_v2'
};

function safeGet(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    if (!val) return fallback;
    return JSON.parse(val);
  } catch (err) {
    console.error(`Error reading ${key} from storage:`, err);
    return fallback;
  }
}

function safeSet(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.error(`Error writing ${key} to storage:`, err);
  }
}

export function loadClientSchema() {
  const sections = safeGet(SCHEMA_KEYS.SECTIONS, DEFAULT_SECTIONS);
  const fields = safeGet(SCHEMA_KEYS.FIELDS, DEFAULT_FIELDS);
  return { sections, fields };
}

export function saveClientSchema(sections, fields) {
  safeSet(SCHEMA_KEYS.SECTIONS, sections);
  safeSet(SCHEMA_KEYS.FIELDS, fields);
}

export function loadDeletedClients() {
  return safeGet(SCHEMA_KEYS.DELETED_CLIENTS, []);
}

export function saveDeletedClients(deletedList) {
  safeSet(SCHEMA_KEYS.DELETED_CLIENTS, deletedList);
}

// Soft delete client: moves from active list to trash with deletedAt timestamp
export function softDeleteClient(clientId, clients, deletedClients) {
  const target = clients.find((c) => c.id === clientId);
  if (!target) return { updatedClients: clients, updatedDeleted: deletedClients };

  const updatedClients = clients.filter((c) => c.id !== clientId);
  const updatedDeleted = [
    { ...target, deletedAt: new Date().toISOString() },
    ...deletedClients
  ];

  saveDeletedClients(updatedDeleted);
  return { updatedClients, updatedDeleted };
}

// Restore client from trash
export function restoreDeletedClient(clientId, clients, deletedClients) {
  const target = deletedClients.find((c) => c.id === clientId);
  if (!target) return { updatedClients: clients, updatedDeleted: deletedClients };

  const { deletedAt, ...restored } = target;
  const updatedDeleted = deletedClients.filter((c) => c.id !== clientId);
  const updatedClients = [restored, ...clients];

  saveDeletedClients(updatedDeleted);
  return { updatedClients, updatedDeleted };
}

// Permanently delete client from trash
export function permanentlyDeleteClient(clientId, deletedClients) {
  const updatedDeleted = deletedClients.filter((c) => c.id !== clientId);
  saveDeletedClients(updatedDeleted);
  return updatedDeleted;
}

// Duplicate a client record
export function duplicateClientRecord(sourceClient, clients) {
  const newId = `CLI-${Date.now().toString().slice(-4)}`;
  const duplicate = {
    ...sourceClient,
    id: newId,
    name: `${sourceClient.name} (Copy)`,
    createdAt: new Date().toISOString()
  };
  return [duplicate, ...clients];
}

// Check how many clients have a value stored for a given field
export function checkFieldUsage(fieldId, clients) {
  let count = 0;
  clients.forEach((c) => {
    const val = c[fieldId];
    if (val !== undefined && val !== null && val !== '' && (Array.isArray(val) ? val.length > 0 : true)) {
      count++;
    }
  });
  return count;
}
