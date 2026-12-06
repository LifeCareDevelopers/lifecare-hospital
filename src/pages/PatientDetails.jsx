
import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import {
  FaArrowLeft,
  FaUser,
  FaTrash,
  FaCalendarCheck,
  FaUserMd,
  FaIdCard,
  FaHospital,
} from 'react-icons/fa';

import { patientFields } from '../utils/fields.js';
import { useAuth } from '../context/AuthContext.jsx';

const PATIENT_API = 'http://127.0.0.1:8000/api/patients/';
const APPOINTMENT_API = 'http://127.0.0.1:8000/api/appointments/';
const DOCTOR_API = 'http://127.0.0.1:8000/api/doctors/';

export default function PatientDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;

    const loadDetails = async () => {
      try {
        setLoading(true);
        setNotFound(false);

        const [patientRes, appointmentRes, doctorRes] =
          await Promise.all([
            fetch(`${PATIENT_API}${id}/`),
            fetch(APPOINTMENT_API),
            fetch(DOCTOR_API),
          ]);

        if (!patientRes.ok) {
          if (patientRes.status === 404) {
            setNotFound(true);
            return;
          }

          throw new Error('Unable to load patient details');
        }

        if (!appointmentRes.ok || !doctorRes.ok) {
          throw new Error('Unable to load related records');
        }

        const patientData = await patientRes.json();
        const appointmentData = await appointmentRes.json();
        const doctorData = await doctorRes.json();

        if (!active) return;

        setPatient(patientData);

        setAppointments(
          appointmentData.filter(
            (appointment) =>
              Number(appointment.patient) === Number(id)
          )
        );

        setDoctors(doctorData);
      } catch (error) {
        if (active) {
          Swal.fire('Error', error.message, 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDetails();

    return () => {
      active = false;
    };
  }, [id]);

  const hasAccess =
    patient &&
    (user?.role === 'admin' ||
      patient.email?.toLowerCase() === user?.email?.toLowerCase());

  // Delete Patient
  const handleDelete = async () => {
    const result = await Swal.fire({
      title: 'Delete Patient?',
      text: `Are you sure you want to delete ${patient.name}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(`${PATIENT_API}${id}/`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Unable to delete patient');
      }

      await Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Patient and related appointment records deleted successfully.',
        confirmButtonColor: '#0f766e',
      });

      navigate('/patients');
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
    }
  };

  const statusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      case 'completed':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  if (loading) {
    return (
      <div className="card py-12 text-center text-slate-500">
        Loading patient details...
      </div>
    );
  }

  if (notFound || !hasAccess) {
    return (
      <div className="card py-12 text-center">
        <FaUser className="mx-auto mb-4 text-5xl text-slate-300" />

        <h2 className="text-xl font-bold text-blue-950">
          Patient Not Found
        </h2>

        <p className="mt-2 text-slate-500">
          Patient record does not exist or you do not have permission to view it.
        </p>

        <Link
          to="/patients"
          className="btn mt-5 inline-flex items-center gap-2"
        >
          <FaArrowLeft />
          Back to Patients
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/patients"
            className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900"
          >
            <FaArrowLeft />
            Back to Patients
          </Link>

          <p className="flex items-center gap-2 text-sm font-semibold text-teal-700">
            <FaHospital />
            LIFECARE HOSPITAL
          </p>

          <h2 className="mt-2 text-3xl font-bold text-blue-950">
            Patient Details
          </h2>

          <p className="mt-1 text-slate-500">
            View patient information and appointment records.
          </p>
        </div>

        {user?.role === 'admin' && (
          <button
            type="button"
            onClick={handleDelete}
            className="btn-danger inline-flex items-center gap-2 px-4 py-2"
          >
            <FaTrash />
            Delete Patient
          </button>
        )}
      </div>

      {/* Patient Profile */}
      <section className="card overflow-hidden !p-0">
        <div className="bg-gradient-to-r from-blue-950 to-teal-700 p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20">
              <FaUser size={30} />
            </div>

            <div>
              <h3 className="text-2xl font-bold">
                {patient.name || 'Patient'}
              </h3>

              <p className="mt-1 text-sm text-teal-100">
                Lifecare Hospital Patient Profile
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-blue-950">
            <FaIdCard className="text-teal-700" />
            Personal Information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {patientFields
              .filter((field) => field.name !== 'password')
              .map((field) => {
                const key =
                  field.name === 'bloodGroup'
                    ? 'bloodGroup'
                    : field.name;

                return (
                  <div
                    key={field.name}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <p className="mb-2 text-xs font-semibold text-slate-500">
                      {field.label.replace(/ \(.*\)/, '')}
                    </p>

                    <p className="break-words font-medium text-slate-800">
                      {patient[key] !== undefined &&
                      patient[key] !== null &&
                      patient[key] !== ''
                        ? String(patient[key])
                        : 'Not provided'}
                    </p>
                  </div>
                );
              })}
          </div>
        </div>
      </section>

      {/* Appointment History */}
      <section className="card">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-blue-950">
              <FaCalendarCheck className="text-teal-700" />
              Appointment History
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              All appointments linked to this patient.
            </p>
          </div>

          <span className="rounded-full bg-teal-100 px-3 py-1 text-sm font-semibold text-teal-800">
            {appointments.length} Total
          </span>
        </div>

        {appointments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600">
                  <th className="p-3">Doctor</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => {
                  const doctor = doctors.find(
                    (item) =>
                      Number(item.id) === Number(appointment.doctor)
                  );

                  return (
                    <tr
                      key={appointment.id}
                      className="border-b transition hover:bg-slate-50"
                    >
                      <td className="p-3">
                        <span className="flex items-center gap-2 font-medium text-slate-700">
                          <FaUserMd className="text-teal-700" />
                          {doctor?.name || 'Doctor unavailable'}
                        </span>
                      </td>

                      <td className="whitespace-nowrap p-3">
                        {appointment.appointment_date || '-'}
                      </td>

                      <td className="whitespace-nowrap p-3">
                        {appointment.appointment_time || '-'}
                      </td>

                      <td className="p-3">
                        {appointment.reason || '-'}
                      </td>

                      <td className="p-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(appointment.status)}`}
                        >
                          {appointment.status || 'Unknown'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
            <FaCalendarCheck className="mx-auto mb-3 text-3xl text-slate-300" />

            <p className="font-semibold text-slate-700">
              No Appointments Found
            </p>

            <p className="mt-1 text-sm text-slate-500">
              No appointments are linked to this patient.
            </p>
          </div>
        )}
      </section>

      <p className="text-center text-sm text-slate-400">
        Lifecare Hospital — Your Health, Our Priority
      </p>
    </div>
  );
}
