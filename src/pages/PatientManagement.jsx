
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import Form from '../components/Form.jsx';
import Table from '../components/Table.jsx';

import { patientFields } from '../utils/fields.js';
import { patientColumns } from '../components/columns.js';

import { FaEdit, FaTrash, FaTimes, FaUsers } from 'react-icons/fa';

const API = 'http://127.0.0.1:8000/api/patients/';

const passwordField = {
  name: 'password',
  label: 'Password (min 6 chars)',
  type: 'password',
  required: true,
  minLen: 6,
};

export default function PatientManagement() {
  const [patients, setPatients] = useState([]);
  const [edit, setEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formKey, setFormKey] = useState(0);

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

  const handleSubmit = async (data) => {
    try {
      const isEditing = Boolean(edit);

      const payload = {
        name: data.name,
        age: Number(data.age),
        gender: data.gender,
        phone: data.phone,
        email: data.email,
        address: data.address,
      };

      if (!isEditing) {
        payload.password = data.password;
      }

      const response = await fetch(
        isEditing ? `${API}${edit.id}/` : API,
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        const message = Object.entries(result)
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n');

        throw new Error(message || 'Unable to save patient');
      }

      await Swal.fire(
        'Success',
        isEditing
          ? 'Patient updated successfully!'
          : 'Patient added successfully!',
        'success'
      );

      setEdit(null);
      setFormKey((prev) => prev + 1);
      await loadPatients();
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
    }
  };

  const handleEdit = (patient) => {
    setEdit({
      id: patient.id,
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email,
      address: patient.address,
    });

    setFormKey((prev) => prev + 1);
  };

  const handleDelete = async (patient) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Delete ${patient.name}?`,
      icon: 'warning',
      showCancelButton: true,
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

      await Swal.fire(
        'Deleted!',
        'Patient deleted successfully.',
        'success'
      );

      if (edit?.id === patient.id) {
        setEdit(null);
        setFormKey((prev) => prev + 1);
      }

      await loadPatients();
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
    }
  };

  const fields = edit
    ? patientFields
    : [...patientFields, passwordField];

  const initial = edit || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-teal-100 p-3 text-teal-700">
          <FaUsers size={22} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Patient Management
          </h2>
          <p className="text-sm text-slate-500">
            Add, update and manage hospital patients
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-800">
            {edit ? 'Edit Patient' : 'Add New Patient'}
          </h3>

          {edit && (
            <button
              type="button"
              onClick={() => {
                setEdit(null);
                setFormKey((prev) => prev + 1);
              }}
              className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600 hover:bg-slate-200"
            >
              <FaTimes />
              Cancel Edit
            </button>
          )}
        </div>

        <Form
          key={`${edit?.id || 'new'}-${formKey}`}
          fields={fields}
          initial={initial}
          onSubmit={handleSubmit}
          submitText={edit ? 'Update Patient' : 'Add Patient'}
        />
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-slate-800">
          All Patients ({patients.length})
        </h3>

        {loading ? (
          <p className="py-6 text-center text-slate-500">
            Loading patients...
          </p>
        ) : (
          <Table
            columns={patientColumns}
            rows={patients}
            actions={(patient) => (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(patient)}
                  className="rounded-lg bg-blue-100 p-2 text-blue-700 hover:bg-blue-200"
                  title="Edit Patient"
                >
                  <FaEdit />
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(patient)}
                  className="rounded-lg bg-red-100 p-2 text-red-700 hover:bg-red-200"
                  title="Delete Patient"
                >
                  <FaTrash />
                </button>
              </div>
            )}
          />
        )}
      </div>
    </div>
  );
}
