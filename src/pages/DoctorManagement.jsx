
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import Form from '../components/Form.jsx';
import Table from '../components/Table.jsx';
import { doctorFields } from '../utils/fields.js';

import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaUsers,
  FaTimes,
} from 'react-icons/fa';

export default function DoctorManagement() {
  const [rows, setRows] = useState([]);
  const [edit, setEdit] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load doctors from Django
  const loadDoctors = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        'http://127.0.0.1:8000/api/doctors/'
      );

      if (!response.ok) {
        throw new Error('Unable to load doctors.');
      }

      const data = await response.json();

      const formattedDoctors = data.map((doctor) => ({
        id: doctor.id,
        name: doctor.name,
        spec: doctor.specialization,
        exp: doctor.experience,
        avail: `${doctor.available_days}, ${doctor.available_time}`,
      }));

      setRows(formattedDoctors);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  // Add or update doctor
  const submit = async (data) => {
    try {
      const payload = {
        name: data.name,
        specialization: data.spec,
        experience: Number(data.exp),
        phone: data.phone,
        email: data.email,
        available_days: data.available_days || data.avail,
        available_time: data.available_time || '',
      };

      // Split availability if existing form has one field
      if (data.avail && !data.available_days) {
        const parts = data.avail.split(',');
        payload.available_days = parts[0]?.trim() || data.avail;
        payload.available_time = parts.slice(1).join(',').trim() || 'Not specified';
      }

      const isEditing = Boolean(edit);

      const response = await fetch(
        isEditing
          ? `http://127.0.0.1:8000/api/doctors/${edit.id}/`
          : 'http://127.0.0.1:8000/api/doctors/',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        const message = Object.values(result).flat().join(' ');
        throw new Error(message || 'Unable to save doctor.');
      }

      setEdit(null);
      setFormKey((prev) => prev + 1);

      await loadDoctors();

      await Swal.fire({
        icon: 'success',
        title: isEditing ? 'Updated Successfully!' : 'Added Successfully!',
        text: isEditing
          ? 'Doctor details updated successfully.'
          : 'New doctor added successfully.',
        confirmButtonColor: '#0f766e',
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Operation Failed',
        text: err.message,
        confirmButtonColor: '#0f766e',
      });
    }
  };

  // Edit doctor
  const handleEdit = (record) => {
    setEdit({
      ...record,
      avail: record.avail,
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    setEdit(null);
    setFormKey((prev) => prev + 1);
  };

  // Delete doctor
  const handleDelete = async (record) => {
    const result = await Swal.fire({
      title: 'Delete Doctor?',
      text: `Are you sure you want to delete ${record.name}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/doctors/${record.id}/`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        throw new Error(
          'Unable to delete doctor. They may have existing appointments.'
        );
      }

      if (edit?.id === record.id) {
        setEdit(null);
        setFormKey((prev) => prev + 1);
      }

      await loadDoctors();

      await Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Doctor deleted successfully.',
        confirmButtonColor: '#0f766e',
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Delete Failed',
        text: err.message,
        confirmButtonColor: '#0f766e',
      });
    }
  };

  // Table columns
  const columns = [
    {
      label: 'Doctor Name',
      render: (row) => row.name || 'N/A',
    },
    {
      label: 'Specialization',
      render: (row) => row.spec || 'N/A',
    },
    {
      label: 'Experience',
      render: (row) => `${row.exp ?? 'N/A'} years`,
    },
    {
      label: 'Availability',
      render: (row) => row.avail || 'N/A',
    },
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <p className="text-sm font-semibold text-teal-700">
          LIFECARE HOSPITAL
        </p>

        <h2 className="text-3xl font-bold text-slate-800">
          Doctor Management
        </h2>

        <p className="mt-1 text-slate-500">
          Add, update and manage hospital doctors.
        </p>
      </div>

      {/* Statistics */}
      <div className="card flex items-center gap-4">
        <div className="rounded-xl bg-teal-100 p-4 text-teal-700">
          <FaUsers size={25} />
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Total Doctors
          </p>

          <h3 className="text-2xl font-bold text-slate-800">
            {rows.length}
          </h3>
        </div>
      </div>

      {/* Add / Edit Form */}
      <div className="card">

        <div className="mb-6 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-teal-100 p-3 text-teal-700">
              {edit ? <FaEdit size={20} /> : <FaPlus size={20} />}
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800">
                {edit ? 'Edit Doctor' : 'Add New Doctor'}
              </h3>

              <p className="text-sm text-slate-500">
                {edit
                  ? 'Update doctor information.'
                  : 'Enter details to add a new doctor.'}
              </p>
            </div>

          </div>

          {edit && (
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-lg p-2 text-red-600 hover:bg-red-50"
              title="Cancel editing"
            >
              <FaTimes size={20} />
            </button>
          )}

        </div>

        <Form
          key={`${edit?.id || 'new'}-${formKey}`}
          fields={doctorFields}
          initial={edit || {}}
          onSubmit={submit}
          submitText={edit ? 'Update Doctor' : 'Add Doctor'}
        />

      </div>

      {/* Doctors Table */}
      <div className="card overflow-x-auto">

        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800">
            All Doctors
          </h3>

          <button
            type="button"
            onClick={loadDoctors}
            className="btn-sm"
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {loading && (
          <p className="rounded-xl bg-blue-50 p-5 text-center text-blue-700">
            Loading doctors...
          </p>
        )}

        {error && (
          <p className="rounded-xl bg-red-50 p-5 text-center text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && (
          <Table
            columns={columns}
            rows={rows}
            actions={(record) => (
              <div className="flex items-center gap-2">

                <button
                  type="button"
                  onClick={() => handleEdit(record)}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
                >
                  <FaEdit />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(record)}
                  className="btn-danger inline-flex items-center gap-1"
                >
                  <FaTrash />
                  Delete
                </button>

              </div>
            )}
          />
        )}

      </div>

      <p className="text-center text-xs text-slate-400">
        Lifecare Hospital — Your Health, Our Priority
      </p>

    </div>
  );
}
