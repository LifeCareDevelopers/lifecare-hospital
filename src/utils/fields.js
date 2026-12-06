
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const patientFields = [
  { name: 'name', label: 'Full Name', type: 'text', required: true },
  { name: 'age', label: 'Age', type: 'number', required: true, min: 1, max: 120 },
  {
    name: 'gender',
    label: 'Gender',
    type: 'select',
    options: ['Male', 'Female', 'Other'],
    required: true,
  },
  {
    name: 'phone',
    label: 'Phone (10 digits)',
    type: 'tel',
    required: true,
    pattern: /^\d{10}$/,
    msg: 'Phone must be exactly 10 digits',
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    required: true,
    pattern: EMAIL,
    msg: 'Enter a valid email',
  },
  { name: 'address', label: 'Address', type: 'text', required: true },
];

export const doctorFields = [
  { name: 'name', label: 'Doctor Name', type: 'text', required: true },
  { name: 'spec', label: 'Specialization', type: 'text', required: true },
  {
    name: 'exp',
    label: 'Experience (years)',
    type: 'number',
    required: true,
    min: 0,
    max: 60,
  },
  {
    name: 'phone',
    label: 'Phone (10 digits)',
    type: 'tel',
    required: true,
    pattern: /^\d{10}$/,
    msg: 'Phone must be exactly 10 digits',
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    required: true,
    pattern: EMAIL,
    msg: 'Enter a valid email',
  },
  { name: 'avail', label: 'Availability', type: 'text', required: true },
];

export const registerFields = [
  { name: 'name', label: 'Full Name', type: 'text', required: true },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    required: true,
    pattern: EMAIL,
    msg: 'Enter a valid email',
  },
  {
    name: 'password',
    label: 'Password (min 6 chars)',
    type: 'password',
    required: true,
    minLen: 6,
  },
];

export const loginFields = registerFields.slice(1);

export const appointmentFields = ({
  patients,
  doctors,
  status = false,
  futureOnly = false,
}) => [
  {
    name: 'patientId',
    label: 'Patient',
    type: 'select',
    required: true,
    options: patients.map((p) => ({
      value: p.id,
      label: p.name,
    })),
  },
  {
    name: 'doctorId',
    label: 'Doctor',
    type: 'select',
    required: true,
    options: doctors.map((d) => ({
      value: d.id,
      label: `${d.name} - ${d.spec}`,
    })),
  },
  {
    name: 'date',
    label: 'Date',
    type: 'date',
    required: true,
    futureOnly,
  },
  { name: 'time', label: 'Time', type: 'time', required: true },
  { name: 'reason', label: 'Reason', type: 'text', required: true },
  ...(status
    ? [
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          required: true,
          options: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
        },
      ]
    : []),
];

export function validate(fields, data) {
  const errors = {};
  const today = new Date().toISOString().slice(0, 10);

  fields.forEach((field) => {
    const value = String(data[field.name] ?? '').trim();

    if (field.required && !value) {
      errors[field.name] =
        `${field.label.replace(/ \(.*\)/, '')} is required`;
      return;
    }

    if (!value) return;

    if (field.pattern && !field.pattern.test(value)) {
      errors[field.name] = field.msg;
    } else if (field.minLen && value.length < field.minLen) {
      errors[field.name] = `Minimum ${field.minLen} characters`;
    } else if (
      field.type === 'number' &&
      (Number(value) < field.min || Number(value) > field.max)
    ) {
      errors[field.name] =
        `Must be between ${field.min} and ${field.max}`;
    } else if (field.futureOnly && value < today) {
      errors[field.name] = 'Date cannot be in the past';
    }
  });

  return errors;
}
