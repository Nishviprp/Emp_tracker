import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const navItems = [
  { to: '/employee/dashboard', label: 'Check In/Out' },
  { to: '/employee/attendance', label: 'My Attendance' },
  { to: '/employee/orders/new', label: 'Place Order' },
  { to: '/employee/orders', label: 'My Orders' },
  { to: '/employee/profile', label: 'Profile' },
];

export default function EmployeeLayout() {
  const { currentUser, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-16">
          <span className="text-lg font-bold text-primary-700">Employee Tracker</span>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 hidden sm:inline">{currentUser?.fullName}</span>
            <button className="btn-secondary btn-sm" onClick={logout}>Log out</button>
          </div>
        </div>
        <nav className="max-w-5xl mx-auto px-2 flex overflow-x-auto border-t border-gray-100">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3 py-2.5 text-sm whitespace-nowrap font-medium ${
                  isActive ? 'text-primary-700 border-b-2 border-primary-600' : 'text-gray-600'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
