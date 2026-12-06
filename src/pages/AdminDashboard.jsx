
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  FaUserMd,
  FaUsers,
  FaCalendarCheck,
  FaUserShield,
  FaClock,
  FaCheckCircle,
  FaClipboardList,
  FaArrowRight,
  FaHospital,
  FaPlus,
} from 'react-icons/fa';

const API = 'http://127.0.0.1:8000/api/';

export default function AdminDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load dashboard data from Django
  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      const [doctorRes, patientRes, appointmentRes] =
        await Promise.all([
          fetch(`${API}doctors/`),
          fetch(`${API}patients/`),
          fetch(`${API}appointments/`),
        ]);

      if (!doctorRes.ok || !patientRes.ok || !appointmentRes.ok) {
        throw new Error('Unable to load dashboard data.');
      }

      const [doctorData, patientData, appointmentData] =
        await Promise.all([
          doctorRes.json(),
          patientRes.json(),
          appointmentRes.json(),
        ]);

      setDoctors(doctorData);
      setPatients(patientData);
      setAppointments(appointmentData);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const pending = appointments.filter(
    (a) => a.status === 'Pending'
  ).length;

  const confirmed = appointments.filter(
    (a) => a.status === 'Confirmed'
  ).length;

  const completed = appointments.filter(
    (a) => a.status === 'Completed'
  ).length;

  const stats = [
    {
      label: 'Total Doctors',
      value: doctors.length,
      icon: <FaUserMd />,
      color: 'bg-blue-100 text-blue-700',
      border: 'border-blue-500',
    },
    {
      label: 'Total Patients',
      value: patients.length,
      icon: <FaUsers />,
      color: 'bg-teal-100 text-teal-700',
      border: 'border-teal-500',
    },
    {
      label: 'Total Appointments',
      value: appointments.length,
      icon: <FaCalendarCheck />,
      color: 'bg-purple-100 text-purple-700',
      border: 'border-purple-500',
    },
    {
      label: 'Registered Patients',
      value: patients.length,
      icon: <FaUserShield />,
      color: 'bg-orange-100 text-orange-700',
      border: 'border-orange-500',
    },
  ];

  const management = [
    {
      title: 'Doctor Management',
      description: 'Add, edit and manage hospital doctors.',
      link: '/admin/doctors',
      icon: <FaUserMd />,
      color: 'bg-blue-700 hover:bg-blue-800',
    },
    {
      title: 'Patient Management',
      description: 'View and manage patient records.',
      link: '/admin/patients',
      icon: <FaUsers />,
      color: 'bg-teal-700 hover:bg-teal-800',
    },
    {
      title: 'Appointment Management',
      description: 'Manage and update appointment status.',
      link: '/admin/appointments',
      icon: <FaCalendarCheck />,
      color: 'bg-purple-700 hover:bg-purple-800',
    },
  ];

  return (
    <div className="space-y-8 pb-10">

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-950 via-blue-800 to-teal-700 p-7 text-white shadow-xl sm:p-10">

        <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold">
              <FaHospital />
              Lifecare Hospital
            </span>

            <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">
              Admin Dashboard
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              Welcome to Lifecare Hospital administration.
              Manage doctors, patients and appointments from one place.
            </p>
          </div>

          <div className="hidden h-32 w-32 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 sm:flex">
            <FaUserShield className="text-6xl text-white" />
          </div>

        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center text-red-700">
          {error}
          <p className="mt-1 text-sm">
            Please make sure Django server is running.
          </p>
          <button
            onClick={loadDashboard}
            className="btn mt-3"
            type="button"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-blue-950">
              Hospital Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Overview of your hospital records and activities.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="btn-sm"
          >
            {loading ? 'Loading...' : 'Refresh Data'}
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className={`card card-hover border-l-4 ${stat.border}`}
            >
              <div className="flex items-center justify-between gap-3">

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>

                  <h3 className="mt-2 text-3xl font-extrabold text-blue-950">
                    {loading ? '...' : stat.value}
                  </h3>
                </div>

                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${stat.color}`}>
                  {stat.icon}
                </div>

              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Management */}
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-blue-950">
            Management Sections
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Select a section to manage hospital information.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {management.map((item) => (
            <Link
              key={item.title}
              to={item.link}
              className="card card-hover group flex flex-col gap-5"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl text-white shadow-md ${item.color}`}>
                  {item.icon}
                </div>

                <FaArrowRight className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal-700" />
              </div>

              <div>
                <h3 className="font-bold text-blue-950">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {item.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Appointment Summary */}
      <section className="card">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-xl font-bold text-blue-950">
              Appointment Summary
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Current appointment status across the hospital.
            </p>
          </div>

          <Link
            to="/admin/appointments"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900"
          >
            Manage All
            <FaArrowRight />
          </Link>

        </div>

        <div className="grid gap-4 sm:grid-cols-3">

          <div className="rounded-xl bg-yellow-50 p-4">
            <FaClock className="mb-3 text-2xl text-yellow-600" />

            <p className="text-2xl font-bold text-blue-950">
              {loading ? '...' : pending}
            </p>

            <p className="text-sm text-slate-500">
              Pending Appointments
            </p>
          </div>

          <div className="rounded-xl bg-green-50 p-4">
            <FaCheckCircle className="mb-3 text-2xl text-green-600" />

            <p className="text-2xl font-bold text-blue-950">
              {loading ? '...' : confirmed}
            </p>

            <p className="text-sm text-slate-500">
              Confirmed Appointments
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-4">
            <FaClipboardList className="mb-3 text-2xl text-blue-600" />

            <p className="text-2xl font-bold text-blue-950">
              {loading ? '...' : completed}
            </p>

            <p className="text-sm text-slate-500">
              Completed Appointments
            </p>
          </div>

        </div>

        {!loading && appointments.length === 0 && (
          <p className="mt-5 rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
            No appointments have been booked yet.
          </p>
        )}

      </section>

      {/* Quick Link */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-teal-100 bg-teal-50 p-6 sm:flex-row sm:items-center">

        <div>
          <h3 className="font-bold text-blue-950">
            Manage Hospital Doctors
          </h3>

          <p className="mt-1 text-sm text-slate-600">
            Add new doctors and update their information.
          </p>
        </div>

        <Link
          to="/admin/doctors"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800"
        >
          <FaPlus />
          Manage Doctors
        </Link>

      </section>

    </div>
  );
}
