import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  Settings,
  FolderPlus,
  Check,
  AlertTriangle,
  Layers,
  Sparkles
} from 'lucide-react';
import { FIELD_TYPES } from '../constants/clientSchema';
import { checkFieldUsage } from '../utils/clientStorage';

export default function ManageFieldsModal({
  isOpen,
  onClose,
  schema,
  onSaveSchema,
  clients
}) {
  const [activeTab, setActiveTab] = useState('fields'); // 'fields' | 'sections'
  const [editingField, setEditingField] = useState(null); // null or field object
  const [isAddingField, setIsAddingField] = useState(false);

  // Field form states
  const [fieldLabel, setFieldLabel] = useState('');
  const [fieldId, setFieldId] = useState('');
  const [fieldType, setFieldType] = useState('text');
  const [fieldSection, setFieldSection] = useState(schema.sections[0]?.id || 'sec_business');
  const [fieldPlaceholder, setFieldPlaceholder] = useState('');
  const [fieldRequired, setFieldRequired] = useState(false);
  const [fieldOptionsStr, setFieldOptionsStr] = useState('');
  const [fieldHelpText, setFieldHelpText] = useState('');

  // Section form states
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [newSectionDesc, setNewSectionDesc] = useState('');

  if (!isOpen) return null;

  const startAddField = () => {
    setEditingField(null);
    setFieldLabel('');
    setFieldId('');
    setFieldType('text');
    setFieldSection(schema.sections[0]?.id || 'sec_business');
    setFieldPlaceholder('');
    setFieldRequired(false);
    setFieldOptionsStr('');
    setFieldHelpText('');
    setIsAddingField(true);
  };

  const startEditField = (f) => {
    setEditingField(f);
    setFieldLabel(f.label);
    setFieldId(f.id);
    setFieldType(f.type);
    setFieldSection(f.sectionId);
    setFieldPlaceholder(f.placeholder || '');
    setFieldRequired(Boolean(f.required));
    setFieldOptionsStr((f.options || []).join(', '));
    setFieldHelpText(f.helpText || '');
    setIsAddingField(true);
  };

  const handleSaveField = (e) => {
    e.preventDefault();
    if (!fieldLabel.trim()) return;

    const generatedId = editingField
      ? editingField.id
      : (fieldId.trim()
          ? fieldId.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_')
          : `custom_${Date.now()}`);

    const options = ['select', 'multiselect'].includes(fieldType)
      ? fieldOptionsStr.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined;

    const newFieldObj = {
      id: generatedId,
      label: fieldLabel.trim(),
      type: fieldType,
      sectionId: fieldSection,
      placeholder: fieldPlaceholder.trim(),
      required: fieldRequired,
      helpText: fieldHelpText.trim(),
      options: options && options.length > 0 ? options : ['Option 1', 'Option 2'],
      order: editingField ? editingField.order : schema.fields.length + 1,
      system: editingField?.system || false
    };

    let updatedFields = [];
    if (editingField) {
      updatedFields = schema.fields.map((f) => (f.id === editingField.id ? newFieldObj : f));
    } else {
      updatedFields = [...schema.fields, newFieldObj];
    }

    onSaveSchema(schema.sections, updatedFields);
    setIsAddingField(false);
    setEditingField(null);
  };

  const handleDeleteField = (targetField) => {
    if (targetField.system) {
      alert(`The core field "${targetField.label}" is required by the invoicing system and cannot be removed.`);
      return;
    }

    const usageCount = checkFieldUsage(targetField.id, clients);
    let confirmMsg = `Are you sure you want to delete the field "${targetField.label}"?`;
    if (usageCount > 0) {
      confirmMsg += `\n\n⚠️ CAUTION: ${usageCount} existing client record(s) contain data in this field! Deleting this field will permanently hide and clear this data.`;
    }

    if (window.confirm(confirmMsg)) {
      const updatedFields = schema.fields.filter((f) => f.id !== targetField.id);
      onSaveSchema(schema.sections, updatedFields);
    }
  };

  const moveField = (fieldIndex, direction) => {
    const fields = [...schema.fields];
    const targetIndex = fieldIndex + direction;
    if (targetIndex < 0 || targetIndex >= fields.length) return;

    const temp = fields[fieldIndex];
    fields[fieldIndex] = fields[targetIndex];
    fields[targetIndex] = temp;

    // re-assign sequence order
    const reordered = fields.map((f, idx) => ({ ...f, order: idx + 1 }));
    onSaveSchema(schema.sections, reordered);
  };

  // Section Handlers
  const handleCreateSection = (e) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;

    const newSec = {
      id: `sec_${Date.now()}`,
      title: newSectionTitle.trim(),
      description: newSectionDesc.trim(),
      icon: 'Layers',
      order: schema.sections.length + 1,
      collapsible: true
    };

    onSaveSchema([...schema.sections, newSec], schema.fields);
    setNewSectionTitle('');
    setNewSectionDesc('');
    setIsAddingSection(false);
  };

  const handleDeleteSection = (secId) => {
    const fieldsInSection = schema.fields.filter((f) => f.sectionId === secId);
    if (fieldsInSection.length > 0) {
      alert(`Cannot delete this section because it contains ${fieldsInSection.length} field(s). Please move or delete the fields first.`);
      return;
    }
    if (window.confirm('Delete this empty section?')) {
      const updatedSections = schema.sections.filter((s) => s.id !== secId);
      onSaveSchema(updatedSections, schema.fields);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon-box" style={{ background: '#0284c7', width: 28, height: 28 }}>
              <Settings size={16} color="#fff" />
            </div>
            <div>
              <div className="modal-title">Customize Client Fields &amp; Sections</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Dynamic Client Schema Builder • Add, edit, reorder or remove fields
              </div>
            </div>
          </div>
          <button className="icon-btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.2)', padding: '0 16px' }}>
          <button
            className={`nav-tab-btn ${activeTab === 'fields' ? 'active' : ''}`}
            style={{ flex: 'none', padding: '10px 16px', borderBottom: activeTab === 'fields' ? '2px solid #38bdf8' : 'none' }}
            onClick={() => setActiveTab('fields')}
          >
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Manage Fields ({schema.fields.length})</span>
          </button>
          <button
            className={`nav-tab-btn ${activeTab === 'sections' ? 'active' : ''}`}
            style={{ flex: 'none', padding: '10px 16px', borderBottom: activeTab === 'sections' ? '2px solid #38bdf8' : 'none' }}
            onClick={() => setActiveTab('sections')}
          >
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Custom Sections ({schema.sections.length})</span>
          </button>
        </div>

        <div className="modal-body" style={{ padding: '16px' }}>
          {/* =========================================================
              TAB 1: MANAGE FIELDS
          ========================================================== */}
          {activeTab === 'fields' && (
            <div>
              {/* Add Field Button */}
              {!isAddingField && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    Rearrange, rename, or add custom fields to all client records
                  </span>
                  <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.76rem' }} onClick={startAddField}>
                    <Plus size={14} />
                    <span>+ Add Custom Field</span>
                  </button>
                </div>
              )}

              {/* Add / Edit Field Form Drawer */}
              {isAddingField && (
                <form
                  onSubmit={handleSaveField}
                  style={{
                    background: 'rgba(14, 165, 233, 0.08)',
                    border: '1px solid rgba(14, 165, 233, 0.3)',
                    borderRadius: 'var(--radius-md)',
                    padding: 16,
                    marginBottom: 16
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#38bdf8' }}>
                      {editingField ? `Edit Field: ${editingField.label}` : 'Create New Custom Field'}
                    </h4>
                    <button
                      type="button"
                      className="icon-btn-ghost"
                      style={{ width: 24, height: 24 }}
                      onClick={() => setIsAddingField(false)}
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="form-group">
                      <label className="form-label">Field Label / Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Tanker Inlet Diameter"
                        value={fieldLabel}
                        onChange={(e) => setFieldLabel(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Field Type *</label>
                      <select
                        className="form-select"
                        value={fieldType}
                        onChange={(e) => setFieldType(e.target.value)}
                      >
                        {FIELD_TYPES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label} ({t.description})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="form-group">
                      <label className="form-label">Assign to Section / Group *</label>
                      <select
                        className="form-select"
                        value={fieldSection}
                        onChange={(e) => setFieldSection(e.target.value)}
                      >
                        {schema.sections.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Input Placeholder</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Helpful hint for user"
                        value={fieldPlaceholder}
                        onChange={(e) => setFieldPlaceholder(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Options for dropdown or multiselect */}
                  {['select', 'multiselect'].includes(fieldType) && (
                    <div className="form-group">
                      <label className="form-label">
                        Options (comma-separated list) *
                      </label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Option 1, Option 2, Option 3..."
                        value={fieldOptionsStr}
                        onChange={(e) => setFieldOptionsStr(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '8px 0 12px 0' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: '0.78rem', color: '#fff' }}>
                      <input
                        type="checkbox"
                        checked={fieldRequired}
                        onChange={(e) => setFieldRequired(e.target.checked)}
                        style={{ width: 16, height: 16, accentColor: 'var(--primary)' }}
                      />
                      <span>Mark this field as mandatory (Required)</span>
                    </label>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button type="button" className="btn-outline" onClick={() => setIsAddingField(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      <Check size={14} />
                      <span>{editingField ? 'Save Changes' : 'Create Custom Field'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Fields List grouped by Section */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {schema.sections.map((sec) => {
                  const secFields = schema.fields.filter((f) => f.sectionId === sec.id);
                  if (secFields.length === 0) return null;

                  return (
                    <div key={sec.id} style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', overflow: 'hidden' }}>
                      <div style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.76rem', fontWeight: 700, color: '#38bdf8' }}>
                        {sec.title} ({secFields.length} fields)
                      </div>

                      <div style={{ padding: '6px 8px' }}>
                        {secFields.map((f) => {
                          const globalIdx = schema.fields.findIndex((item) => item.id === f.id);
                          const usage = checkFieldUsage(f.id, clients);

                          return (
                            <div
                              key={f.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '6px 8px',
                                borderBottom: '1px solid rgba(255,255,255,0.03)'
                              }}
                            >
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#fff' }}>
                                    {f.label}
                                  </span>
                                  <span className="badge" style={{ fontSize: '0.6rem', padding: '1px 5px', background: 'rgba(255,255,255,0.08)' }}>
                                    {f.type}
                                  </span>
                                  {f.required && (
                                    <span style={{ fontSize: '0.62rem', color: '#fb7185', fontWeight: 700 }}>
                                      *Required
                                    </span>
                                  )}
                                  {f.system && (
                                    <span className="badge badge-primary" style={{ fontSize: '0.55rem', padding: '0 4px' }}>
                                      System
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: 2 }}>
                                  ID: <code>{f.id}</code> • Used in {usage} client(s)
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                {/* Reorder buttons */}
                                <button
                                  type="button"
                                  className="icon-btn-ghost"
                                  style={{ width: 26, height: 26 }}
                                  onClick={() => moveField(globalIdx, -1)}
                                  disabled={globalIdx === 0}
                                  title="Move Up"
                                >
                                  <ArrowUp size={12} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn-ghost"
                                  style={{ width: 26, height: 26 }}
                                  onClick={() => moveField(globalIdx, 1)}
                                  disabled={globalIdx === schema.fields.length - 1}
                                  title="Move Down"
                                >
                                  <ArrowDown size={12} />
                                </button>

                                {/* Edit Button */}
                                <button
                                  type="button"
                                  className="icon-btn-ghost"
                                  style={{ width: 26, height: 26 }}
                                  onClick={() => startEditField(f)}
                                  title="Edit Field"
                                >
                                  <Edit2 size={12} color="#38bdf8" />
                                </button>

                                {/* Delete Button */}
                                {!f.system && (
                                  <button
                                    type="button"
                                    className="icon-btn-ghost"
                                    style={{ width: 26, height: 26, color: '#fb7185' }}
                                    onClick={() => handleDeleteField(f)}
                                    title="Delete Field"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =========================================================
              TAB 2: CUSTOM SECTIONS & CATEGORIES
          ========================================================== */}
          {activeTab === 'sections' && (
            <div>
              {!isAddingSection ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    Organize client information into custom groups (e.g. Project Details, Payment Terms)
                  </span>
                  <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.76rem' }} onClick={() => setIsAddingSection(true)}>
                    <FolderPlus size={14} />
                    <span>+ Add Section</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleCreateSection}
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: 14,
                    marginBottom: 14
                  }}
                >
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: '#38bdf8', marginBottom: 10 }}>
                    Create Custom Group / Section
                  </h4>

                  <div className="form-group">
                    <label className="form-label">Section Title *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Tanker Quality & Lab Testing"
                      value={newSectionTitle}
                      onChange={(e) => setNewSectionTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Section Description (optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. TDS levels, PH testing reports, sample bottles"
                      value={newSectionDesc}
                      onChange={(e) => setNewSectionDesc(e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button type="button" className="btn-outline" onClick={() => setIsAddingSection(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      <Check size={14} />
                      <span>Create Section</span>
                    </button>
                  </div>
                </form>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {schema.sections.map((sec, idx) => {
                  const count = schema.fields.filter((f) => f.sectionId === sec.id).length;
                  return (
                    <div
                      key={sec.id}
                      style={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '10px 14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-dim)' }}>
                            #{idx + 1}
                          </span>
                          <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fff' }}>
                            {sec.title}
                          </h4>
                          <span className="badge badge-primary" style={{ fontSize: '0.62rem' }}>
                            {count} field(s)
                          </span>
                        </div>
                        {sec.description && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                            {sec.description}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: 4 }}>
                        {count === 0 && (
                          <button
                            type="button"
                            className="icon-btn-ghost"
                            style={{ color: '#fb7185' }}
                            onClick={() => handleDeleteSection(sec.id)}
                            title="Delete empty section"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-primary" onClick={onClose}>
            Done Customizing
          </button>
        </div>
      </div>
    </div>
  );
}
