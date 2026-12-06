
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';

import Table from '../components/Table.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function MyAppointments() {
  const { user } = useAuth();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load appointments from Django
  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError('');

      const [patientResponse, appointmentResponse, doctorResponse] =
        await Promise.all([
          fetch('http://127.0.0.1:8000/api/patients/'),
          fetch('http://127.0.0.1:8000/api/appointments/'),
          fetch('http://127.0.0.1:8000/api/doctors/'),
        ]);

      if (
        !patientResponse.ok ||
        !appointmentResponse.ok ||
        !doctorResponse.ok
      ) {
        throw new Error('Unable to load appointment records.');
      }

      const patients = await patientResponse.json();
      const appointments = await appointmentResponse.json();
      const doctors = await doctorResponse.json();

      const myPatient = patients.find(
        (p) =>
          p.email?.toLowerCase() === user?.email?.toLowerCase()
      );

      if (!myPatient) {
        setRows([]);
        return;
      }

      const myAppointments = appointments
        .filter(
          (a) => String(a.patient) === String(myPatient.id)
        )
        .map((appointment) => {
          const doctor = doctors.find(
            (d) => String(d.id) === String(appointment.doctor)
          );

          return {
            ...appointment,
            patientName: myPatient.name,
            doctorName: doctor?.name || 'Doctor not found',
          };
        });

      setRows(myAppointments);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.email) {
      loadAppointments();
    } else {
      setLoading(false);
    }
  }, [user?.email]);

  // Cancel appointment in Django
  const cancel = async (id) => {
    const result = await Swal.fire({
      title: 'Cancel Appointment?',
      text: 'Are you sure you want to cancel this appointment?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Cancel',
      cancelButtonText: 'No',
      confirmButtonColor: '#dc2626',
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
          body: JSON.stringify({
            status: 'Cancelled',
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Unable to cancel appointment.');
      }

      await Swal.fire({
        icon: 'success',
        title: 'Appointment Cancelled',
        text: 'Your appointment has been cancelled successfully.',
        confirmButtonColor: '#0f766e',
      });

      await loadAppointments();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.message,
        confirmButtonColor: '#0f766e',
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
      render: (row) => row.status || 'Unknown',
    },
  ];

  return (
    <div className="space-y-6 pb-10">

      {/* Page Header */}
      <section className="rounded-3xl bg-gradient-to-r from-blue-950 via-blue-800 to-teal-700 p-7 text-white shadow-xl">

        <h1 className="text-3xl font-extrabold">
          My Appointments
        </h1>

        <p className="mt-2 text-blue-100">
          View and manage your Lifecare Hospital appointments.
        </p>

      </section>

      {/* Loading */}
      {loading && (
        <div className="rounded-xl bg-blue-50 p-5 text-center text-blue-700">
          Loading your appointments...
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
          {error}
        </div>
      )}

      {/* Appointments Table */}
      {!loading && !error && (
        <section className="card">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-bold text-blue-950">
                Appointment Records
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Total Appointments: {rows.length}
              </p>
            </div>

            <button
              onClick={loadAppointments}
              className="btn-sm"
            >
              Refresh
            </button>

          </div>

          {rows.length > 0 ? (
            <Table
              columns={columns}
              rows={rows}
              actions={(row) =>
                ['Cancelled', 'Completed'].includes(row.status)
                  ? null
                  : (
                    <button
                      className="btn-danger"
                      onClick={() => cancel(row.id)}
                    >
                      Cancel
                    </button>
                  )
              }
            />
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">

              <h3 className="font-semibold text-slate-700">
                No Appointments Found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                You have not booked any appointments yet.
              </p>

              <Link to="/book" className="btn mt-5 inline-block">
                + Book Appointment
              </Link>

            </div>
          )}

        </section>
      )}

      <Link
        to="/book"
        className="btn inline-flex items-center gap-2"
      >
        + Book Appointment
      </Link>

    </div>
  );
}
