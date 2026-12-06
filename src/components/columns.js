
import { getById } from '../utils/db.js';

// Get patient or doctor name
const getName = (collection, id) => {
  const record = getById(collection, id);
  return record?.name || 'Record not found';
};

// Doctor Table Columns
export const doctorColumns = [
  {
    label: 'Doctor Name',
    render: (row) => row.name || 'N/A',
  },
  {
    label: 'Specialization',
    render: (row) => row.spec || 'General Physician',
  },
  {
    label: 'Experience',
    render: (row) =>
      row.exp != null ? `${row.exp} years` : 'N/A',
  },
  {
    label: 'Availability',
    render: (row) => row.avail || 'Not specified',
  },
];

// Patient Table Columns
export const patientColumns = [
  {
    label: 'Patient Name',
    render: (row) => row.name || 'N/A',
  },
  {
    label: 'Age',
    render: (row) =>
      row.age != null ? `${row.age} years` : 'N/A',
  },
  {
    label: 'Gender',
    render: (row) => row.gender || 'N/A',
  },
  {
    label: 'Phone',
    render: (row) => row.phone || 'N/A',
  },
  {
    label: 'Email',
    render: (row) => row.email || 'N/A',
  },
];

// Appointment Table Columns
export const appointmentColumns = [
  {
    label: 'Patient',
    render: (row) =>
      getName('patients', row.patientId),
  },
  {
    label: 'Doctor',
    render: (row) =>
      getName('doctors', row.doctorId),
  },
  {
    label: 'Date',
    render: (row) => row.date || 'N/A',
  },
  {
    label: 'Time',
    render: (row) => row.time || 'N/A',
  },
  {
    label: 'Reason',
    render: (row) => row.reason || 'Not specified',
  },
  {
    label: 'Status',
    render: (row) => row.status || 'Unknown',
  },
];
