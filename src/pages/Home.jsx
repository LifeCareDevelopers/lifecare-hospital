
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getAll } from '../utils/db.js';

import {
  FaHospital,
  FaUserMd,
  FaHeartbeat,
  FaFlask,
  FaAmbulance,
  FaCalendarCheck,
  FaShieldAlt,
  FaClock,
  FaArrowRight,
  FaStethoscope,
  FaUsers,
} from 'react-icons/fa';

const services = [
  {
    title: 'Outpatient Care',
    description: 'General consultations, routine checkups and follow-up care.',
    icon: <FaStethoscope />,
    color: 'bg-blue-100 text-blue-700',
  },
  {
    title: 'Specialist Clinics',
    description: 'Consult experienced specialists across medical departments.',
    icon: <FaUserMd />,
    color: 'bg-teal-100 text-teal-700',
  },
  {
    title: 'Diagnostics',
    description: 'Access laboratory testing and diagnostic services.',
    icon: <FaFlask />,
    color: 'bg-purple-100 text-purple-700',
  },
  {
    title: 'Emergency Care',
    description: 'Find information about urgent medical care and assistance.',
    icon: <FaAmbulance />,
    color: 'bg-red-100 text-red-700',
  },
];

const features = [
  {
    icon: <FaUserMd />,
    title: 'Experienced Doctors',
    description: 'Connect with qualified medical professionals.',
  },
  {
    icon: <FaCalendarCheck />,
    title: 'Easy Appointments',
    description: 'Book and manage appointments online.',
  },
  {
    icon: <FaShieldAlt />,
    title: 'Patient-focused Care',
    description: 'A comfortable and supportive patient experience.',
  },
  {
    icon: <FaClock />,
    title: 'Convenient Access',
    description: 'Access your appointment information when needed.',
  },
];

export default function Home() {
  const { user } = useAuth();

  const doctors = getAll('doctors') || [];
  const patients = getAll('patients') || [];
  const appointments = getAll('appointments') || [];

  const bookingLink = user ? '/book' : '/login';

  return (
    <div className="space-y-16 pb-10">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-800 to-teal-700 text-white shadow-xl">

        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

        <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-teal-300/10 blur-2xl" />

        <div className="relative grid items-center gap-10 px-6 py-16 sm:px-10 md:grid-cols-2 md:px-14 md:py-24">

          <div className="animate-fadeIn">

            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium">
              <FaHeartbeat className="text-teal-300" />
              Welcome to Lifecare Hospital
            </span>

            <h1 className="mb-6 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Your Health,
              <span className="block text-teal-300">
                Our Priority.
              </span>
            </h1>

            <p className="mb-8 max-w-xl text-base leading-7 text-blue-100 sm:text-lg">
              Quality healthcare begins with compassionate people.
              Connect with doctors, book appointments and manage your
              healthcare journey with Lifecare Hospital.
            </p>

            <div className="flex flex-wrap gap-4">

              <Link
                to={user ? bookingLink : '/register'}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-blue-900 shadow-lg transition hover:-translate-y-1 hover:bg-teal-50"
              >
                {user ? 'Book Appointment' : 'Get Started'}
                <FaArrowRight />
              </Link>

              <Link
                to="/doctors"
                className="inline-flex items-center gap-2 rounded-xl border border-white/50 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                Meet Our Doctors
              </Link>

            </div>

          </div>

          {/* HERO ICON */}
          <div className="hidden justify-center md:flex">

            <div className="relative flex h-72 w-72 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-2xl backdrop-blur-sm lg:h-96 lg:w-96">

              <div className="absolute inset-5 rounded-full border border-white/20" />

              <div className="flex h-48 w-48 items-center justify-center rounded-full bg-white text-teal-700 shadow-xl lg:h-64 lg:w-64">
                <FaHospital className="text-8xl lg:text-9xl" />
              </div>

              <div className="absolute -right-3 top-10 rounded-2xl bg-white p-4 text-teal-700 shadow-lg">
                <FaHeartbeat size={30} />
              </div>

              <div className="absolute -bottom-2 left-0 rounded-2xl bg-white p-4 text-blue-800 shadow-lg">
                <FaUserMd size={30} />
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* HOSPITAL STATISTICS */}
      <section className="grid gap-4 sm:grid-cols-3">

        <div className="card flex items-center gap-4 border-l-4 border-teal-500">
          <div className="rounded-xl bg-teal-100 p-4 text-teal-700">
            <FaUserMd size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Our Doctors</p>
            <h3 className="text-2xl font-bold text-blue-950">
              {doctors.length}
            </h3>
          </div>
        </div>

        <div className="card flex items-center gap-4 border-l-4 border-blue-500">
          <div className="rounded-xl bg-blue-100 p-4 text-blue-700">
            <FaUsers size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Registered Patients</p>
            <h3 className="text-2xl font-bold text-blue-950">
              {patients.length}
            </h3>
          </div>
        </div>

        <div className="card flex items-center gap-4 border-l-4 border-purple-500">
          <div className="rounded-xl bg-purple-100 p-4 text-purple-700">
            <FaCalendarCheck size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Appointments</p>
            <h3 className="text-2xl font-bold text-blue-950">
              {appointments.length}
            </h3>
          </div>
        </div>

      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-3xl text-center">

        <span className="font-bold uppercase tracking-widest text-teal-700">
          About Lifecare
        </span>

        <h2 className="section-title mt-3">
          Healthcare With Care and Commitment
        </h2>

        <p className="mt-4 leading-7 text-slate-600">
          At Lifecare Hospital, we believe every patient deserves
          attention, respect and quality healthcare. Our platform
          makes it easier to explore doctors and manage appointments.
        </p>

      </section>

      {/* SERVICES */}
      <section>

        <div className="mb-8 text-center">

          <span className="font-bold uppercase tracking-widest text-teal-700">
            Our Services
          </span>

          <h2 className="section-title mt-3">
            Healthcare Services
          </h2>

          <p className="section-subtitle mt-2">
            Explore the healthcare services available at Lifecare.
          </p>

        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {services.map((service) => (

            <div
              key={service.title}
              className="card card-hover group"
            >

              <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${service.color}`}>
                {service.icon}
              </div>

              <h3 className="mb-3 text-lg font-bold text-blue-950">
                {service.title}
              </h3>

              <p className="text-sm leading-6 text-slate-500">
                {service.description}
              </p>

            </div>

          ))}

        </div>

      </section>

      {/* WHY CHOOSE US */}
      <section className="rounded-3xl bg-blue-50 px-6 py-12 sm:px-10">

        <div className="mb-9 text-center">

          <span className="font-bold uppercase tracking-widest text-teal-700">
            Why Lifecare
          </span>

          <h2 className="section-title mt-3">
            Why Choose Lifecare Hospital?
          </h2>

        </div>

        <div className="grid gap-7 sm:grid-cols-2">

          {features.map((feature) => (

            <div key={feature.title} className="flex gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-xl text-white shadow-md">
                {feature.icon}
              </div>

              <div>

                <h3 className="font-bold text-blue-950">
                  {feature.title}
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {feature.description}
                </p>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* APPOINTMENT CTA */}
      <section className="rounded-3xl bg-gradient-to-r from-teal-700 to-blue-800 px-6 py-12 text-center text-white shadow-lg sm:px-12">

        <FaCalendarCheck className="mx-auto mb-5 text-5xl text-teal-200" />

        <h2 className="text-2xl font-extrabold sm:text-3xl">
          Take the First Step Towards Better Health
        </h2>

        <p className="mx-auto mt-4 max-w-2xl leading-7 text-blue-100">
          Schedule your appointment and take control of your healthcare
          journey with Lifecare Hospital.
        </p>

        <Link
          to={user ? bookingLink : '/register'}
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 font-bold text-teal-800 shadow-md transition hover:-translate-y-1 hover:bg-teal-50"
        >
          {user ? 'Book an Appointment' : 'Register Now'}
          <FaArrowRight />
        </Link>

      </section>

    </div>
  );
}
