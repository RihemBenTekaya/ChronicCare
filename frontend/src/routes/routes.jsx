import RootLayout from '../layouts/RootLayout';
import { GuestRoute, ProtectedRoute } from './ProtectedRoute';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Programs from '../pages/Programs';
import NotFound from '../pages/NotFound';
import PatientDashboard from '../pages/patient/PatientDashboard';
import PatientProfile from '../pages/patient/PatientProfile';
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import PatientDetail from '../pages/doctor/PatientDetail';

// Nested routes: everything lives inside RootLayout, guards are layout routes without a path
export const routes = [
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Home /> },
      {
        element: <GuestRoute />,
        children: [
          { path: 'login', element: <Login /> },
          { path: 'register', element: <Register /> },
        ],
      },
      {
        element: <ProtectedRoute role="user" />,
        children: [
          { path: 'patient', element: <PatientDashboard /> },
          { path: 'patient/profile', element: <PatientProfile /> },
        ],
      },
      {
        element: <ProtectedRoute role="admin" />,
        children: [
          { path: 'doctor', element: <DoctorDashboard /> },
          { path: 'doctor/patients/:id', element: <PatientDetail /> },
        ],
      },
      {
        element: <ProtectedRoute />, // any logged-in user
        children: [{ path: 'programs', element: <Programs /> }],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
];
