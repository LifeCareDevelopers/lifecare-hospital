
import { Link, Outlet } from 'react-router-dom';

import {
  FaHospital,
  FaHeartbeat,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaArrowRight,
} from 'react-icons/fa';

import Navbar from './Navbar.jsx';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">

      {/* NAVBAR */}
      <Navbar />

      {/* MAIN CONTENT */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="mt-auto bg-gradient-to-r from-blue-950 to-teal-800 text-white">
        <div className="mx-auto max-w-7xl px-6 py-12">

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">

            {/* HOSPITAL INFORMATION */}
            <div>
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-white/15 p-3">
                  <FaHospital className="text-3xl" />
                </div>

                <div>
                  <h2 className="text-xl font-bold">
                    Lifecare Hospital
                  </h2>
                  <p className="text-sm text-blue-200">
                    Your Health, Our Priority
                  </p>
                </div>
              </div>

              <p className="max-w-sm text-sm leading-7 text-blue-100">
                Providing quality healthcare services with
                compassion, care and commitment. Your health
                is our priority.
              </p>
            </div>

            {/* QUICK LINKS */}
            <div>
              <h3 className="mb-5 text-lg font-bold">
                Quick Links
              </h3>

              <div className="flex flex-col gap-3 text-sm text-blue-100">
                <Link to="/" className="flex items-center gap-2 transition hover:translate-x-1 hover:text-white">
                  <FaArrowRight className="text-xs text-teal-300" />
                  Home
                </Link>

                <Link to="/doctors" className="flex items-center gap-2 transition hover:translate-x-1 hover:text-white">
                  <FaArrowRight className="text-xs text-teal-300" />
                  Our Doctors
                </Link>

                <Link to="/login" className="flex items-center gap-2 transition hover:translate-x-1 hover:text-white">
                  <FaArrowRight className="text-xs text-teal-300" />
                  Login
                </Link>

                <Link to="/register" className="flex items-center gap-2 transition hover:translate-x-1 hover:text-white">
                  <FaArrowRight className="text-xs text-teal-300" />
                  Register
                </Link>
              </div>
            </div>

            {/* CONTACT INFORMATION */}
            <div>
              <h3 className="mb-5 text-lg font-bold">
                Contact Us
              </h3>

              <div className="space-y-4 text-sm text-blue-100">
                <div className="flex items-center gap-3">
                  <FaPhoneAlt className="text-teal-300" />
                  <span>+91 98765 43210</span>
                </div>

                <div className="flex items-center gap-3">
                  <FaMapMarkerAlt className="text-teal-300" />
                  <span>India</span>
                </div>
              </div>
            </div>

          </div>

          {/* COPYRIGHT */}
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/20 pt-6 sm:flex-row">
            <p className="text-center text-sm text-blue-200">
              © {new Date().getFullYear()} Lifecare Hospital. All rights reserved.
            </p>

            <div className="flex items-center gap-2 text-sm text-blue-200">
              <FaHeartbeat className="text-teal-300" />
              <span>Your Health, Our Priority</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
