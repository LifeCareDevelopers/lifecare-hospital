
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';

import {
  FaUserMd,
  FaBriefcaseMedical,
  FaCalendarCheck,
  FaClock,
  FaArrowRight,
  FaStethoscope,
  FaSearch,
  FaHospital,
} from 'react-icons/fa';

const DOCTOR_API = 'http://127.0.0.1:8000/api/doctors/';

export default function DoctorList() {
  const { user } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('All');

  // Fetch doctors from Django database
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(DOCTOR_API);

        if (!response.ok) {
          throw new Error('Unable to load doctors.');
        }

        const data = await response.json();

        const formattedDoctors = data.map((doctor) => ({
          id: doctor.id,
          name: doctor.name,
          spec: doctor.specialization,
          exp: doctor.experience,
          avail: `${doctor.available_days || ''}, ${doctor.available_time || ''}`
            .replace(/^,\s*|,\s*$/g, ''),
        }));

        setDoctors(formattedDoctors);
      } catch (err) {
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  // Get unique specializations
  const specializations = [
    'All',
    ...new Set(
      doctors
        .map((doctor) => doctor.spec)
        .filter(Boolean)
    ),
  ];

  // Search and filter doctors
  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        (doctor.name || '').toLowerCase().includes(searchText) ||
        (doctor.spec || '').toLowerCase().includes(searchText);

      const matchesSpecialization =
        specialization === 'All' ||
        doctor.spec === specialization;

      return matchesSearch && matchesSpecialization;
    });
  }, [doctors, search, specialization]);

  const bookingLink = user ? '/book' : '/login';

  return (
    <div className="space-y-8 pb-10">

      {/* PAGE HEADER */}
      <section className="rounded-3xl bg-gradient-to-r from-blue-950 to-teal-700 px-6 py-10 text-white shadow-lg sm:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-teal-200">
              <FaHospital />
              Lifecare Hospital
            </span>

            <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Meet Our Doctors
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              Find experienced healthcare professionals and choose
              the right doctor for your healthcare needs.
            </p>
          </div>

          <div className="hidden h-24 w-24 items-center justify-center rounded-2xl bg-white/10 sm:flex">
            <FaUserMd className="text-5xl text-white" />
          </div>
        </div>
      </section>

      {/* DOCTOR COUNT */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-blue-950">
            Our Medical Team
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Explore our available doctors and their specializations.
          </p>
        </div>

        <span className="rounded-full bg-teal-100 px-4 py-2 text-sm font-semibold text-teal-800">
          {loading ? 'Loading...' : `${filteredDoctors.length} ${filteredDoctors.length === 1 ? 'Doctor' : 'Doctors'}`}
        </span>
      </div>

      {/* SEARCH AND FILTER */}
      <section className="card">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="doctor-search"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Search Doctor
            </label>

            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

              <input
                id="doctor-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by doctor name or specialization..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="doctor-specialization"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Filter by Specialization
            </label>

            <select
              id="doctor-specialization"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            >
              {specializations.map((spec) => (
                <option key={spec} value={spec}>
                  {spec === 'All' ? 'All Specializations' : spec}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* LOADING */}
      {loading && (
        <div className="card py-12 text-center text-slate-500">
          Loading doctors...
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-700">
          {error}
          <p className="mt-2 text-sm">
            Make sure Django server is running.
          </p>
        </div>
      )}

      {/* DOCTOR CARDS */}
      {!loading && !error && filteredDoctors.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDoctors.map((doctor) => (
            <div
              key={doctor.id}
              className="card card-hover overflow-hidden !p-0"
            >
              {/* CARD HEADER */}
              <div className="flex items-center gap-4 bg-gradient-to-r from-blue-50 to-teal-50 p-5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl text-teal-700 shadow-sm">
                  <FaUserMd />
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-lg font-bold text-blue-950">
                    {doctor.name || 'Doctor'}
                  </h3>

                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
                    <FaStethoscope />
                    {doctor.spec || 'General Physician'}
                  </span>
                </div>
              </div>

              {/* CARD DETAILS */}
              <div className="space-y-4 p-5">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <FaBriefcaseMedical className="text-lg text-teal-700" />

                  <span>
                    <strong className="text-slate-800">
                      {doctor.exp ?? 'N/A'}
                    </strong>{' '}
                    years experience
                  </span>
                </div>

                <div className="flex items-start gap-3 text-sm text-slate-600">
                  <FaClock className="mt-0.5 text-lg text-teal-700" />

                  <span>
                    <strong className="text-slate-800">
                      Availability:
                    </strong>

                    <br />

                    {doctor.avail || 'Contact hospital for availability'}
                  </span>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <Link
                    to={bookingLink}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
                  >
                    <FaCalendarCheck />
                    Book Appointment
                    <FaArrowRight className="ml-auto" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && filteredDoctors.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white px-5 py-14 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-teal-50 text-4xl text-teal-700">
            <FaUserMd />
          </div>

          <h3 className="text-xl font-bold text-blue-950">
            No Doctors Found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {search || specialization !== 'All'
              ? 'No doctors match your search. Try another name or specialization.'
              : 'No doctors have been added yet. Please check again later.'}
          </p>

          {(search || specialization !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSpecialization('All');
              }}
              className="btn mt-5"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
