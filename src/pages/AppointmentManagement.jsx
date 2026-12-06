
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import Table from '../components/Table.jsx';

export default function AppointmentManagement() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load all appointments from Django
  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError('');

      const [appointmentResponse, patientResponse, doctorResponse] =
        await Promise.all([
          fetch('http://127.0.0.1:8000/api/appointments/'),
          fetch('http://127.0.0.1:8000/api/patients/'),
          fetch('http://127.0.0.1:8000/api/doctors/'),
        ]);

      if (
        !appointmentResponse.ok ||
        !patientResponse.ok ||
        !doctorResponse.ok
      ) {
        throw new Error('Unable to load appointment records.');
      }

      const appointments = await appointmentResponse.json();
      const patients = await patientResponse.json();
      const doctors = await doctorResponse.json();

      const formattedRows = appointments.map((appointment) => {
        const patient = patients.find(
          (p) => String(p.id) === String(appointment.patient)
        );

        const doctor = doctors.find(
          (d) => String(d.id) === String(appointment.doctor)
        );

        return {
          ...appointment,
          patientName: patient?.name || 'Patient not found',
          doctorName: doctor?.name || 'Doctor not found',
        };
      });

      setRows(formattedRows);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  // Update appointment status
  const updateStatus = async (id, status) => {
    const result = await Swal.fire({
      title: 'Change Appointment Status?',
      text: `Appointment status will change to ${status}.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Update',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#0f766e',
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/appointments/${id}/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error('Unable to update appointment status.');
      }

      await Swal.fire({
        icon: 'success',
        title: 'Status Updated',
        text: `Appointment is now ${status}.`,
        confirmButtonColor: '#0f766e',
      });

      await loadAppointments();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: err.message,
      });
    }
  };

  // Delete appointment
  const deleteAppointment = async (id) => {
    const result = await Swal.fire({
      title: 'Delete Appointment?',
      text: 'This appointment will be permanently deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'No',
      confirmButtonColor: '#dc2626',
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/appointments/${id}/`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        throw new Error('Unable to delete appointment.');
      }

      await Swal.fire({
        icon: 'success',
        title: 'Deleted',
        text: 'Appointment deleted successfully.',
        confirmButtonColor: '#0f766e',
      });

      await loadAppointments();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Delete Failed',
        text: err.message,
      });
    }
  };

  // Table columns
  const columns = [
    {
      label: 'Patient',
      render: (row) => row.patientName,
    },
    {
      label: 'Doctor',
      render: (row) => row.doctorName,
    },
    {
      label: 'Date',
      render: (row) => row.appointment_date || 'N/A',
    },
    {
      label: 'Time',
      render: (row) => row.appointment_time || 'N/A',
    },
    {
      label: 'Reason',
      render: (row) => row.reason || 'N/A',
    },
    {
      label: 'Status',
      render: (row) => {
        const colors = {
          Pending: 'bg-yellow-100 text-yellow-800',
          Confirmed: 'bg-blue-100 text-blue-800',
          Completed: 'bg-green-100 text-green-800',
          Cancelled: 'bg-red-100 text-red-800',
        };

        return (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              colors[row.status] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {row.status}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 pb-10">

      {/* Header */}
      <section className="rounded-3xl bg-gradient-to-r from-blue-950 via-blue-800 to-teal-700 p-7 text-white shadow-xl">

        <h1 className="text-3xl font-extrabold">
          Appointment Management
        </h1>

        <p className="mt-2 text-sm text-blue-100">
          Manage patient appointments, doctor schedules and appointment status.
        </p>

      </section>

      {/* Statistics */}
      {!loading && !error && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {[
            {
              label: 'Total Appointments',
              value: rows.length,
              color: 'text-blue-700',
            },
            {
              label: 'Pending',
              value: rows.filter((r) => r.status === 'Pending').length,
              color: 'text-yellow-600',
            },
            {
              label: 'Confirmed',
              value: rows.filter((r) => r.status === 'Confirmed').length,
              color: 'text-blue-600',
            },
            {
              label: 'Completed',
              value: rows.filter((r) => r.status === 'Completed').length,
              color: 'text-green-600',
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">{item.label}</p>
              <h2 className={`mt-2 text-3xl font-bold ${item.color}`}>
                {item.value}
              </h2>
            </div>
          ))}

        </div>
      )}

      {/* Appointment Records */}
      <section className="card">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-xl font-bold text-blue-950">
              All Appointment Records
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View and manage all hospital appointments.
            </p>
          </div>

          <button
            onClick={loadAppointments}
            className="btn-sm"
            disabled={loading}
          >
            Refresh
          </button>

        </div>

        {loading && (
          <div className="rounded-xl bg-blue-50 p-6 text-center text-blue-700">
            Loading appointments...
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && (
          rows.length > 0 ? (
            <Table
              columns={columns}
              rows={rows}
              actions={(row) => (
                <div className="flex flex-wrap gap-2">

                  {row.status === 'Pending' && (
                    <button
                      className="btn-sm"
                      onClick={() => updateStatus(row.id, 'Confirmed')}
                    >
                      Confirm
                    </button>
                  )}

                  {row.status === 'Confirmed' && (
                    <button
                      className="btn-sm"
                      onClick={() => updateStatus(row.id, 'Completed')}
                    >
                      Complete
                    </button>
                  )}

                  {!['Cancelled', 'Completed'].includes(row.status) && (
                    <button
                      className="btn-danger"
                      onClick={() => updateStatus(row.id, 'Cancelled')}
                    >
                      Cancel
                    </button>
                  )}

                  <button
                    className="btn-danger"
                    onClick={() => deleteAppointment(row.id)}
                  >
                    Delete
                  </button>

                </div>
              )}
            />
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">

              <h3 className="font-semibold text-slate-700">
                No Appointments Found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                No appointments have been booked yet.
              </p>

            </div>
          )
        )}

      </section>

    </div>
  );
}
