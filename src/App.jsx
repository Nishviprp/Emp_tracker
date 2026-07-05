import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import ManagerLayout from './components/Layout/ManagerLayout.jsx';
import EmployeeLayout from './components/Layout/EmployeeLayout.jsx';

import LoginPage from './pages/Auth/LoginPage.jsx';

import ManagerDashboard from './pages/Manager/Dashboard.jsx';
import ManagerEmployees from './pages/Manager/Employees.jsx';
import ManagerAttendance from './pages/Manager/Attendance.jsx';
import ManagerOrders from './pages/Manager/Orders.jsx';

import EmployeeCheckInOut from './pages/Employee/CheckInOut.jsx';
import EmployeeAttendanceHistory from './pages/Employee/AttendanceHistory.jsx';
import EmployeePlaceOrder from './pages/Employee/PlaceOrder.jsx';
import EmployeeMyOrders from './pages/Employee/MyOrders.jsx';
import EmployeeProfile from './pages/Employee/Profile.jsx';

function HomeRedirect() {
  const { currentUser, initializing } = useAuth();
  if (initializing) return null;
  if (!currentUser) return <Navigate to="/login" replace />;
  return <Navigate to={currentUser.role === 'manager' ? '/manager/dashboard' : '/employee/dashboard'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/manager"
        element={
          <ProtectedRoute role="manager">
            <ManagerLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<ManagerDashboard />} />
        <Route path="employees" element={<ManagerEmployees />} />
        <Route path="attendance" element={<ManagerAttendance />} />
        <Route path="orders" element={<ManagerOrders />} />
      </Route>

      <Route
        path="/employee"
        element={
          <ProtectedRoute role="employee">
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<EmployeeCheckInOut />} />
        <Route path="attendance" element={<EmployeeAttendanceHistory />} />
        <Route path="orders/new" element={<EmployeePlaceOrder />} />
        <Route path="orders" element={<EmployeeMyOrders />} />
        <Route path="profile" element={<EmployeeProfile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
