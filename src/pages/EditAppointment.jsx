
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';

import Form from '../components/Form.jsx';
import { appointmentFields } from '../utils/fields.js';
import { useAuth } from '../context/AuthContext.jsx';

import {
  FaCalendarCheck,
  FaArrowLeft,
  FaEdit,
  FaHospital,
  FaShieldAlt,
} from 'react-icons/fa';

export default function EditAppointment() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();

  const [appointment, setAppointment] = useState(null);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load appointment, patients and doctors from Django
  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setError('');

        const [appointmentResponse, patientResponse, doctorResponse] =
          await Promise.all([
            fetch(`http://127.0.0.1:8000/api/appointments/${id}/`),
            fetch('http://127.0.0.1:8000/api/patients/'),
            fetch('http://127.0.0.1:8000/api/doctors/'),
          ]);

        if (
          !appointmentResponse.ok ||
          !patientResponse.ok ||
          !doctorResponse.ok
        ) {
          throw new Error('Appointment record could not be loaded.');
        }

        const appointmentData = await appointmentResponse.json();
        const patientData = await patientResponse.json();
        const doctorData = await doctorResponse.json();

        if (!active) return;

        const myPatient = patientData.find(
          (p) =>
            p.email?.toLowerCase() === user?.email?.toLowerCase()
        );

        // Check patient ownership
        if (
          user?.role !== 'admin' &&
          (!myPatient ||
            String(appointmentData.patient) !== String(myPatient.id))
        ) {
          throw new Error('You do not have permission to edit this appointment.');
        }

        setAppointment({
          ...appointmentData,
          patientId: String(appointmentData.patient),
          doctorId: String(appointmentData.doctor),
          date: appointmentData.appointment_date,
          time: appointmentData.appointment_time,
        });

        setPatients(
          user?.role === 'admin'
            ? patientData
            : patientData.filter(
                (p) => String(p.id) === String(myPatient.id)
              )
        );

        setDoctors(
          doctorData.map((doctor) => ({
            id: doctor.id,
            name: doctor.name,
            spec: doctor.specialization,
          }))
        );
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    if (user?.email) loadData();

    return () => {
      active = false;
    };
  }, [id, user?.email, user?.role]);

  const fields = appointmentFields({
    patients,
    doctors,
    futureOnly: true,
  });

  // Update appointment in Django
  const handleSubmit = async (data) => {
    const result = await Swal.fire({
      title: 'Update Appointment?',
      text: 'Do you want to save these appointment changes?',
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
          body: JSON.stringify({
            patient: Number(data.patientId),
            doctor: Number(data.doctorId),
            appointment_date: data.date,
            appointment_time: data.time,
            reason: data.reason,
          }),
        }
      );

      const responseData = await response.json();

      if (!response.ok) {
        const message = Object.values(responseData).flat().join(' ');
        throw new Error(message || 'Unable to update appointment.');
      }

      await Swal.fire({
        title: 'Updated Successfully!',
        text: 'Your appointment details have been updated.',
        icon: 'success',
        confirmButtonColor: '#0f766e',
      });

      nav(
        user?.role === 'admin'
          ? '/admin/appointments'
          : '/my-appointments'
      );
    } catch (err) {
      Swal.fire({
        title: 'Update Failed',
        text: err.message,
        icon: 'error',
        confirmButtonColor: '#0f766e',
      });
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="rounded-2xl bg-blue-50 p-8 text-center font-semibold text-blue-800">
        Loading appointment details...
      </div>
    );
  }

  // Error or permission screen
  if (error || !appointment) {
    return (
      <div className="mx-auto max-w-3xl py-12">
        <div className="card text-center">

          <FaCalendarCheck className="mx-auto mb-4 text-5xl text-slate-300" />

          <h2 className="text-2xl font-bold text-slate-800">
            Appointment Not Found
          </h2>

          <p className="mt-2 text-slate-500">
            {error || 'This appointment does not exist.'}
          </p>

          <button
            onClick={() =>
              nav(user?.role === 'admin' ? '/admin/appointments' : '/my-appointments')
            }
            className="btn mt-5"
          >
            <FaArrowLeft className="mr-2 inline" />
            Back to Appointments
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">

      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-900 via-blue-800 to-teal-700 p-6 text-white shadow-lg sm:p-8">

        <div className="mb-3 flex items-center gap-2 text-blue-100">
          <FaHospital />
          <span className="text-sm font-medium">
            Lifecare Hospital
          </span>
        </div>

        <h1 className="flex items-center gap-3 text-3xl font-bold">
          <FaEdit />
          Edit Appointment
        </h1>

        <p className="mt-2 text-sm text-blue-100">
          Update your appointment details and schedule.
        </p>

      </div>

      {/* Form */}
      <div className="card">

        <div className="mb-6 border-b border-slate-200 pb-4">

          <h2 className="text-xl font-bold text-slate-800">
            Appointment Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Please check your details before saving.
          </p>

        </div>

        <Form
          key={appointment.id}
          fields={fields}
          initial={appointment}
          submitText="Update Appointment"
          onSubmit={handleSubmit}
        />

        <div className="mt-5 flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
          <FaShieldAlt />
          Your appointment information is kept secure.
        </div>

      </div>

      <div className="text-center">
        <button
          onClick={() => nav(-1)}
          className="text-sm font-medium text-slate-500 transition hover:text-teal-700"
        >
          <FaArrowLeft className="mr-1 inline" />
          Go Back
        </button>
      </div>

    </div>
  );
}
