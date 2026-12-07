
import { createContext, useContext, useState } from 'react';

import {
  getAll,
  getSession,
  setSession,
} from '../utils/db.js';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession());

  // Login
  const login = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    // Existing local admin login
    const users = getAll('users') || [];

    const admin = users.find(
      (u) =>
        u.email?.toLowerCase() === normalizedEmail &&
        u.password === password &&
        u.role === 'admin'
    );

    if (admin) {
      setSession(admin.id);
      setUser(admin);
      return null;
    }

    // Django patient login
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/login/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: normalizedEmail,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return 'Invalid email or password.';
      }

      // Get patient details using returned JWT token
      const patientsResponse = await fetch(
        'http://127.0.0.1:8000/api/patients/',
        {
          headers: {
            Authorization: `Bearer ${data.access}`,
          },
        }
      );

      if (!patientsResponse.ok) {
        return 'Could not load patient details.';
      }

      const patients = await patientsResponse.json();

      const patient = patients.find(
        (p) => p.email?.toLowerCase() === normalizedEmail
      );

      if (!patient) {
        return 'Patient account not found.';
      }

      const loggedInUser = {
        id: patient.id,
        name: patient.name,
        email: patient.email,
        role: 'patient',
      };

      localStorage.setItem('lifecare_access', data.access);
      localStorage.setItem('lifecare_user', JSON.stringify(loggedInUser));

      setUser(loggedInUser);

      return null;
    } catch (error) {
      console.error('Patient login error:', error);
      return 'Unable to connect to the server. Please try again.';
    }
  };

  // Registration is handled by Django through Register.jsx
  const register = () => {
    return null;
  };

  // Logout
  const logout = () => {
    setSession(null);
    localStorage.removeItem('lifecare_access');
    localStorage.removeItem('lifecare_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
