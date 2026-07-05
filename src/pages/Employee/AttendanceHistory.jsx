import { useMemo, useState } from 'react';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { daysAgoISO, todayISO } from '../../utils/dateUtils.js';

export default function EmployeeAttendanceHistory() {
  const { data } = useData();
  const { currentUser } = useAuth();

  const [startDate, setStartDate] = useState(daysAgoISO(30));
  const [endDate, setEndDate] = useState(todayISO());

  const records = useMemo(() => {
    return data.attendance
      .filter((a) => a.employeeId === currentUser.id)
      .filter((a) => a.date >= startDate && a.date <= endDate)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [data.attendance, currentUser.id, startDate, endDate]);

  const totalHours = records.reduce((sum, r) => sum + (r.totalHours || 0), 0);

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-gray-900">My Attendance</h1>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="label-field">From</label>
          <input type="date" className="input-field" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div>
          <label className="label-field">To</label>
          <input type="date" className="input-field" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
        <div className="ml-auto text-sm text-gray-600">
          Total hours in range: <span className="font-semibold text-gray-900">{totalHours.toFixed(2)}</span>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Check In</th>
              <th className="px-4 py-3">Check Out</th>
              <th className="px-4 py-3">Total Hours</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {records.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">No attendance records in this range.</td></tr>
            )}
            {records.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-medium text-gray-900">{r.date}</td>
                <td className="px-4 py-3 text-gray-600">{r.checkInTime || '—'}</td>
                <td className="px-4 py-3 text-gray-600">{r.checkOutTime || 'Still checked in'}</td>
                <td className="px-4 py-3 text-gray-600">{r.totalHours || 0}</td>
                <td className="px-4 py-3 text-gray-500">{r.notes || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
