import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import {
  X,
  Download,
  Upload,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  AlertCircle,
  Table,
  Check,
  Building2,
  Info
} from 'lucide-react';

export default function ImportExportClientModal({
  isOpen,
  onClose,
  clients = [],
  schema,
  onImportClients,
  showToast
}) {
  const [activeTab, setActiveTab] = useState('export'); // 'export' | 'import'
  const [exportFormat, setExportFormat] = useState('xlsx'); // 'xlsx' | 'csv'
  const [includeMetadata, setIncludeMetadata] = useState(true);

  // Import states
  const [importedData, setImportedData] = useState([]);
  const [detectedColumns, setDetectedColumns] = useState([]);
  const [fileName, setFileName] = useState('');
  const [importMode, setImportMode] = useState('append'); // 'append' | 'merge'
  const [importError, setImportError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  // Dynamic field list
  const activeFields = schema.fields.sort((a, b) => (a.order || 0) - (b.order || 0));

  // Handle Export
  const handleExport = () => {
    try {
      const exportRows = clients.map((c) => {
        const row = {
          'Client ID': c.id,
          'Client Name': c.name || ''
        };

        activeFields.forEach((f) => {
          if (f.id === 'name') return; // already added
          const val = c[f.id];
          if (val === undefined || val === null) {
            row[f.label] = '';
          } else if (Array.isArray(val)) {
            row[f.label] = val.join(', ');
          } else if (typeof val === 'object' && val.name) {
            row[f.label] = val.name;
          } else {
            row[f.label] = val;
          }
        });

        if (includeMetadata) {
          row['Status'] = c.clientStatus || 'Active';
          row['Priority'] = c.priority || 'Normal';
        }

        return row;
      });

      const worksheet = XLSX.utils.json_to_sheet(exportRows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Client Directory');

      const dateStr = new Date().toISOString().split('T')[0];
      const filename = `Sri_Ganapathy_Client_Directory_${dateStr}.${exportFormat}`;

      XLSX.writeFile(workbook, filename, {
        bookType: exportFormat === 'csv' ? 'csv' : 'xlsx'
      });

      if (showToast) {
        showToast(`Successfully exported ${clients.length} clients to ${exportFormat.toUpperCase()}!`);
      }
      onClose();
    } catch (err) {
      console.error('Export failed:', err);
      setImportError('Failed to generate export file: ' + err.message);
    }
  };

  // Handle File Upload & Parse
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setImportError('');
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawJson = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (!rawJson || rawJson.length < 2) {
          setImportError('The uploaded file contains no data rows.');
          setIsProcessing(false);
          return;
        }

        const headers = rawJson[0].map((h) => String(h || '').trim());
        setDetectedColumns(headers);

        const rows = [];
        for (let i = 1; i < rawJson.length; i++) {
          const rowData = rawJson[i];
          if (!rowData || rowData.length === 0) continue;

          const rowObj = {};
          headers.forEach((header, colIdx) => {
            rowObj[header] = rowData[colIdx] !== undefined ? rowData[colIdx] : '';
          });
          rows.push(rowObj);
        }

        setImportedData(rows);
        setIsProcessing(false);
      } catch (err) {
        console.error('File parsing error:', err);
        setImportError('Could not parse file. Please upload a valid CSV or XLSX file.');
        setIsProcessing(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  // Confirm Import
  const handleConfirmImport = () => {
    if (importedData.length === 0) return;

    try {
      // Map columns to schema fields
      const processedClients = importedData.map((row, idx) => {
        const clientObj = {};

        // Find matching values for schema fields
        activeFields.forEach((field) => {
          const exactMatchKey = Object.keys(row).find(
            (k) =>
              k.toLowerCase() === field.label.toLowerCase() ||
              k.toLowerCase() === field.id.toLowerCase()
          );

          if (exactMatchKey && row[exactMatchKey] !== undefined) {
            let val = row[exactMatchKey];
            if (field.type === 'number' || field.type === 'currency') {
              val = Number(val) || 0;
            } else if (field.type === 'multiselect' && typeof val === 'string') {
              val = val.split(',').map((s) => s.trim()).filter(Boolean);
            } else if (field.type === 'checkbox' || field.type === 'toggle') {
              val = val === true || val === 'true' || val === '1' || val === 'Yes';
            }
            clientObj[field.id] = val;
          }
        });

        // Ensure name
        const nameKey = Object.keys(row).find(
          (k) =>
            k.toLowerCase().includes('client') ||
            k.toLowerCase().includes('company') ||
            k.toLowerCase().includes('name')
        );
        if (!clientObj.name && nameKey) {
          clientObj.name = String(row[nameKey]).trim();
        }

        // ID handling
        const idKey = Object.keys(row).find((k) => k.toLowerCase() === 'client id' || k.toLowerCase() === 'id');
        const existingId = idKey ? String(row[idKey]).trim() : null;

        if (existingId && importMode === 'merge') {
          clientObj.id = existingId;
        } else {
          clientObj.id = `CLI-${Date.now().toString().slice(-4)}${idx + 1}`;
        }

        // Defaults
        if (!clientObj.clientStatus) clientObj.clientStatus = 'Active';
        if (!clientObj.category && clientObj.businessType) clientObj.category = clientObj.businessType;

        return clientObj;
      }).filter((c) => c.name);

      if (processedClients.length === 0) {
        setImportError('No valid client records with names found.');
        return;
      }

      onImportClients(processedClients, importMode);
      if (showToast) {
        showToast(`Successfully imported ${processedClients.length} clients!`);
      }
      onClose();
    } catch (err) {
      console.error('Import processing error:', err);
      setImportError('Failed to import clients: ' + err.message);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div
        className="modal-sheet"
        style={{ maxWidth: 660, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header" style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="brand-icon-box"
              style={{
                width: 32,
                height: 32,
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
              }}
            >
              <FileSpreadsheet size={18} color="#fff" />
            </div>
            <div>
              <div className="modal-title" style={{ fontSize: '0.98rem' }}>
                Import / Export Client Records
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Transfer client directories with dynamic custom fields
              </div>
            </div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            borderBottom: '1px solid var(--border-subtle)',
            background: 'rgba(0, 0, 0, 0.2)'
          }}
        >
          <button
            onClick={() => setActiveTab('export')}
            style={{
              flex: 1,
              padding: '10px 16px',
              fontSize: '0.78rem',
              fontWeight: 600,
              background: activeTab === 'export' ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
              color: activeTab === 'export' ? '#38bdf8' : 'var(--text-muted)',
              border: 'none',
              borderBottom: activeTab === 'export' ? '2px solid #38bdf8' : '2px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6
            }}
          >
            <Download size={14} />
            <span>Export Clients ({clients.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('import')}
            style={{
              flex: 1,
              padding: '10px 16px',
              fontSize: '0.78rem',
              fontWeight: 600,
              background: activeTab === 'import' ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
              color: activeTab === 'import' ? '#38bdf8' : 'var(--text-muted)',
              border: 'none',
              borderBottom: activeTab === 'import' ? '2px solid #38bdf8' : '2px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6
            }}
          >
            <Upload size={14} />
            <span>Import from CSV / Excel</span>
          </button>
        </div>

        {/* Content Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '18px' }}>
          {activeTab === 'export' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: 14
                }}
              >
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff', marginBottom: 6 }}>
                  Choose Export Format
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <label
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: exportFormat === 'xlsx' ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                      background: exportFormat === 'xlsx' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(0, 0, 0, 0.2)',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="radio"
                      name="exportFormat"
                      value="xlsx"
                      checked={exportFormat === 'xlsx'}
                      onChange={() => setExportFormat('xlsx')}
                    />
                    <div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>
                        Microsoft Excel (.xlsx)
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        Recommended for multi-column worksheets
                      </div>
                    </div>
                  </label>

                  <label
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: exportFormat === 'csv' ? '1px solid #38bdf8' : '1px solid var(--border-subtle)',
                      background: exportFormat === 'csv' ? 'rgba(56, 189, 248, 0.1)' : 'rgba(0, 0, 0, 0.2)',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="radio"
                      name="exportFormat"
                      value="csv"
                      checked={exportFormat === 'csv'}
                      onChange={() => setExportFormat('csv')}
                    />
                    <div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>
                        Comma Separated (.csv)
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        Standard lightweight text file
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Fields to be included */}
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: 14
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff' }}>
                    Columns Included in Export ({activeFields.length})
                  </span>
                  <span style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 600 }}>
                    All Dynamic Custom Fields Included
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 160, overflowY: 'auto' }}>
                  <span style={{ fontSize: '0.68rem', padding: '3px 8px', borderRadius: 4, background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
                    Client ID
                  </span>
                  {activeFields.map((f) => (
                    <span
                      key={f.id}
                      style={{
                        fontSize: '0.68rem',
                        padding: '3px 8px',
                        borderRadius: 4,
                        background: 'rgba(255, 255, 255, 0.05)',
                        color: '#e2e8f0'
                      }}
                    >
                      {f.label}
                    </span>
                  ))}
                </div>
              </div>

              <button
                className="btn-primary"
                style={{ padding: '10px 16px', fontSize: '0.82rem', justifyContent: 'center' }}
                onClick={handleExport}
              >
                <Download size={16} />
                <span>Export {clients.length} Clients Now ({exportFormat.toUpperCase()})</span>
              </button>
            </div>
          ) : (
            /* Import Tab */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Dropzone */}
              <div
                style={{
                  border: '2px dashed var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px 16px',
                  textAlign: 'center',
                  background: 'rgba(0, 0, 0, 0.2)',
                  cursor: 'pointer'
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    background: 'rgba(56, 189, 248, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 10px',
                    color: '#38bdf8'
                  }}
                >
                  <Upload size={22} />
                </div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#fff' }}>
                  {fileName ? fileName : 'Click to select Excel (.xlsx) or CSV file'}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Files will be parsed automatically and matched with your schema fields
                </div>
              </div>

              {importError && (
                <div
                  style={{
                    padding: '8px 12px',
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: 6,
                    color: '#f87171',
                    fontSize: '0.74rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  <AlertCircle size={14} />
                  <span>{importError}</span>
                </div>
              )}

              {/* Preview Section */}
              {importedData.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#10b981' }}>
                      ✓ Found {importedData.length} client rows ready to import
                    </span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <label style={{ fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: 4, color: '#cbd5e1' }}>
                        <input
                          type="radio"
                          name="importMode"
                          value="append"
                          checked={importMode === 'append'}
                          onChange={() => setImportMode('append')}
                        />
                        Append as New
                      </label>
                      <label style={{ fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: 4, color: '#cbd5e1' }}>
                        <input
                          type="radio"
                          name="importMode"
                          value="merge"
                          checked={importMode === 'merge'}
                          onChange={() => setImportMode('merge')}
                        />
                        Merge & Update
                      </label>
                    </div>
                  </div>

                  {/* Mini Preview Table */}
                  <div
                    style={{
                      maxHeight: 180,
                      overflow: 'auto',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 6,
                      background: 'rgba(0, 0, 0, 0.3)'
                    }}
                  >
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.68rem', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: 'rgba(255, 255, 255, 0.05)', color: '#94a3b8' }}>
                          {detectedColumns.slice(0, 5).map((col, idx) => (
                            <th key={idx} style={{ padding: '6px 8px', borderBottom: '1px solid var(--border-subtle)' }}>
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {importedData.slice(0, 5).map((row, rIdx) => (
                          <tr key={rIdx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            {detectedColumns.slice(0, 5).map((col, cIdx) => (
                              <td key={cIdx} style={{ padding: '6px 8px', color: '#e2e8f0', whiteSpace: 'nowrap' }}>
                                {String(row[col] || '')}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    className="btn-primary"
                    style={{ padding: '10px 16px', fontSize: '0.82rem', justifyContent: 'center' }}
                    onClick={handleConfirmImport}
                  >
                    <CheckCircle2 size={16} />
                    <span>Confirm & Import {importedData.length} Clients</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ padding: '12px 18px' }}>
          <button className="btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
