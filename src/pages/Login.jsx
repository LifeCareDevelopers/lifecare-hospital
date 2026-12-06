
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

import {
  FaHospital,
  FaEnvelope,
  FaLock,
  FaArrowRight,
  FaEye,
  FaEyeSlash,
  FaUserMd,
  FaShieldAlt,
  FaHeartbeat,
} from 'react-icons/fa';

import { useAuth } from '../context/AuthContext.jsx';
import { getAll } from '../utils/db.js';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const location = useLocation();

  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError('');
  };

 
const submit = async (e) => {
  e.preventDefault();
  setError('');

  const email = formData.email.trim().toLowerCase();
  const password = formData.password;

  if (!email || !password) {
    setError('Please enter your email and password.');
    return;
  }

  setLoading(true);

  try {
    const result = await login({ email, password });

    if (result) {
      setError(result);
      return;
    }

    // Check admin account
    const localUsers = getAll('users') || [];
    const admin = localUsers.find(
      (x) =>
        x.email.toLowerCase() === email &&
        x.role === 'admin'
    );

    // Get logged-in patient details
    const patient = JSON.parse(
      localStorage.getItem('lifecare_user') || 'null'
    );

    const loggedInUser = admin || patient;

    if (loggedInUser) {
      const requestedPath = location.state?.from?.pathname;

      const destination =
        requestedPath ||
        (loggedInUser.role === 'admin' ? '/admin' : '/dashboard');

      nav(destination, { replace: true });
    } else {
      setError('User account not found.');
    }
  } catch (error) {
    setError('Unable to login. Please try again.');
  } finally {
    setLoading(false);
  }
};

  const inputStyle =
    'w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-12 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-teal-50 px-4 py-10">

      <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">

        {/* Left Side */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-blue-950 via-blue-800 to-teal-600 p-8 text-white md:p-12">

          <div>
            <div className="mb-12 flex items-center gap-3">
              <div className="rounded-2xl bg-white/20 p-3">
                <FaHospital className="text-4xl" />
              </div>

              <div>
                <h1 className="text-2xl font-bold">
                  Lifecare Hospital
                </h1>
                <p className="text-sm text-blue-100">
                  Healthcare Management System
                </p>
              </div>
            </div>

            <h2 className="text-3xl font-bold leading-tight md:text-4xl">
              Welcome Back!
              <br />
              Your Health Matters.
            </h2>

            <p className="mt-5 leading-7 text-blue-100">
              Login to your account and manage your healthcare
              services with ease. We are always here for your health.
            </p>

            <div className="mt-10 space-y-6">

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/20 p-3">
                  <FaUserMd className="text-2xl" />
                </div>

                <div>
                  <h3 className="font-semibold">Expert Healthcare</h3>
                  <p className="text-sm text-blue-100">
                    Quality medical services
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/20 p-3">
                  <FaShieldAlt className="text-2xl" />
                </div>

                <div>
                  <h3 className="font-semibold">Secure Access</h3>
                  <p className="text-sm text-blue-100">
                    Your information stays protected
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/20 p-3">
                  <FaHeartbeat className="text-2xl" />
                </div>

                <div>
                  <h3 className="font-semibold">Patient Care</h3>
                  <p className="text-sm text-blue-100">
                    Your health is our priority
                  </p>
                </div>
              </div>

            </div>
          </div>

          <p className="mt-12 text-sm text-blue-100">
            © 2026 Lifecare Hospital. All rights reserved.
          </p>

        </div>

        {/* Right Side - Login Form */}
        <div className="flex flex-col justify-center p-8 md:p-12">

          <div className="mb-8">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50">
              <FaHospital className="text-3xl text-teal-600" />
            </div>

            <h2 className="text-3xl font-bold text-gray-800">
              Login Account
            </h2>

            <p className="mt-2 text-gray-500">
              Enter your credentials to access your account.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          <form onSubmit={submit}>

            {/* Email */}
            <div className="mb-6">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Email Address
              </label>

              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-600" />

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputStyle}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="mb-6">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Password
              </label>

              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-600" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  className={inputStyle}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-teal-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="mb-7 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Secure Hospital Login
              </p>

              <FaShieldAlt className="text-teal-600" />
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-800 to-teal-600 py-4 font-bold text-white shadow-lg transition hover:from-blue-900 hover:to-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Logging in...' : 'Login to Account'}
              {!loading && <FaArrowRight />}
            </button>

          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-bold text-teal-700 hover:underline"
            >
              Create Account
            </Link>
          </p>

          {/* Admin Demo */}
          <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <h3 className="mb-2 text-sm font-bold text-blue-900">
              Admin Demo Credentials
            </h3>

            <p className="text-sm text-gray-600">
              Email: admin@hospital.com
            </p>

            <p className="text-sm text-gray-600">
              Password: admin123
            </p>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
            <FaHeartbeat className="text-teal-500" />
            Your Health, Our Priority
          </div>

        </div>
      </div>
    </div>
  );
}
