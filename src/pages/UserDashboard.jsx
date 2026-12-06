
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

import {
  FaUser,
  FaUsers,
  FaCalendarCheck,
  FaClock,
  FaHourglassHalf,
  FaUserPlus,
  FaStethoscope,
  FaArrowRight,
  FaHospital,
  FaCheckCircle,
  FaClipboardList,
} from 'react-icons/fa';

export default function UserDashboard() {
  const { user } = useAuth();

  const [patients, setPatients] = useState([]);
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  // Load data from Django API
  useEffect(() => {
    if (!user?.email) {
      setLoading(false);
      return;
    }

    let active = true;

    const loadDashboard = async () => {
      setLoading(true);
      setApiError('');

      try {
        const [patientResponse, appointmentResponse] =
          await Promise.all([
            fetch('http://127.0.0.1:8000/api/patients/'),
            fetch('http://127.0.0.1:8000/api/appointments/'),
          ]);

        if (!patientResponse.ok || !appointmentResponse.ok) {
          throw new Error('Unable to load dashboard data.');
        }

        const allPatients = await patientResponse.json();
        const allAppointments = await appointmentResponse.json();

        const myPatient = allPatients.find(
          (p) =>
            p.email?.toLowerCase() === user.email.toLowerCase()
        );

        if (!active) return;

        setPatients(myPatient ? [myPatient] : []);

        const myAppointments = myPatient
          ? allAppointments.filter(
              (a) => String(a.patient) === String(myPatient.id)
            )
          : [];

        setAppts(myAppointments);
      } catch (error) {
        if (active) {
          setApiError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [user?.email]);

  const pending = appts.filter(
    (a) => a.status === 'Pending'
  ).length;

  const confirmed = appts.filter(
    (a) => a.status === 'Confirmed'
  ).length;

  const stats = [
    {
      label: 'My Patient Profile',
      value: patients.length,
      icon: <FaUsers />,
      color: 'bg-blue-100 text-blue-700',
      border: 'border-blue-500',
    },
    {
      label: 'My Appointments',
      value: appts.length,
      icon: <FaCalendarCheck />,
      color: 'bg-teal-100 text-teal-700',
      border: 'border-teal-500',
    },
    {
      label: 'Pending Appointments',
      value: pending,
      icon: <FaHourglassHalf />,
      color: 'bg-yellow-100 text-yellow-700',
      border: 'border-yellow-500',
    },
    {
      label: 'Confirmed Appointments',
      value: confirmed,
      icon: <FaCheckCircle />,
      color: 'bg-green-100 text-green-700',
      border: 'border-green-500',
    },
  ];

  const actions = [
    {
      title: 'Register Patient',
      description: 'Add a new patient profile.',
      link: '/patients/new',
      icon: <FaUserPlus />,
      color: 'bg-blue-700 hover:bg-blue-800',
    },
    {
      title: 'Book Appointment',
      description: 'Schedule a doctor appointment.',
      link: '/book',
      icon: <FaStethoscope />,
      color: 'bg-teal-700 hover:bg-teal-800',
    },
    {
      title: 'My Appointments',
      description: 'View and manage your bookings.',
      link: '/my-appointments',
      icon: <FaCalendarCheck />,
      color: 'bg-indigo-700 hover:bg-indigo-800',
    },
    {
      title: 'Patient Records',
      description: 'View your registered patients.',
      link: '/patients',
      icon: <FaClipboardList />,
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
              Welcome, {user?.name || 'Patient'}!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              Manage your patient profiles, book appointments and
              keep track of your healthcare activities in one place.
            </p>

            <Link
              to="/book"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-teal-800 shadow-md transition hover:-translate-y-1 hover:bg-teal-50"
            >
              Book an Appointment
              <FaArrowRight />
            </Link>
          </div>

          <div className="hidden h-32 w-32 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 sm:flex">
            <FaUser className="text-6xl text-white" />
          </div>

        </div>
      </section>

      {/* Loading and Error */}
      {loading && (
        <div className="rounded-xl bg-blue-50 p-4 text-blue-700">
          Loading your dashboard...
        </div>
      )}

      {apiError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
          {apiError}
        </div>
      )}

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-blue-950">
            Dashboard Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your healthcare activity at a glance.
          </p>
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

      {/* Quick Actions */}
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-blue-950">
            Quick Actions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Quickly access your important healthcare services.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          {actions.map((action) => (
            <Link
              key={action.title}
              to={action.link}
              className="card card-hover group flex items-center gap-5"
            >
              <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl text-white shadow-md transition ${action.color}`}>
                {action.icon}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-blue-950">
                  {action.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {action.description}
                </p>
              </div>

              <FaArrowRight className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal-700" />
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
              Overview of your appointment requests.
            </p>
          </div>

          <Link
            to="/my-appointments"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900"
          >
            View All
            <FaArrowRight />
          </Link>

        </div>

        <div className="grid gap-4 sm:grid-cols-3">

          <div className="rounded-xl bg-slate-50 p-4">
            <FaCalendarCheck className="mb-3 text-2xl text-teal-700" />

            <p className="text-2xl font-bold text-blue-950">
              {loading ? '...' : appts.length}
            </p>

            <p className="text-sm text-slate-500">
              Total Appointments
            </p>
          </div>

          <div className="rounded-xl bg-yellow-50 p-4">
            <FaClock className="mb-3 text-2xl text-yellow-600" />

            <p className="text-2xl font-bold text-blue-950">
              {loading ? '...' : pending}
            </p>

            <p className="text-sm text-slate-500">
              Waiting for Confirmation
            </p>
          </div>

          <div className="rounded-xl bg-green-50 p-4">
            <FaCheckCircle className="mb-3 text-2xl text-green-600" />

            <p className="text-2xl font-bold text-blue-950">
              {loading ? '...' : confirmed}
            </p>

            <p className="text-sm text-slate-500">
              Confirmed
            </p>
          </div>

        </div>

        {!loading && appts.length === 0 && (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-6 text-center">

            <FaCalendarCheck className="mx-auto mb-3 text-3xl text-slate-400" />

            <p className="font-semibold text-slate-700">
              No appointments yet
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Book your first appointment with Lifecare Hospital.
            </p>

            <Link to="/book" className="btn mt-4">
              Book Now
            </Link>

          </div>
        )}

      </section>

      {/* Profile Information */}
      <section className="rounded-2xl border border-teal-100 bg-teal-50 p-6">

        <div className="flex items-start gap-4">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-xl text-white">
            <FaUser />
          </div>

          <div>
            <h3 className="font-bold text-blue-950">
              Your Lifecare Account
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              Logged in as: <strong>{user?.name}</strong>
            </p>

            <p className="text-sm text-slate-600">
              Email: <strong>{user?.email}</strong>
            </p>

            <p className="text-sm text-slate-600">
              Account role: <strong>{user?.role}</strong>
            </p>
          </div>

        </div>
      </section>

    </div>
  );
}
