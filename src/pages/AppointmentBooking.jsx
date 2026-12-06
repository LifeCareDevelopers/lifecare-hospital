
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import Form from '../components/Form.jsx';
import { appointmentFields } from '../utils/fields.js';
import { useAuth } from '../context/AuthContext.jsx';

import {
  FaCalendarPlus,
  FaHospital,
  FaUserPlus,
  FaUserMd,
  FaArrowLeft,
} from 'react-icons/fa';

export default function AppointmentBooking() {
  const { user } = useAuth();
  const nav = useNavigate();

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load patients and doctors from Django
  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setError('');

        const [patientResponse, doctorResponse] = await Promise.all([
          fetch('http://127.0.0.1:8000/api/patients/'),
          fetch('http://127.0.0.1:8000/api/doctors/'),
        ]);

        if (!patientResponse.ok || !doctorResponse.ok) {
          throw new Error('Unable to load patients or doctors.');
        }

        const patientData = await patientResponse.json();
        const doctorData = await doctorResponse.json();

        if (!active) return;

        const myPatients =
          user?.role === 'admin'
            ? patientData
            : patientData.filter(
                (p) =>
                  p.email?.toLowerCase() ===
                  user?.email?.toLowerCase()
              );

        setPatients(myPatients);

        setDoctors(
          doctorData.map((doctor) => ({
            id: doctor.id,
            name: doctor.name,
            spec: doctor.specialization,
          }))
        );
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [user?.email, user?.role]);

  // Save appointment in Django database
  const handleBooking = async (data) => {
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/appointments/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            patient: Number(data.patientId),
            doctor: Number(data.doctorId),
            appointment_date: data.date,
            appointment_time: data.time,
            reason: data.reason,
            status: 'Pending',
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        const message = Object.values(result)
          .flat()
          .join(' ');

        throw new Error(message || 'Appointment booking failed.');
      }

      await Swal.fire({
        icon: 'success',
        title: 'Appointment Booked!',
        text: 'Your appointment has been saved successfully.',
        confirmButtonColor: '#0f766e',
      });

      nav(
        user?.role === 'admin'
          ? '/admin/appointments'
          : '/my-appointments'
      );
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Booking Failed',
        text: err.message || 'Please try again.',
        confirmButtonColor: '#0f766e',
      });
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-blue-50 p-8 text-center font-semibold text-blue-800">
        Loading patients and doctors...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-600">
        <p>{error}</p>
        <p className="mt-2 text-sm">
          Please check that your Django server is running.
        </p>
      </div>
    );
  }

  // Patient registration check
  if (!patients.length) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-blue-100 bg-white p-8 text-center shadow-lg">

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-3xl text-blue-700">
          <FaUserPlus />
        </div>

        <h2 className="mt-5 text-2xl font-bold text-blue-950">
          Register a Patient First
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          You need to register a patient profile before booking
          an appointment at Lifecare Hospital.
        </p>

        <Link
          to="/patients/new"
          className="btn mt-6 inline-flex items-center gap-2"
        >
          <FaUserPlus />
          Register Patient
        </Link>

      </div>
    );
  }

  // Doctor availability check
  if (!doctors.length) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-blue-100 bg-white p-8 text-center shadow-lg">

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-3xl text-teal-700">
          <FaUserMd />
        </div>

        <h2 className="mt-5 text-2xl font-bold text-blue-950">
          No Doctors Available
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Currently, no doctors have been added to Lifecare Hospital.
          Please contact the administrator.
        </p>

        {user?.role === 'admin' && (
          <Link
            to="/admin/doctors"
            className="btn mt-6 inline-flex items-center gap-2"
          >
            <FaUserMd />
            Add Doctors
          </Link>
        )}

      </div>
    );
  }

  const fields = appointmentFields({
    patients,
    doctors,
    futureOnly: true,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">

      {/* Page Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-950 via-blue-800 to-teal-700 p-7 text-white shadow-xl sm:p-9">

        <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10" />

        <div className="relative">

          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold">
            <FaHospital />
            Lifecare Hospital
          </span>

          <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">
            Book an Appointment
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
            Schedule your visit with our experienced doctors.
            Your health is our priority.
          </p>

        </div>
      </section>

      {/* Appointment Form */}
      <section className="card">

        <div className="mb-6 flex items-center gap-4 border-b border-slate-100 pb-5">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-xl text-teal-700">
            <FaCalendarPlus />
          </div>

          <div>
            <h2 className="text-xl font-bold text-blue-950">
              Appointment Details
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Fill in the details below to book your appointment.
            </p>
          </div>

        </div>

        <Form
          fields={fields}
          submitText="Book Appointment"
          onSubmit={handleBooking}
        />

        <div className="mt-5 border-t border-slate-100 pt-4">
          <Link
            to={user?.role === 'admin' ? '/admin' : '/dashboard'}
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900"
          >
            <FaArrowLeft />
            Back to Dashboard
          </Link>
        </div>

      </section>

    </div>
  );
}
