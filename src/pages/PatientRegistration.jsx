
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import Form from '../components/Form.jsx';
import { patientFields } from '../utils/fields.js';
import { useAuth } from '../context/AuthContext.jsx';

import {
  FaHospital,
  FaUserPlus,
  FaClipboardCheck,
  FaShieldAlt,
  FaArrowLeft,
} from 'react-icons/fa';

const PATIENT_API = 'http://127.0.0.1:8000/api/patients/';

export default function PatientRegistration() {
  const { user } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (data) => {
    try {
      const payload = {
        name: data.name,
        age: Number(data.age),
        gender: data.gender,
        phone: data.phone,
        email: data.email.trim().toLowerCase(),
        address: data.address,
      };

      const response = await fetch(PATIENT_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        const message = Object.values(result)
          .flat()
          .join(' ');

        throw new Error(message || 'Unable to register patient.');
      }

      await Swal.fire({
        icon: 'success',
        title: 'Registration Successful!',
        text: 'Patient details have been saved to the database.',
        confirmButtonColor: '#0f766e',
      });

      nav('/patients');
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Registration Failed',
        text: error.message || 'Something went wrong.',
        confirmButtonColor: '#0f766e',
      });
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">

      {/* Page Header */}
      <section className="rounded-3xl bg-gradient-to-r from-blue-950 to-teal-700 p-7 text-white shadow-lg sm:p-10">

        <div className="flex items-center gap-4">

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-3xl">
            <FaHospital />
          </div>

          <div>
            <p className="text-sm font-medium text-teal-200">
              Lifecare Hospital
            </p>

            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Patient Registration
            </h1>
          </div>

        </div>

        <p className="mt-5 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
          Register a new patient by entering the required details below.
          Please ensure that all information is accurate.
        </p>

      </section>

      {/* Information Cards */}
      <section className="grid gap-4 sm:grid-cols-2">

        <div className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-4">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-xl text-white">
            <FaClipboardCheck />
          </div>

          <div>
            <h3 className="font-bold text-blue-950">
              Patient Information
            </h3>

            <p className="text-xs text-slate-600">
              Enter correct patient details.
            </p>
          </div>

        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-teal-100 bg-teal-50 p-4">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-700 text-xl text-white">
            <FaShieldAlt />
          </div>

          <div>
            <h3 className="font-bold text-blue-950">
              Secure Registration
            </h3>

            <p className="text-xs text-slate-600">
              Registration is linked to your account.
            </p>
          </div>

        </div>

      </section>

      {/* Registration Form */}
      <section className="card !p-6 sm:!p-8">

        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-xl text-teal-700">
            <FaUserPlus />
          </div>

          <div>
            <h2 className="text-xl font-bold text-blue-950">
              Patient Details
            </h2>

            <p className="text-sm text-slate-500">
              Fill in the patient registration form.
            </p>
          </div>

        </div>

        <Form
          fields={patientFields}
          submitText="Register Patient"
          onSubmit={handleSubmit}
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

      <p className="text-center text-xs text-slate-500">
        Lifecare Hospital — Your Health, Our Priority
      </p>

    </div>
  );
}
