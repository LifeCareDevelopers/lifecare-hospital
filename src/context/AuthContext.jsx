
import { createContext, useContext, useState } from 'react';

import {
  getAll,
  add,
  getSession,
  setSession,
} from '../utils/db.js';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession());

  // Login
  
  // Login
  const login = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    // Existing local admin login
    const users = getAll('users') || [];
    const admin = users.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail &&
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
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return 'Invalid email or password.';
      }

      const patientsResponse = await fetch(
        'http://127.0.0.1:8000/api/patients/'
      );

      if (!patientsResponse.ok) {
        return 'Could not load patient details.';
      }

      const patients = await patientsResponse.json();

      const patient = patients.find(
        (p) => p.email.toLowerCase() === normalizedEmail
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
      return 'Unable to connect to the server. Please try again.';
    }
  };

  // Register
  const register = (data) => {
  const normalizedEmail = data.email.trim().toLowerCase();

  const users = getAll('users') || [];

  const existingUser = users.some(
    (u) => u.email.toLowerCase() === normalizedEmail
  );

  if (existingUser) {
    return 'This email is already registered.';
  }

  const { password, ...safeData } = data;

  const newUser = add('users', {
    ...safeData,
    email: normalizedEmail,
    role: 'patient',
  });

  setSession(newUser.id);
  setUser(newUser);

  return null;
};

  // Logout
  const logout = () => {
    setSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
