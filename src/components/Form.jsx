
import { useState } from 'react';
import Field from './Field.jsx';
import { validate } from '../utils/fields.js';
import { FaSave, FaClipboardCheck } from 'react-icons/fa';

export default function Form({
  fields,
  initial = {},
  onSubmit,
  submitText = 'Save',
}) {
  const [data, setData] = useState(() => ({ ...initial }));
  const [errors, setErrors] = useState({});

  // Handle input changes
  const change = (e) => {
    const { name, value, type, checked } = e.target;

    setData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear field error while typing
    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  // Handle form submission
  const submit = (e) => {
    e.preventDefault();

    const er = validate(fields, data);
    setErrors(er);

    if (Object.keys(er).length > 0) {
      return;
    }

    const formData = Object.fromEntries(
      fields.map((field) => {
        const value = data[field.name] ?? '';

        return [
          field.name,
          field.type === 'checkbox'
            ? Boolean(value)
            : String(value).trim(),
        ];
      })
    );

    onSubmit(formData);
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="space-y-6"
    >
      {/* Form Heading */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="bg-teal-100 text-teal-700 p-3 rounded-xl">
          <FaClipboardCheck size={22} />
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-800">
            Information Form
          </h3>
          <p className="text-sm text-slate-500">
            Please fill in all required information.
          </p>
        </div>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {fields.map((field) => (
          <div
            key={field.name}
            className={
              field.type === 'textarea'
                ? 'sm:col-span-2'
                : ''
            }
          >
            <Field
              f={field}
              value={data[field.name] ?? ''}
              error={errors[field.name]}
              onChange={change}
            />
          </div>
        ))}
      </div>

      {/* Submit Button */}
      <div className="border-t border-slate-100 pt-5">
        <button
          type="submit"
          className="btn inline-flex items-center justify-center gap-2 min-w-36"
        >
          <FaSave />
          {submitText}
        </button>
      </div>
    </form>
  );
}
