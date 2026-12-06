
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaMapMarkerAlt,
} from 'react-icons/fa';

export default function Field({ f, value, error, onChange }) {
  const fieldType = f.type || 'text';

  const commonProps = {
    id: f.name,
    name: f.name,
    value: value ?? '',
    onChange,
    required: f.required || false,
    disabled: f.disabled || false,
    className: `input ${error ? 'border-red-500 focus:ring-red-500' : ''}`,
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={f.name}
        className="text-sm font-semibold text-slate-700"
      >
        {f.label}
        {f.required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {fieldType === 'select' ? (
        <select {...commonProps}>
          <option value="">Select {f.label}</option>

          {(f.options || []).map((option) => {
            const { value: optionValue, label } =
              typeof option === 'string'
                ? { value: option, label: option }
                : option;

            return (
              <option key={optionValue} value={optionValue}>
                {label}
              </option>
            );
          })}
        </select>
      ) : fieldType === 'textarea' ? (
        <textarea
          {...commonProps}
          rows={f.rows || 3}
          placeholder={f.placeholder || `Enter ${f.label}`}
        />
      ) : fieldType === 'checkbox' ? (
        <div className="flex items-center gap-2">
          <input
            id={f.name}
            name={f.name}
            type="checkbox"
            checked={Boolean(value)}
            onChange={onChange}
            className="w-4 h-4 accent-teal-700"
          />
          <span className="text-sm text-slate-600">
            {f.placeholder || f.label}
          </span>
        </div>
      ) : (
        <input
          {...commonProps}
          type={fieldType}
          placeholder={f.placeholder || `Enter ${f.label}`}
          min={f.min}
          max={f.max}
        />
      )}

      {error && (
        <span className="text-red-600 text-xs font-medium">
          {error}
        </span>
      )}

      {f.hint && (
        <span className="text-xs text-slate-400">
          {f.hint}
        </span>
      )}
    </div>
  );
}
