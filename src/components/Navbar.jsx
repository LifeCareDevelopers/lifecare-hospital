
import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

import {
  FaHospital,
  FaHome,
  FaUserMd,
  FaUsers,
  FaCalendarCheck,
  FaSignInAlt,
  FaUserPlus,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaTachometerAlt,
  FaUserCircle,
} from 'react-icons/fa';

export default function Navbar() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-white text-teal-700 shadow-md'
        : 'text-white hover:bg-white/15'
    }`;

  const items = [
    {
      to: '/',
      label: 'Home',
      icon: <FaHome />,
      end: true,
    },
    {
      to: '/doctors',
      label: 'Doctors',
      icon: <FaUserMd/>,
    },

    ...(user
      ? user.role === 'admin'
        ? [
            {
              to: '/admin',
              label: 'Dashboard',
              icon: <FaTachometerAlt />,
              end: true,
            },
            {
              to: '/admin/doctors',
              label: 'Doctors',
              icon: <FaUserMd />,
            },
            {
              to: '/admin/patients',
              label: 'Patients',
              icon: <FaUsers />,
            },
            {
              to: '/admin/appointments',
              label: 'Appointments',
              icon: <FaCalendarCheck />,
            },
          ]
        : [
            {
              to: '/dashboard',
              label: 'Dashboard',
              icon: <FaTachometerAlt />,
            },
            {
              to: '/patients',
              label: 'Patients',
              icon: <FaUsers />,
            },
            {
              to: '/book',
              label: 'Book Appointment',
              icon: <FaCalendarCheck />,
            },
            {
              to: '/my-appointments',
              label: 'My Appointments',
              icon: <FaCalendarCheck />,
            },
          ]
      : [
          {
            to: '/login',
            label: 'Login',
            icon: <FaSignInAlt />,
          },
          {
            to: '/register',
            label: 'Register',
            icon: <FaUserPlus />,
          },
        ]),
  ];

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-blue-900 via-blue-800 to-teal-700 text-white shadow-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="flex min-h-20 items-center justify-between gap-3">

          {/* LOGO */}
          <NavLink to="/" className="flex shrink-0 items-center gap-3">
            <div className="rounded-xl bg-white p-3 text-teal-700 shadow-md">
              <FaHospital size={25} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-wide sm:text-2xl">
                Lifecare Hospital
              </h1>
              <p className="text-xs text-blue-100">
                Your Health, Our Priority
              </p>
            </div>
          </NavLink>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden items-center gap-1 xl:flex">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={linkClass}
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}

            {user && (
              <div className="ml-2 flex items-center gap-2 border-l border-white/20 pl-3">
                <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
                  <FaUserCircle className="text-lg text-teal-200" />
                  <span className="max-w-28 truncate text-sm font-medium">
                    {user.name || 'User'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm font-medium transition hover:bg-red-600"
                >
                  <FaSignOutAlt />
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMenuOpen((previous) => !previous)}
            className="rounded-lg p-2 transition hover:bg-white/15 xl:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>
        </div>

        {/* MOBILE / TABLET NAVIGATION */}
        {menuOpen && (
          <div className="space-y-2 border-t border-white/20 pb-4 pt-3 xl:hidden">

            {user && (
              <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/10 p-3">
                <FaUserCircle className="text-2xl text-teal-200" />

                <div>
                  <p className="font-semibold">
                    {user.name || 'User'}
                  </p>
                  <p className="text-xs capitalize text-blue-100">
                    {user.role}
                  </p>
                </div>
              </div>
            )}

            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={linkClass}
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}

            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm font-medium transition hover:bg-red-600"
              >
                <FaSignOutAlt />
                Logout
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
