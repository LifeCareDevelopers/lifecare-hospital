
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import {
  FaHospital,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaVenusMars,
  FaHeartbeat,
  FaIdCard,
  FaArrowRight,
  FaStethoscope,
} from 'react-icons/fa';

import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: '',
    address: '',
    bloodGroup: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    if (!/^\d{10}$/.test(formData.phone.trim())) {
      setError('Phone number must contain exactly 10 digits.');
      return;
    }

    if (Number(formData.age) < 1 || Number(formData.age) > 120) {
      setError('Please enter a valid age between 1 and 120.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/patients/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            phone: formData.phone.trim(),
            age: Number(formData.age),
            gender: formData.gender,
            address: formData.address.trim(),
            bloodGroup: formData.bloodGroup,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const message = Object.values(data).flat().join(' ');
        throw new Error(message || 'Registration failed.');
      }

      const result = register({
        name: data.name,
        email: data.email,
        role: 'patient',
      });

      if (result) {
        throw new Error(result);
      }

      await Swal.fire({
        title: 'Registration Successful!',
        text: 'Your Lifecare Hospital account has been created.',
        icon: 'success',
        confirmButtonColor: '#0f766e',
      });

      nav('/dashboard', { replace: true });

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    'w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500';

  const iconStyle =
    'absolute left-4 top-1/2 -translate-y-1/2 text-teal-600';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 px-4 py-10">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl">

        <div className="bg-gradient-to-r from-blue-900 to-teal-600 px-8 py-8 text-white">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/20 p-4">
              <FaHospital className="text-4xl" />
            </div>

            <div>
              <h1 className="text-3xl font-bold">
                Lifecare Hospital
              </h1>
              <p className="mt-1 text-blue-100">
                Your Health, Our Priority
              </p>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-2xl font-bold">
              Patient Registration
            </h2>
            <p className="mt-2 text-blue-100">
              Create your account to access our healthcare services.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-10">

          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          <div className="mb-8">
            <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-800">
              <FaUser className="text-teal-600" />
              Personal Information
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full Name
                </label>
                <div className="relative">
                  <FaUser className={iconStyle} />
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputStyle}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <div className="relative">
                  <FaEnvelope className={iconStyle} />
                  <input
                    type="email"
                    name="email"
                    placeholder="example@gmail.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputStyle}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Phone Number
                </label>
                <div className="relative">
                  <FaPhone className={iconStyle} />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter 10 digit phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    className={inputStyle}
                    maxLength="10"
                    pattern="[0-9]{10}"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Age
                </label>
                <div className="relative">
                  <FaCalendarAlt className={iconStyle} />
                  <input
                    type="number"
                    name="age"
                    placeholder="Enter your age"
                    value={formData.age}
                    onChange={handleChange}
                    className={inputStyle}
                    min="1"
                    max="120"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Gender
                </label>
                <div className="relative">
                  <FaVenusMars className={iconStyle} />
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Blood Group
                </label>
                <div className="relative">
                  <FaHeartbeat className={iconStyle} />
                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  >
                    <option value="">Select Blood Group</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(
                      (group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

            </div>
          </div>

          <div className="mb-8">
            <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-800">
              <FaMapMarkerAlt className="text-teal-600" />
              Address Information
            </h3>

            <div className="relative">
              <FaMapMarkerAlt className={iconStyle} />
              <textarea
                name="address"
                placeholder="Enter your complete address"
                value={formData.address}
                onChange={handleChange}
                className={`${inputStyle} min-h-24 resize-none`}
                required
              />
            </div>
          </div>

          <div className="mb-8">
            <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-800">
              <FaLock className="text-teal-600" />
              Account Security
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <FaLock className={iconStyle} />
                  <input
                    type="password"
                    name="password"
                    placeholder="Create password"
                    value={formData.password}
                    onChange={handleChange}
                    className={inputStyle}
                    minLength="6"
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Confirm Password
                </label>
                <div className="relative">
                  <FaIdCard className={iconStyle} />
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={inputStyle}
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>

            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-800 to-teal-600 py-4 font-bold text-white shadow-lg transition hover:from-blue-900 hover:to-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Patient Account'}
            {!loading && <FaArrowRight />}
          </button>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-teal-700 hover:underline"
            >
              Login Here
            </Link>
          </p>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400">
            <FaStethoscope />
            <span>Your Health, Our Priority</span>
          </div>

        </form>
      </div>
    </div>
  );
}
