import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import { todayISO, daysAgoISO, formatDateLong } from '../../utils/dateUtils.js';

export default function ManagerDashboard() {
  const { data } = useData();
  const { currentUser } = useAuth();
  const today = todayISO();
  const weekAgo = daysAgoISO(7);

  const myEmployees = useMemo(
    () => data.employees.filter((e) => e.managerId === currentUser.id),
    [data.employees, currentUser.id]
  );
  const myEmployeeIds = useMemo(() => new Set(myEmployees.map((e) => e.id)), [myEmployees]);

  const todaysAttendance = useMemo(
    () => data.attendance.filter((a) => a.date === today && myEmployeeIds.has(a.employeeId)),
    [data.attendance, today, myEmployeeIds]
  );

  const weekAttendance = useMemo(
    () => data.attendance.filter((a) => a.date >= weekAgo && a.date <= today && myEmployeeIds.has(a.employeeId)),
    [data.attendance, weekAgo, today, myEmployeeIds]
  );

  const myOrders = useMemo(
    () => data.orders.filter((o) => myEmployeeIds.has(o.employeeId)),
    [data.orders, myEmployeeIds]
  );

  const pendingOrders = myOrders.filter((o) => o.status === 'pending');
  const activeEmployees = myEmployees.filter((e) => e.employmentStatus === 'active');

  const recent = [...weekAttendance].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);

  function employeeName(id) {
    return myEmployees.find((e) => e.id === id)?.fullName || 'Unknown';
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Welcome back, {currentUser.fullName}.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Employees" value={myEmployees.length} sub={`${activeEmployees.length} active`} accent="primary" />
        <StatCard label="Present Today" value={todaysAttendance.length} sub={formatDateLong(today)} accent="green" />
        <StatCard label="Total Orders" value={myOrders.length} accent="primary" />
        <StatCard label="Pending Orders" value={pendingOrders.length} sub={pendingOrders.length > 0 ? 'Needs review' : 'All clear'} accent={pendingOrders.length > 0 ? 'amber' : 'green'} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">Recent Attendance (last 7 days)</h2>
            <Link to="/manager/attendance" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-gray-500">No attendance recorded this week.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recent.map((a) => (
                <li key={a.id} className="py-2 flex justify-between text-sm">
                  <span className="font-medium text-gray-800">{employeeName(a.employeeId)}</span>
                  <span className="text-gray-500">{a.date}</span>
                  <span className="text-gray-500">{a.checkInTime || '—'} - {a.checkOutTime || '—'}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">Pending Orders</h2>
            <Link to="/manager/orders" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          {pendingOrders.length === 0 ? (
            <p className="text-sm text-gray-500">No pending orders.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {pendingOrders.slice(0, 8).map((o) => (
                <li key={o.id} className="py-2 flex justify-between text-sm">
                  <span className="font-medium text-gray-800">{employeeName(o.employeeId)}</span>
                  <span className="text-gray-500 capitalize">{o.orderType}</span>
                  <span className="text-gray-700 font-medium">${o.totalAmount.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
