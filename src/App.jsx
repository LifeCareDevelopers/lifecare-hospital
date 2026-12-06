// App.jsx: sirf routing
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import DoctorList from './pages/DoctorList.jsx';
import Register from './pages/Register.jsx';
import Login from './pages/Login.jsx';
import UserDashboard from './pages/UserDashboard.jsx';
import PatientRegistration from './pages/PatientRegistration.jsx';
import PatientList from './pages/PatientList.jsx';
import PatientDetails from './pages/PatientDetails.jsx';
import AppointmentBooking from './pages/AppointmentBooking.jsx';
import MyAppointments from './pages/MyAppointments.jsx';
import EditAppointment from './pages/EditAppointment.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import DoctorManagement from './pages/DoctorManagement.jsx';
import PatientManagement from './pages/PatientManagement.jsx';
import AppointmentManagement from './pages/AppointmentManagement.jsx';

const P = ({ children, admin }) => <ProtectedRoute admin={admin}>{children}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<DoctorList />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<P><UserDashboard /></P>} />
        <Route path="/patients" element={<P><PatientList /></P>} />
        <Route path="/patients/new" element={<P><PatientRegistration /></P>} />
        <Route path="/patients/:id" element={<P><PatientDetails /></P>} />
        <Route path="/book" element={<P><AppointmentBooking /></P>} />
        <Route path="/my-appointments" element={<P><MyAppointments /></P>} />
        <Route path="/appointments/:id/edit" element={<P><EditAppointment /></P>} />
        <Route path="/admin" element={<P admin><AdminDashboard /></P>} />
        <Route path="/admin/doctors" element={<P admin><DoctorManagement /></P>} />
        <Route path="/admin/patients" element={<P admin><PatientManagement /></P>} />
        <Route path="/admin/appointments" element={<P admin><AppointmentManagement /></P>} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}
