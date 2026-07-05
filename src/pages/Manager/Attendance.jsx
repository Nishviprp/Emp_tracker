import { useMemo, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { computeTotalHours, daysAgoISO, todayISO } from '../../utils/dateUtils.js';

export default function ManagerAttendance() {
  const { data, dispatch } = useData();
  const { currentUser } = useAuth();

  const myEmployees = useMemo(
    () => data.employees.filter((e) => e.managerId === currentUser.id),
    [data.employees, currentUser.id]
  );
  const myEmployeeIds = useMemo(() => new Set(myEmployees.map((e) => e.id)), [myEmployees]);

  const [employeeFilter, setEmployeeFilter] = useState('all');
  const [startDate, setStartDate] = useState(daysAgoISO(30));
  const [endDate, setEndDate] = useState(todayISO());
  const [editingRow, setEditingRow] = useState(null); // attendance id or 'new'
  const [editForm, setEditForm] = useState({ employeeId: '', date: todayISO(), checkInTime: '', checkOutTime: '', notes: '' });

  const filtered = useMemo(() => {
    return data.attendance
      .filter((a) => myEmployeeIds.has(a.employeeId))
      .filter((a) => employeeFilter === 'all' || a.employeeId === employeeFilter)
      .filter((a) => a.date >= startDate && a.date <= endDate)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [data.attendance, myEmployeeIds, employeeFilter, startDate, endDate]);

  function employeeName(id) {
    return myEmployees.find((e) => e.id === id)?.fullName || 'Unknown';
  }

  function startEdit(row) {
    setEditingRow(row.id);
    setEditForm({
      employeeId: row.employeeId,
      date: row.date,
      checkInTime: row.checkInTime || '',
      checkOutTime: row.checkOutTime || '',
      notes: row.notes || '',
    });
  }

  function startAdd() {
    setEditingRow('new');
    setEditForm({ employeeId: myEmployees[0]?.id || '', date: todayISO(), checkInTime: '', checkOutTime: '', notes: '' });
  }

  function saveEdit() {
    const totalHours = editForm.checkInTime && editForm.checkOutTime
      ? computeTotalHours(editForm.checkInTime, editForm.checkOutTime)
      : 0;

    if (editingRow === 'new') {
      dispatch({
        type: 'ADD_ATTENDANCE',
        payload: {
          id: uuidv4(),
          employeeId: editForm.employeeId,
          date: editForm.date,
          checkInTime: editForm.checkInTime,
          checkOutTime: editForm.checkOutTime,
          totalHours,
          notes: editForm.notes,
          createdAt: Date.now(),
        },
      });
    } else {
      dispatch({
        type: 'UPDATE_ATTENDANCE',
        payload: {
          id: editingRow,
          date: editForm.date,
          checkInTime: editForm.checkInTime,
          checkOutTime: editForm.checkOutTime,
          totalHours,
          notes: editForm.notes,
        },
      });
    }
    setEditingRow(null);
  }

  function exportCSV() {
    const header = ['Employee', 'Date', 'Check In', 'Check Out', 'Total Hours', 'Notes'];
    const rows = filtered.map((a) => [
      employeeName(a.employeeId),
      a.date,
      a.checkInTime || '',
      a.checkOutTime || '',
      a.totalHours,
      (a.notes || '').replace(/[\n,]/g, ' '),
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${startDate}_to_${endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-gray-900">Attendance</h1>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={exportCSV}>Export CSV</button>
          <button className="btn-primary" onClick={startAdd}>+ Add / Fix Record</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="label-field">Employee</label>
          <select className="input-field" value={employeeFilter} onChange={(e) => setEmployeeFilter(e.target.value)}>
            <option value="all">All employees</option>
            {myEmployees.map((e) => (
              <option key={e.id} value={e.id}>{e.fullName}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-field">From</label>
          <input type="date" className="input-field" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div>
          <label className="label-field">To</label>
          <input type="date" className="input-field" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Check In</th>
              <th className="px-4 py-3">Check Out</th>
              <th className="px-4 py-3">Total Hours</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-500">No attendance records in this range.</td></tr>
            )}
            {filtered.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3 font-medium text-gray-900">{employeeName(row.employeeId)}</td>
                <td className="px-4 py-3 text-gray-600">{row.date}</td>
                <td className="px-4 py-3 text-gray-600">{row.checkInTime || '—'}</td>
                <td className="px-4 py-3 text-gray-600">{row.checkOutTime || '—'}</td>
                <td className="px-4 py-3 text-gray-600">{row.totalHours || 0}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[160px] truncate">{row.notes || '—'}</td>
                <td className="px-4 py-3 text-right">
                  <button className="btn-secondary btn-sm" onClick={() => startEdit(row)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="card w-full max-w-md p-5 space-y-4">
            <h2 className="font-semibold text-gray-900">{editingRow === 'new' ? 'Add Attendance Record' : 'Edit Attendance'}</h2>
            {editingRow === 'new' && (
              <div>
                <label className="label-field">Employee</label>
                <select className="input-field" value={editForm.employeeId} onChange={(e) => setEditForm((f) => ({ ...f, employeeId: e.target.value }))}>
                  {myEmployees.map((e) => (
                    <option key={e.id} value={e.id}>{e.fullName}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="label-field">Date</label>
              <input type="date" className="input-field" value={editForm.date} onChange={(e) => setEditForm((f) => ({ ...f, date: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-field">Check-in (e.g. 09:30 AM)</label>
                <input className="input-field" value={editForm.checkInTime} onChange={(e) => setEditForm((f) => ({ ...f, checkInTime: e.target.value }))} placeholder="09:30 AM" />
              </div>
              <div>
                <label className="label-field">Check-out (e.g. 05:30 PM)</label>
                <input className="input-field" value={editForm.checkOutTime} onChange={(e) => setEditForm((f) => ({ ...f, checkOutTime: e.target.value }))} placeholder="05:30 PM" />
              </div>
            </div>
            <div>
              <label className="label-field">Notes</label>
              <textarea className="input-field" rows={2} value={editForm.notes} onChange={(e) => setEditForm((f) => ({ ...f, notes: e.target.value }))} />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button className="btn-secondary" onClick={() => setEditingRow(null)}>Cancel</button>
              <button className="btn-primary" onClick={saveEdit} disabled={!editForm.employeeId || !editForm.date}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
