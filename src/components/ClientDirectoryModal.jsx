import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  Building2,
  Phone,
  MapPin,
  Plus,
  FileSpreadsheet,
  Eye,
  Edit3,
  Copy,
  Trash2,
  Receipt,
  SlidersHorizontal,
  RotateCcw,
  Upload,
  Download,
  Filter,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { formatCurrency, formatVolume } from '../utils/formatters';
import DynamicClientForm from './DynamicClientForm';
import ClientDetailsModal from './ClientDetailsModal';
import ManageFieldsModal from './ManageFieldsModal';
import RecycleBinModal from './RecycleBinModal';
import ImportExportClientModal from './ImportExportClientModal';

export default function ClientDirectoryModal({
  isOpen,
  onClose,
  clients = [],
  deletedClients = [],
  schema,
  deliveries = [],
  selectedMonth,
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  onRestoreClient,
  onPermanentlyDeleteClient,
  onEmptyTrash,
  onDuplicateClient,
  onImportClients,
  onSaveSchema,
  onExportSingleClient,
  onOpenSheetPreview,
  onOpenInvoiceModal,
  showToast
}) {
  // Search, Filters & Sorting
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('name-asc');
  const [showFilters, setShowFilters] = useState(false);

  // Sub-modal states
  const [selectedClientForDetails, setSelectedClientForDetails] = useState(null);
  const [selectedClientForEdit, setSelectedClientForEdit] = useState(null);
  const [isAddingClient, setIsAddingClient] = useState(false);
  const [isManageFieldsOpen, setIsManageFieldsOpen] = useState(false);
  const [isRecycleBinOpen, setIsRecycleBinOpen] = useState(false);
  const [isImportExportOpen, setIsImportExportOpen] = useState(false);

  // Confirmation dialog state for direct list delete
  const [clientToDelete, setClientToDelete] = useState(null);

  // Extract unique categories for filter dropdown
  const uniqueCategories = useMemo(() => {
    const cats = new Set();
    clients.forEach((c) => {
      const cat = c.category || c.businessType;
      if (cat) cats.add(cat);
    });
    return Array.from(cats);
  }, [clients]);

  // Client deliveries aggregation
  const clientStatsMap = useMemo(() => {
    const map = {};
    clients.forEach((c) => {
      const clientDels = deliveries.filter(
        (d) => d.clientId === c.id || d.clientName?.toLowerCase() === c.name?.toLowerCase()
      );
      const liters = clientDels.reduce((sum, d) => sum + (Number(d.liters) || 0), 0);
      const amount = clientDels.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
      map[c.id] = { count: clientDels.length, liters, amount };
    });
    return map;
  }, [clients, deliveries]);

  // Filter and sort clients
  const filteredClients = useMemo(() => {
    return clients
      .filter((c) => {
        // Search across name, phone, address, contact person, GST, notes
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          c.name?.toLowerCase().includes(q) ||
          c.phone?.includes(q) ||
          c.contactPerson?.toLowerCase().includes(q) ||
          c.address?.toLowerCase().includes(q) ||
          c.gstNumber?.toLowerCase().includes(q) ||
          c.category?.toLowerCase().includes(q) ||
          c.businessType?.toLowerCase().includes(q);

        // Status filter
        const matchesStatus =
          statusFilter === 'ALL' || (c.clientStatus || 'Active') === statusFilter;

        // Priority filter
        const matchesPriority =
          priorityFilter === 'ALL' || (c.priority || 'Normal') === priorityFilter;

        // Category filter
        const matchesCategory =
          categoryFilter === 'ALL' ||
          c.category === categoryFilter ||
          c.businessType === categoryFilter;

        return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
      })
      .sort((a, b) => {
        const statsA = clientStatsMap[a.id] || { count: 0, liters: 0, amount: 0 };
        const statsB = clientStatsMap[b.id] || { count: 0, liters: 0, amount: 0 };

        switch (sortBy) {
          case 'name-asc':
            return a.name.localeCompare(b.name);
          case 'name-desc':
            return b.name.localeCompare(a.name);
          case 'billed-desc':
            return (statsB.amount || Number(b.totalAmount) || 0) - (statsA.amount || Number(a.totalAmount) || 0);
          case 'trips-desc':
            return statsB.count - statsA.count;
          case 'id-desc':
            return b.id.localeCompare(a.id);
          default:
            return 0;
        }
      });
  }, [clients, search, statusFilter, priorityFilter, categoryFilter, sortBy, clientStatsMap]);

  if (!isOpen) return null;

  // Calculate quick metrics
  const totalBilledAll = clients.reduce(
    (sum, c) => sum + (clientStatsMap[c.id]?.amount || Number(c.totalAmount) || 0),
    0
  );
  const totalActive = clients.filter((c) => (c.clientStatus || 'Active') === 'Active').length;
  const totalVip = clients.filter((c) => c.priority === 'VIP').length;

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1000 }}>
      <div
        className="modal-sheet"
        style={{
          maxWidth: 780,
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header" style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="brand-icon-box"
              style={{
                width: 36,
                height: 36,
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)'
              }}
            >
              <Building2 size={20} color="#fff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="modal-title" style={{ fontSize: '1.05rem' }}>
                  Client Directory & Accounts Hub
                </span>
                <span
                  style={{
                    fontSize: '0.65rem',
                    padding: '2px 7px',
                    borderRadius: 12,
                    background: 'rgba(56, 189, 248, 0.15)',
                    color: '#38bdf8',
                    fontWeight: 700
                  }}
                >
                  Dynamic V2
                </span>
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', gap: 8, marginTop: 2 }}>
                <span>{clients.length} Registered Water Clients</span>
                <span>•</span>
                <span style={{ color: '#10b981' }}>{totalActive} Active</span>
                <span>•</span>
                <span style={{ color: '#eab308' }}>{totalVip} VIP</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {/* Trash Bin Button with Badge */}
            <button
              className="btn-outline"
              style={{
                padding: '6px 10px',
                fontSize: '0.72rem',
                position: 'relative',
                color: deletedClients.length > 0 ? '#f87171' : 'var(--text-muted)'
              }}
              onClick={() => setIsRecycleBinOpen(true)}
              title="Open Client Recycle Bin"
            >
              <Trash2 size={14} />
              <span>Trash</span>
              {deletedClients.length > 0 && (
                <span
                  style={{
                    background: '#ef4444',
                    color: '#fff',
                    borderRadius: 10,
                    padding: '1px 5px',
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    marginLeft: 2
                  }}
                >
                  {deletedClients.length}
                </span>
              )}
            </button>

            <button className="icon-btn-ghost" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Action Bar: Manage Fields, Export/Import, Add Client */}
        <div
          style={{
            padding: '10px 18px',
            background: 'rgba(0, 0, 0, 0.25)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', gap: 6 }}>
            {/* Manage Fields / Customize Details Button */}
            <button
              className="btn-outline"
              style={{
                padding: '6px 12px',
                fontSize: '0.74rem',
                borderColor: 'rgba(56, 189, 248, 0.4)',
                color: '#38bdf8',
                background: 'rgba(56, 189, 248, 0.08)'
              }}
              onClick={() => setIsManageFieldsOpen(true)}
              title="Add custom fields, edit labels, reorder, or create custom sections"
            >
              <SlidersHorizontal size={13} />
              <span>Customize Details ({schema?.fields?.length || 0})</span>
            </button>

            {/* Export / Import Button */}
            <button
              className="btn-outline"
              style={{ padding: '6px 10px', fontSize: '0.74rem' }}
              onClick={() => setIsImportExportOpen(true)}
              title="Export all client records or import from CSV/Excel"
            >
              <FileSpreadsheet size={13} color="#10b981" />
              <span>Export / Import</span>
            </button>
          </div>

          {/* Add New Client Button */}
          <button
            className="btn-primary"
            style={{ padding: '7px 14px', fontSize: '0.76rem' }}
            onClick={() => setIsAddingClient(true)}
          >
            <Plus size={14} />
            <span>Add New Client</span>
          </button>
        </div>

        {/* Search, Filter & Sort Controls */}
        <div
          style={{
            padding: '12px 18px',
            background: 'rgba(255, 255, 255, 0.015)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10
          }}
        >
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div className="filter-search-box" style={{ flex: 1, margin: 0 }}>
              <Search size={15} color="var(--text-muted)" />
              <input
                type="text"
                className="search-input"
                placeholder="Search by client name, industry, contact, phone, GST..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              className="btn-outline"
              style={{
                padding: '6px 10px',
                fontSize: '0.74rem',
                borderColor: showFilters ? '#38bdf8' : 'var(--border-subtle)',
                color: showFilters ? '#38bdf8' : 'var(--text-muted)'
              }}
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter size={13} />
              <span>Filters</span>
            </button>

            {/* Sort Dropdown */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <select
                className="form-control"
                style={{
                  padding: '6px 10px',
                  fontSize: '0.74rem',
                  width: 'auto',
                  background: 'rgba(0, 0, 0, 0.3)',
                  borderColor: 'var(--border-subtle)'
                }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name-asc">Sort: Name (A to Z)</option>
                <option value="name-desc">Sort: Name (Z to A)</option>
                <option value="billed-desc">Sort: Highest Billed</option>
                <option value="trips-desc">Sort: Most Trips</option>
                <option value="id-desc">Sort: Newest Added</option>
              </select>
            </div>
          </div>

          {/* Collapsible Filter Bar */}
          {showFilters && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                padding: '8px 12px',
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: 8,
                border: '1px solid var(--border-subtle)'
              }}
            >
              {/* Status Filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Status:</span>
                <select
                  className="form-control"
                  style={{ padding: '3px 8px', fontSize: '0.7rem', width: 'auto' }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Lead">Lead</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Priority Filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Priority:</span>
                <select
                  className="form-control"
                  style={{ padding: '3px 8px', fontSize: '0.7rem', width: 'auto' }}
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="ALL">All Priorities</option>
                  <option value="VIP">VIP</option>
                  <option value="High">High</option>
                  <option value="Normal">Normal</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              {/* Category Filter */}
              {uniqueCategories.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Category:</span>
                  <select
                    className="form-control"
                    style={{ padding: '3px 8px', fontSize: '0.7rem', width: 'auto' }}
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="ALL">All Categories</option>
                    {uniqueCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(statusFilter !== 'ALL' || priorityFilter !== 'ALL' || categoryFilter !== 'ALL') && (
                <button
                  className="btn-outline"
                  style={{ padding: '2px 8px', fontSize: '0.68rem', color: '#f87171' }}
                  onClick={() => {
                    setStatusFilter('ALL');
                    setPriorityFilter('ALL');
                    setCategoryFilter('ALL');
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Delete Confirmation Alert Banner */}
        {clientToDelete && (
          <div
            style={{
              padding: '12px 18px',
              background: 'rgba(239, 68, 68, 0.15)',
              borderBottom: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12
            }}
          >
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f87171' }}>
                Move {clientToDelete.name} to Trash Bin?
              </div>
              <div style={{ fontSize: '0.68rem', color: '#cbd5e1' }}>
                You can restore this client and all their dynamic custom details from the Recycle Bin anytime.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="btn-outline"
                style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                onClick={() => setClientToDelete(null)}
              >
                Cancel
              </button>
              <button
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  padding: '4px 12px',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
                onClick={() => {
                  onDeleteClient(clientToDelete.id);
                  setClientToDelete(null);
                }}
              >
                Yes, Move to Trash
              </button>
            </div>
          </div>
        )}

        {/* Clients List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}>
          {filteredClients.length === 0 ? (
            <div
              style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: 'var(--text-muted)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10
              }}
            >
              <Building2 size={32} color="var(--text-muted)" />
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e2e8f0' }}>
                No clients match your filter criteria
              </div>
              <div style={{ fontSize: '0.74rem' }}>
                Try adjusting your search terms, changing the filters, or click "+ Add New Client".
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filteredClients.map((client) => {
                const stats = clientStatsMap[client.id] || { count: 0, liters: 0, amount: 0 };
                const isVip = client.priority === 'VIP';
                const status = client.clientStatus || 'Active';

                return (
                  <div
                    key={client.id}
                    style={{
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: isVip ? '1px solid rgba(234, 179, 8, 0.4)' : '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '12px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      transition: 'border-color 0.15s ease'
                    }}
                  >
                    {/* Top Row: Client Name, Category, Priority, Action Buttons */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 12
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700 }}>
                            {client.id}
                          </span>
                          <h4
                            style={{
                              fontSize: '0.9rem',
                              fontWeight: 700,
                              color: '#fff',
                              margin: 0,
                              cursor: 'pointer'
                            }}
                            onClick={() => setSelectedClientForDetails(client)}
                            title="Click to view full customizable details"
                          >
                            {client.name}
                          </h4>

                          <span className="badge badge-primary" style={{ fontSize: '0.62rem' }}>
                            {client.businessType || client.category || 'Client'}
                          </span>

                          {isVip && (
                            <span
                              style={{
                                fontSize: '0.62rem',
                                padding: '1px 6px',
                                borderRadius: 4,
                                background: 'rgba(234, 179, 8, 0.2)',
                                color: '#eab308',
                                fontWeight: 700,
                                border: '1px solid rgba(234, 179, 8, 0.4)'
                              }}
                            >
                              ★ VIP
                            </span>
                          )}

                          <span
                            style={{
                              fontSize: '0.62rem',
                              padding: '1px 6px',
                              borderRadius: 4,
                              background: status === 'Active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                              color: status === 'Active' ? '#10b981' : '#f59e0b',
                              fontWeight: 600
                            }}
                          >
                            ● {status}
                          </span>
                        </div>

                        {/* Contact info row */}
                        <div
                          style={{
                            fontSize: '0.7rem',
                            color: 'var(--text-muted)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '4px 10px',
                            marginTop: 4
                          }}
                        >
                          {client.contactPerson && (
                            <span>👤 {client.contactPerson}</span>
                          )}
                          {client.phone && (
                            <span>📞 {client.phone}</span>
                          )}
                          {client.address && (
                            <span>📍 {client.address}</span>
                          )}
                          {client.gstNumber && (
                            <span>🏛️ GST: {client.gstNumber}</span>
                          )}
                        </div>
                      </div>

                      {/* Right Action Icons */}
                      <div style={{ display: 'flex', gap: 4, flexShrink: 0, alignItems: 'center' }}>
                        {/* View Full Details Button */}
                        <button
                          className="btn-outline"
                          style={{
                            padding: '4px 8px',
                            fontSize: '0.68rem',
                            color: '#38bdf8',
                            borderColor: 'rgba(56, 189, 248, 0.3)'
                          }}
                          onClick={() => setSelectedClientForDetails(client)}
                          title="View all customizable details & documents"
                        >
                          <Eye size={12} />
                          <span>View</span>
                        </button>

                        {/* Edit Client Button */}
                        <button
                          className="btn-outline"
                          style={{ padding: '4px 8px', fontSize: '0.68rem' }}
                          onClick={() => setSelectedClientForEdit(client)}
                          title="Edit client information"
                        >
                          <Edit3 size={12} />
                          <span>Edit</span>
                        </button>

                        {/* Duplicate Button */}
                        <button
                          className="btn-outline"
                          style={{ padding: '4px 8px', fontSize: '0.68rem' }}
                          onClick={() => onDuplicateClient(client)}
                          title="Duplicate client record"
                        >
                          <Copy size={12} />
                        </button>

                        {/* Invoice Button */}
                        {onOpenInvoiceModal && (
                          <button
                            className="btn-outline"
                            style={{
                              padding: '4px 8px',
                              fontSize: '0.68rem',
                              color: '#38bdf8',
                              borderColor: 'rgba(14, 165, 233, 0.3)',
                              background: 'rgba(14, 165, 233, 0.1)'
                            }}
                            onClick={() => {
                              onOpenInvoiceModal(client.id);
                              onClose();
                            }}
                            title="View Official Sri Ganapathy Tax Invoice"
                          >
                            <Receipt size={12} />
                            <span>Invoice</span>
                          </button>
                        )}

                        {/* Excel Export Button */}
                        {onExportSingleClient && (
                          <button
                            className="btn-excel"
                            style={{ padding: '4px 8px', fontSize: '0.68rem' }}
                            onClick={() => onExportSingleClient(client)}
                            title="Export client Excel sheet"
                          >
                            <FileSpreadsheet size={12} />
                          </button>
                        )}

                        {/* Delete Button */}
                        <button
                          className="btn-outline"
                          style={{
                            padding: '4px 6px',
                            fontSize: '0.68rem',
                            color: '#f87171',
                            borderColor: 'rgba(239, 68, 68, 0.25)'
                          }}
                          onClick={() => setClientToDelete(client)}
                          title="Move to Recycle Bin"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Bottom Summary Bar */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'rgba(255, 255, 255, 0.025)',
                        padding: '5px 10px',
                        borderRadius: 6,
                        fontSize: '0.68rem',
                        color: 'var(--text-muted)'
                      }}
                    >
                      <div style={{ display: 'flex', gap: 10 }}>
                        <span>
                          Standard Rate: <strong style={{ color: '#38bdf8' }}>₹{client.defaultRate || '0.25'}/L</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Default Tanker: {formatVolume(client.defaultTankerSize || 12000)}
                        </span>
                      </div>

                      <div>
                        <span>
                          Delivery Logs: <strong style={{ color: '#fff' }}>{stats.count} trips</strong> ({formatVolume(stats.liters)} • {formatCurrency(stats.amount || Number(client.totalAmount) || 0)})
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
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

      {/* Sub-modal: Dynamic Add Client */}
      {isAddingClient && (
        <div className="modal-overlay" style={{ zIndex: 1200 }}>
          <div
            className="modal-sheet"
            style={{
              maxWidth: 680,
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="brand-icon-box" style={{ width: 28, height: 28 }}>
                  <Plus size={16} color="#fff" />
                </div>
                <div>
                  <div className="modal-title">Add New Client Account</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    Dynamic Form • {schema.fields.length} Configured Fields
                  </div>
                </div>
              </div>
              <button className="icon-btn-ghost" onClick={() => setIsAddingClient(false)}>
                <X size={18} />
              </button>
            </div>

            <DynamicClientForm
              schema={schema}
              isEditMode={false}
              onSubmit={(newRecord) => {
                const generatedId = `CLI-${String(clients.length + 1).padStart(3, '0')}`;
                onAddClient({
                  ...newRecord,
                  id: newRecord.id || generatedId,
                  createdAt: new Date().toISOString()
                });
                setIsAddingClient(false);
              }}
              onCancel={() => setIsAddingClient(false)}
              onOpenManageFields={() => {
                setIsAddingClient(false);
                setIsManageFieldsOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* Sub-modal: Dynamic Edit Client */}
      {selectedClientForEdit && (
        <div className="modal-overlay" style={{ zIndex: 1200 }}>
          <div
            className="modal-sheet"
            style={{
              maxWidth: 680,
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="brand-icon-box" style={{ width: 28, height: 28 }}>
                  <Edit3 size={16} color="#fff" />
                </div>
                <div>
                  <div className="modal-title">Edit Client: {selectedClientForEdit.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    ID: {selectedClientForEdit.id}
                  </div>
                </div>
              </div>
              <button className="icon-btn-ghost" onClick={() => setSelectedClientForEdit(null)}>
                <X size={18} />
              </button>
            </div>

            <DynamicClientForm
              schema={schema}
              initialValues={selectedClientForEdit}
              isEditMode={true}
              onSubmit={(updatedValues) => {
                onUpdateClient(selectedClientForEdit.id, updatedValues);
                setSelectedClientForEdit(null);
              }}
              onCancel={() => setSelectedClientForEdit(null)}
              onOpenManageFields={() => {
                setSelectedClientForEdit(null);
                setIsManageFieldsOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* Sub-modal: View Full Client Details */}
      {selectedClientForDetails && (
        <ClientDetailsModal
          isOpen={Boolean(selectedClientForDetails)}
          onClose={() => setSelectedClientForDetails(null)}
          client={selectedClientForDetails}
          schema={schema}
          deliveries={deliveries}
          onEditClient={(c) => {
            setSelectedClientForDetails(null);
            setSelectedClientForEdit(c);
          }}
          onDuplicateClient={(c) => {
            onDuplicateClient(c);
            setSelectedClientForDetails(null);
          }}
          onDeleteClient={(id) => {
            onDeleteClient(id);
            setSelectedClientForDetails(null);
          }}
          onOpenInvoiceModal={onOpenInvoiceModal}
          onExportSingleClient={onExportSingleClient}
        />
      )}

      {/* Sub-modal: Manage Custom Fields & Sections Builder */}
      {isManageFieldsOpen && (
        <ManageFieldsModal
          isOpen={isManageFieldsOpen}
          onClose={() => setIsManageFieldsOpen(false)}
          schema={schema}
          clients={clients}
          onSaveSchema={onSaveSchema}
        />
      )}

      {/* Sub-modal: Recycle Bin */}
      {isRecycleBinOpen && (
        <RecycleBinModal
          isOpen={isRecycleBinOpen}
          onClose={() => setIsRecycleBinOpen(false)}
          deletedClients={deletedClients}
          onRestoreClient={onRestoreClient}
          onPermanentlyDeleteClient={onPermanentlyDeleteClient}
          onEmptyTrash={onEmptyTrash}
        />
      )}

      {/* Sub-modal: Import / Export */}
      {isImportExportOpen && (
        <ImportExportClientModal
          isOpen={isImportExportOpen}
          onClose={() => setIsImportExportOpen(false)}
          clients={clients}
          schema={schema}
          onImportClients={onImportClients}
          showToast={showToast}
        />
      )}
    </div>
  );
}
