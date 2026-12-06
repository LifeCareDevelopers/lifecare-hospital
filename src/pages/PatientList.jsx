
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';

import {
  FaUserPlus,
  FaEye,
  FaEdit,
  FaTrash,
  FaUsers,
  FaHospital,
} from 'react-icons/fa';

import Table from '../components/Table.jsx';
import { patientColumns } from '../components/columns.js';
import { patientFields, validate } from '../utils/fields.js';
import { useAuth } from '../context/AuthContext.jsx';

const API = 'http://127.0.0.1:8000/api/patients/';

export default function PatientList() {
  const { user } = useAuth();

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPatients = async () => {
    try {
      setLoading(true);

      const response = await fetch(API);

      if (!response.ok) {
        throw new Error('Unable to load patients');
      }

      const data = await response.json();
      setPatients(data);
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const rows = patients.filter(
    (patient) =>
      user?.role === 'admin' ||
      patient.email?.toLowerCase() === user?.email?.toLowerCase()
  );

  // Edit Patient
  const handleEdit = async (patient) => {
    const result = await Swal.fire({
      title: 'Edit Patient Details',
      html: `
        <div style="text-align:left">
          ${patientFields.map((field) => {
            const value = String(patient[field.name] ?? '')
              .replace(/&/g, '&amp;')
              .replace(/"/g, '&quot;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;');

            if (field.type === 'select') {
              return `
                <div style="margin-bottom:12px">
                  <label for="edit-${field.name}">
                    ${field.label}
                  </label>
                  <select id="edit-${field.name}" class="swal2-input">
                    <option value="">Select...</option>
                    ${field.options.map((option) => `
                      <option value="${option}" ${value === option ? 'selected' : ''}>
                        ${option}
                      </option>
                    `).join('')}
                  </select>
                </div>
              `;
            }

            return `
              <div style="margin-bottom:12px">
                <label for="edit-${field.name}">
                  ${field.label}
                </label>
                <input
                  id="edit-${field.name}"
                  type="${field.type}"
                  class="swal2-input"
                  value="${value}"
                  ${field.min !== undefined ? `min="${field.min}"` : ''}
                  ${field.max !== undefined ? `max="${field.max}"` : ''}
                />
              </div>
            `;
          }).join('')}
        </div>
      `,
      width: '550px',
      showCancelButton: true,
      confirmButtonText: 'Save Changes',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#0f766e',

      preConfirm: () => {
        const changes = {};

        patientFields.forEach((field) => {
          const input = document.getElementById(`edit-${field.name}`);
          changes[field.name] = input?.value.trim() ?? '';
        });

        const errors = validate(patientFields, changes);

        if (Object.keys(errors).length > 0) {
          Swal.showValidationMessage(
            Object.values(errors).join('<br>')
          );
          return false;
        }

        changes.age = Number(changes.age);

        return changes;
      },
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(`${API}${patient.id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(result.value),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = Object.entries(data)
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n');

        throw new Error(message || 'Unable to update patient');
      }

      await loadPatients();

      Swal.fire(
        'Updated!',
        'Patient details updated successfully.',
        'success'
      );
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
    }
  };

  // Delete Patient
  const handleDelete = async (patient) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Delete ${patient.name || 'this patient'} record?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(`${API}${patient.id}/`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Unable to delete patient');
      }

      await loadPatients();

      Swal.fire(
        'Deleted!',
        'Patient record deleted successfully.',
        'success'
      );
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
    }
  };

  return (
    <div className="space-y-6 pb-10">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-teal-700">
            <FaHospital />
            LIFECARE HOSPITAL
          </p>

          <h2 className="mt-2 text-3xl font-bold text-blue-950">
            Patient Management
          </h2>

          <p className="mt-1 text-slate-500">
            Manage all registered patients.
          </p>
        </div>

        {user?.role === 'admin' && (
          <Link
            to="/patients/new"
            className="btn inline-flex items-center justify-center gap-2"
          >
            <FaUserPlus />
            Register Patient
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card flex items-center gap-4 border-l-4 border-teal-500">
          <div className="rounded-xl bg-teal-100 p-4 text-teal-700">
            <FaUsers size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              {user?.role === 'admin' ? 'Total Patients' : 'My Patients'}
            </p>

            <h3 className="text-2xl font-bold text-blue-950">
              {rows.length}
            </h3>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="mb-5">
          <h3 className="text-lg font-bold text-blue-950">
            Registered Patients
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            View, update or delete patient records.
          </p>
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Loading patients...
          </p>
        ) : rows.length > 0 ? (
          <Table
            columns={patientColumns}
            rows={rows}
            actions={(patient) => (
              <div className="flex flex-wrap gap-2">
                <Link
                  className="btn-sm inline-flex items-center gap-1"
                  to={`/patients/${patient.id}`}
                >
                  <FaEye />
                  View
                </Link>

                <button
                  type="button"
                  onClick={() => handleEdit(patient)}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1 text-sm text-white transition hover:bg-blue-700"
                >
                  <FaEdit />
                  Edit
                </button>

                {user?.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => handleDelete(patient)}
                    className="btn-danger inline-flex items-center gap-1"
                  >
                    <FaTrash />
                    Delete
                  </button>
                )}
              </div>
            )}
          />
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
            <FaUsers className="mx-auto mb-3 text-4xl text-slate-300" />

            <h3 className="font-semibold text-slate-700">
              No Patients Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              No patient records are available yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
