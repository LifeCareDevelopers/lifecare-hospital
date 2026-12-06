
const API_URL = 'http://127.0.0.1:8000/api';

export async function getDoctors() {
  const response = await fetch(`${API_URL}/doctors/`);

  if (!response.ok) {
    throw new Error('Doctors data load nahi hua');
  }

  return response.json();
}

export async function getPatients() {
  const response = await fetch(`${API_URL}/patients/`);

  if (!response.ok) {
    throw new Error('Patients data load nahi hua');
  }

  return response.json();
}

export async function getAppointments() {
  const response = await fetch(`${API_URL}/appointments/`);

  if (!response.ok) {
    throw new Error('Appointments data load nahi hua');
  }

  return response.json();
}
