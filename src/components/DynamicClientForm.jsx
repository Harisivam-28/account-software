import React, { useState } from 'react';
import {
  Building2,
  MapPin,
  Briefcase,
  CreditCard,
  CheckCircle2,
  FileText,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  AlertCircle
} from 'lucide-react';
import DynamicFieldInput from './DynamicFieldInput';

const ICON_MAP = {
  Building2: Building2,
  MapPin: MapPin,
  Briefcase: Briefcase,
  CreditCard: CreditCard,
  CheckCircle2: CheckCircle2,
  FileText: FileText
};

export default function DynamicClientForm({
  schema,
  initialValues = {},
  onSubmit,
  onCancel,
  isEditMode = false,
  onOpenManageFields
}) {
  const [formData, setFormData] = useState(() => ({
    ...initialValues,
    // ensure default values for fields if empty
    ...schema.fields.reduce((acc, f) => {
      if (initialValues[f.id] === undefined && f.defaultValue !== undefined) {
        acc[f.id] = f.defaultValue;
      }
      return acc;
    }, {})
  }));

  const [collapsedSections, setCollapsedSections] = useState({});
  const [errors, setErrors] = useState({});

  const toggleSection = (secId) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [secId]: !prev[secId]
    }));
  };

  const handleFieldChange = (fieldId, value) => {
    setFormData((prev) => ({
      ...prev,
      [fieldId]: value
    }));
    if (errors[fieldId]) {
      setErrors((prev) => ({ ...prev, [fieldId]: null }));
    }
  };

  const validate = () => {
    const errs = {};
    schema.fields.forEach((f) => {
      if (f.required) {
        const val = formData[f.id];
        if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
          errs[f.id] = `${f.label} is required`;
        }
      }
      // Email format
      if (f.type === 'email' && formData[f.id]) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData[f.id])) {
          errs[f.id] = 'Please enter a valid email address';
        }
      }
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(formData);
  };

  // Sort sections and fields by order
  const sortedSections = [...schema.sections].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={{ padding: '16px', overflowY: 'auto', flex: 1 }}>
        {/* Manage Fields Quick Banner */}
        <div
          style={{
            background: 'rgba(14, 165, 233, 0.08)',
            border: '1px solid rgba(14, 165, 233, 0.2)',
            borderRadius: 'var(--radius-sm)',
            padding: '8px 12px',
            marginBottom: 14,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.74rem'
          }}
        >
          <span style={{ color: '#cbd5e1' }}>
            Need additional client fields or sections?
          </span>
          <button
            type="button"
            className="btn-outline"
            style={{ padding: '3px 8px', fontSize: '0.68rem', borderColor: 'var(--primary-light)', color: '#38bdf8' }}
            onClick={onOpenManageFields}
          >
            ⚙️ Customize Fields
          </button>
        </div>

        {/* Dynamic Sections and Fields */}
        {sortedSections.map((sec) => {
          const SectionIcon = ICON_MAP[sec.icon] || Building2;
          const isCollapsed = Boolean(collapsedSections[sec.id]);

          // Get fields belonging to this section
          const secFields = schema.fields
            .filter((f) => f.sectionId === sec.id)
            .sort((a, b) => (a.order || 0) - (b.order || 0));

          if (secFields.length === 0) return null;

          return (
            <div
              key={sec.id}
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                marginBottom: 12,
                overflow: 'hidden'
              }}
            >
              {/* Section Header */}
              <div
                onClick={() => toggleSection(sec.id)}
                style={{
                  padding: '10px 14px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  borderBottom: isCollapsed ? 'none' : '1px solid var(--border-subtle)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 6,
                      background: 'rgba(14, 165, 233, 0.15)',
                      color: '#38bdf8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <SectionIcon size={14} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.86rem', fontWeight: 700, color: '#fff' }}>
                      {sec.title}
                    </h4>
                    {sec.description && (
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        {sec.description}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
                    {secFields.length} field{secFields.length > 1 ? 's' : ''}
                  </span>
                  {isCollapsed ? <ChevronDown size={16} color="#94a3b8" /> : <ChevronUp size={16} color="#94a3b8" />}
                </div>
              </div>

              {/* Section Fields Body */}
              {!isCollapsed && (
                <div style={{ padding: '14px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: 12
                    }}
                  >
                    {secFields.map((field) => (
                      <DynamicFieldInput
                        key={field.id}
                        field={field}
                        value={formData[field.id]}
                        onChange={(val) => handleFieldChange(field.id, val)}
                        error={errors[field.id]}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Form Action Footer */}
      <div className="modal-footer" style={{ flexShrink: 0 }}>
        <button type="button" className="btn-outline" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          <Check size={16} />
          <span>{isEditMode ? 'Update Client Record' : 'Save New Client'}</span>
        </button>
      </div>
    </form>
  );
}
