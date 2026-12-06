
import { useState } from 'react';
import Swal from 'sweetalert2';

import Form from './Form.jsx';
import Table from './Table.jsx';

import {
  getAll,
  add,
  update,
  remove,
} from '../utils/db.js';

import { useAuth } from '../context/AuthContext.jsx';

import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaUsers,
  FaTimes,
} from 'react-icons/fa';

export default function CrudManager({
  title,
  collection,
  fields,
  columns,
  defaults = {},
}) {
  const { user } = useAuth();

  const [rows, setRows] = useState(() => getAll(collection));
  const [edit, setEdit] = useState(null);
  const [formKey, setFormKey] = useState(0);

  // Refresh records
  const refreshRows = () => {
    setRows(getAll(collection));
  };

  // Add / Update record
  const submit = async (data) => {
    if (edit) {
      update(collection, edit.id, data);
    } else {
      add(collection, {
        ...defaults,
        ownerId: user.id,
        ...data,
      });
    }

    const wasEditing = Boolean(edit);

    setEdit(null);
    setFormKey((prev) => prev + 1);
    refreshRows();

    await Swal.fire({
      icon: 'success',
      title: wasEditing ? 'Updated Successfully!' : 'Added Successfully!',
      text: wasEditing
        ? 'Record updated successfully.'
        : 'New record added successfully.',
      confirmButtonColor: '#0f766e',
    });
  };

  // Edit record
  const handleEdit = (record) => {
    setEdit(record);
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

  // Delete record
  const handleDelete = async (record) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'This record will be permanently deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    remove(collection, record.id);

    if (edit?.id === record.id) {
      setEdit(null);
      setFormKey((prev) => prev + 1);
    }

    refreshRows();

    await Swal.fire({
      icon: 'success',
      title: 'Deleted!',
      text: 'Record deleted successfully.',
      confirmButtonColor: '#0f766e',
    });
  };

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div>
        <p className="text-sm font-semibold text-teal-700">
          LIFECARE HOSPITAL
        </p>

        <h2 className="text-3xl font-bold text-slate-800">
          {title}
        </h2>

        <p className="text-slate-500 mt-1">
          Add, update and manage hospital records.
        </p>
      </div>

      {/* Statistics */}
      <div className="card flex items-center gap-4">
        <div className="bg-teal-100 text-teal-700 p-4 rounded-xl">
          <FaUsers size={25} />
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Total Records
          </p>

          <h3 className="text-2xl font-bold text-slate-800">
            {rows.length}
          </h3>
        </div>
      </div>

      {/* Add / Edit Form */}
      <div className="card">

        <div className="flex items-center justify-between gap-3 mb-6 border-b border-slate-100 pb-4">

          <div className="flex items-center gap-3">

            <div className="bg-teal-100 text-teal-700 p-3 rounded-xl">
              {edit ? <FaEdit size={20} /> : <FaPlus size={20} />}
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800">
                {edit ? 'Edit Record' : 'Add New Record'}
              </h3>

              <p className="text-sm text-slate-500">
                {edit
                  ? 'Update the information below.'
                  : 'Enter information to create a new record.'}
              </p>
            </div>

          </div>

          {edit && (
            <button
              type="button"
              onClick={cancelEdit}
              className="text-red-600 hover:bg-red-50 p-2 rounded-lg"
              title="Cancel editing"
            >
              <FaTimes size={20} />
            </button>
          )}

        </div>

        <Form
          key={`${edit?.id || 'new'}-${formKey}`}
          fields={fields}
          initial={edit || {}}
          onSubmit={submit}
          submitText={edit ? 'Update Record' : 'Add Record'}
        />

      </div>

      {/* Records Table */}
      <div className="card overflow-x-auto">

        <h3 className="text-lg font-bold text-slate-800 mb-4">
          All Records
        </h3>

        <Table
          columns={columns}
          rows={rows}
          actions={(record) => (
            <div className="flex items-center gap-2">

              <button
                type="button"
                onClick={() => handleEdit(record)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1 rounded-lg inline-flex items-center gap-1"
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

      </div>

      <p className="text-center text-xs text-slate-400">
        Lifecare Hospital — Your Health, Our Priority
      </p>

    </div>
  );
}
