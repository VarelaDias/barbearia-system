import React from 'react';

/**
 * Reusable form field component with label and validation support.
 * Reduces boilerplate in form creation.
 */
function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  required = false,
  placeholder,
  autoComplete,
  min,
  max,
  step,
  rows,
  options,
  children,
  ...props
}) {
  const handleChange = (e) => {
    const newValue = type === 'checkbox' ? e.target.checked : e.target.value;
    onChange(newValue);
  };

  // Checkbox has special layout
  if (type === 'checkbox') {
    return (
      <div className="form-group">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="checkbox"
            id={id}
            checked={value}
            onChange={handleChange}
            {...props}
          />
          <label htmlFor={id} style={{ margin: 0 }}>
            {label}
          </label>
        </div>
      </div>
    );
  }

  // Select element
  if (type === 'select') {
    return (
      <div className="form-group">
        <label htmlFor={id}>
          {label}
          {required && <span className="required-asterisk" aria-hidden="true"> *</span>}
        </label>
        <select
          id={id}
          className="form-control"
          value={value}
          onChange={handleChange}
          required={required}
          {...props}
        >
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
          {children}
        </select>
      </div>
    );
  }

  // Textarea element
  if (type === 'textarea') {
    return (
      <div className="form-group">
        <label htmlFor={id}>
          {label}
          {required && <span className="required-asterisk" aria-hidden="true"> *</span>}
        </label>
        <textarea
          id={id}
          className="form-control"
          value={value}
          onChange={handleChange}
          required={required}
          placeholder={placeholder}
          rows={rows || 3}
          {...props}
        />
      </div>
    );
  }

  // Default input element
  return (
    <div className="form-group">
      <label htmlFor={id}>
        {label}
        {required && <span className="required-asterisk" aria-hidden="true"> *</span>}
      </label>
      <input
        type={type}
        id={id}
        className="form-control"
        value={value}
        onChange={handleChange}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        min={min}
        max={max}
        step={step}
        {...props}
      />
    </div>
  );
}

/**
 * Form footer with Cancel and Submit buttons.
 */
export function FormFooter({
  onCancel,
  submitLabel = 'Salvar',
  cancelLabel = 'Cancelar',
  saving = false,
}) {
  return (
    <div className="modal-footer">
      <button type="button" className="btn btn-secondary" onClick={onCancel}>
        {cancelLabel}
      </button>
      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? 'Salvando...' : submitLabel}
      </button>
    </div>
  );
}

export default FormField;
