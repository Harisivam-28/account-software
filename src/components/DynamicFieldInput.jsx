import React, { useRef } from 'react';
import {
  FileText,
  Upload,
  Image as ImageIcon,
  ExternalLink,
  Check,
  X,
  Plus,
  Trash2,
  Calendar,
  Clock,
  Mail,
  Phone,
  DollarSign,
  MapPin
} from 'lucide-react';

export default function DynamicFieldInput({ field, value, onChange, error }) {
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Convert to base64 attachment objects
    Promise.all(
      files.map((file) => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            resolve({
              id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
              name: file.name,
              size: file.size,
              type: file.type,
              dataUrl: event.target.result
            });
          };
          reader.readAsDataURL(file);
        });
      })
    ).then((newAttachments) => {
      const existing = Array.isArray(value) ? value : [];
      onChange([...existing, ...newAttachments]);
      if (fileInputRef.current) fileInputRef.current.value = '';
    });
  };

  const removeAttachment = (attId) => {
    if (!Array.isArray(value)) return;
    onChange(value.filter((a) => a.id !== attId));
  };

  // MULTISELECT handler
  const toggleMultiSelectOption = (opt) => {
    const list = Array.isArray(value) ? value : [];
    if (list.includes(opt)) {
      onChange(list.filter((x) => x !== opt));
    } else {
      onChange([...list, opt]);
    }
  };

  const renderControl = () => {
    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            className="form-input"
            value={value ?? ''}
            placeholder={field.placeholder || ''}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
          />
        );

      case 'textarea':
        return (
          <textarea
            rows={3}
            className="form-textarea"
            value={value ?? ''}
            placeholder={field.placeholder || ''}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            className="form-input"
            value={value ?? ''}
            placeholder={field.placeholder || '0'}
            onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
            required={field.required}
          />
        );

      case 'currency':
        return (
          <div style={{ position: 'relative' }}>
            <span
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                fontWeight: 700,
                fontSize: '0.85rem'
              }}
            >
              ₹
            </span>
            <input
              type="number"
              step="0.01"
              className="form-input"
              style={{ paddingLeft: 26 }}
              value={value ?? ''}
              placeholder={field.placeholder || '0.00'}
              onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
              required={field.required}
            />
          </div>
        );

      case 'date':
        return (
          <input
            type="date"
            className="form-input"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
          />
        );

      case 'time':
        return (
          <input
            type="time"
            className="form-input"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
          />
        );

      case 'email':
        return (
          <div style={{ position: 'relative' }}>
            <input
              type="email"
              className="form-input"
              value={value ?? ''}
              placeholder={field.placeholder || 'name@company.com'}
              onChange={(e) => onChange(e.target.value)}
              required={field.required}
            />
          </div>
        );

      case 'tel':
        return (
          <input
            type="tel"
            className="form-input"
            value={value ?? ''}
            placeholder={field.placeholder || '+91 98422 10928'}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
          />
        );

      case 'select':
        return (
          <select
            className="form-select"
            value={value ?? (field.defaultValue || '')}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
          >
            <option value="">-- Select {field.label} --</option>
            {(field.options || []).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        );

      case 'multiselect': {
        const selectedList = Array.isArray(value) ? value : [];
        return (
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
              {(field.options || []).map((opt) => {
                const isSelected = selectedList.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    className={`preset-chip ${isSelected ? 'active' : ''}`}
                    onClick={() => toggleMultiSelectOption(opt)}
                  >
                    {isSelected && <Check size={11} style={{ marginRight: 3, verticalAlign: 'middle' }} />}
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 'checkbox':
        return (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 4 }}>
            <input
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => onChange(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
            />
            <span style={{ fontSize: '0.82rem', color: '#fff' }}>
              {field.placeholder || `Enable ${field.label}`}
            </span>
          </label>
        );

      case 'toggle':
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
            <div
              onClick={() => onChange(!value)}
              style={{
                width: 44,
                height: 24,
                borderRadius: 12,
                background: value ? 'var(--primary)' : 'rgba(255, 255, 255, 0.1)',
                position: 'relative',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
            >
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  background: '#fff',
                  position: 'absolute',
                  top: 3,
                  left: value ? 23 : 3,
                  transition: 'left 0.2s'
                }}
              />
            </div>
            <span style={{ fontSize: '0.82rem', color: value ? '#38bdf8' : 'var(--text-muted)', fontWeight: 600 }}>
              {value ? 'Active / Enabled' : 'Inactive / Disabled'}
            </span>
          </div>
        );

      case 'url':
        return (
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="url"
              className="form-input"
              value={value ?? ''}
              placeholder={field.placeholder || 'https://...'}
              onChange={(e) => onChange(e.target.value)}
              required={field.required}
            />
            {value && (
              <a
                href={value.startsWith('http') ? value : `https://${value}`}
                target="_blank"
                rel="noreferrer"
                className="icon-btn-ghost"
                title="Open URL"
                style={{ flexShrink: 0 }}
              >
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        );

      case 'address':
        return (
          <textarea
            rows={2}
            className="form-textarea"
            value={value ?? ''}
            placeholder={field.placeholder || 'Door / Plot No, Street, Landmark, Area...'}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
          />
        );

      case 'file':
      case 'image': {
        const attachments = Array.isArray(value) ? value : [];
        const isImageOnly = field.type === 'image';

        return (
          <div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <input
                type="file"
                ref={fileInputRef}
                accept={isImageOnly ? 'image/*' : '*/*'}
                multiple
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
              <button
                type="button"
                className="btn-outline"
                style={{ fontSize: '0.74rem', padding: '6px 12px' }}
                onClick={() => fileInputRef.current?.click()}
              >
                {isImageOnly ? <ImageIcon size={14} /> : <Upload size={14} />}
                <span>{isImageOnly ? 'Upload Image(s)' : 'Attach Document / File'}</span>
              </button>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {attachments.length} attachment(s)
              </span>
            </div>

            {/* Attachments preview list */}
            {attachments.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '4px 8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '0.72rem'
                    }}
                  >
                    {att.type?.startsWith('image/') ? (
                      <img
                        src={att.dataUrl}
                        alt={att.name}
                        style={{ width: 24, height: 24, objectFit: 'cover', borderRadius: 4 }}
                      />
                    ) : (
                      <FileText size={14} color="#38bdf8" />
                    )}
                    <span
                      style={{
                        maxWidth: 120,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                      title={att.name}
                    >
                      {att.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(att.id)}
                      style={{ background: 'none', border: 'none', color: '#fb7185', cursor: 'pointer', padding: 2 }}
                      title="Remove"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      default:
        return (
          <input
            type="text"
            className="form-input"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
          />
        );
    }
  };

  return (
    <div className="form-group" style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
        <label className="form-label" style={{ margin: 0, fontWeight: 700 }}>
          {field.label}
          {field.required && <span style={{ color: '#fb7185', marginLeft: 4 }}>*</span>}
        </label>
        {field.helpText && (
          <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
            {field.helpText}
          </span>
        )}
      </div>

      {renderControl()}

      {error && (
        <div style={{ color: '#fb7185', fontSize: '0.7rem', marginTop: 4 }}>
          {error}
        </div>
      )}
    </div>
  );
}
