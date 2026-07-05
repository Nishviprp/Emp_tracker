import { useMemo, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { hashPassword } from '../../utils/crypto.js';
import ConfirmModal from '../../components/common/ConfirmModal.jsx';

const emptyForm = {
  fullName: '',
  email: '',
  phoneNumber: '',
  employmentStatus: 'active',
  password: '',
};

export default function ManagerEmployees() {
  const { data, dispatch } = useData();
  const { currentUser } = useAuth();

  const myEmployees = useMemo(
    () => data.employees.filter((e) => e.managerId === currentUser.id),
    [data.employees, currentUser.id]
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = myEmployees.filter((e) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q || e.fullName.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || (e.phoneNumber || '').includes(q);
    const matchesStatus = statusFilter === 'all' || e.employmentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setShowForm(true);
  }

  function openEdit(emp) {
    setEditingId(emp.id);
    setForm({
      fullName: emp.fullName,
      email: emp.email,
      phoneNumber: emp.phoneNumber || '',
      employmentStatus: emp.employmentStatus,
      password: '',
    });
    setError('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const normalizedEmail = form.email.trim().toLowerCase();

    if (editingId) {
      const duplicate = data.employees.some((emp) => emp.id !== editingId && emp.email.toLowerCase() === normalizedEmail);
      if (duplicate) {
        setError('Another employee already uses this email.');
        return;
      }
      const payload = {
        id: editingId,
        fullName: form.fullName.trim(),
        email: normalizedEmail,
        phoneNumber: form.phoneNumber.trim(),
        employmentStatus: form.employmentStatus,
      };
      if (form.password) {
        payload.password = await hashPassword(form.password);
      }
      dispatch({ type: 'UPDATE_EMPLOYEE', payload });
    } else {
      const duplicate = data.employees.some((emp) => emp.email.toLowerCase() === normalizedEmail);
      if (duplicate) {
        setError('An employee with this email already exists.');
        return;
      }
      if (!form.password || form.password.length < 4) {
        setError('Please set a temporary password (min 4 characters).');
        return;
      }
      const employee = {
        id: uuidv4(),
        managerId: currentUser.id,
        fullName: form.fullName.trim(),
        email: normalizedEmail,
        phoneNumber: form.phoneNumber.trim(),
        employmentStatus: form.employmentStatus,
        password: await hashPassword(form.password),
        dateHired: Date.now(),
        createdAt: Date.now(),
      };
      dispatch({ type: 'ADD_EMPLOYEE', payload: employee });
    }
    setShowForm(false);
  }

  function confirmDelete(emp) {
    setDeleteTarget(emp);
  }

  function performDelete() {
    dispatch({ type: 'DELETE_EMPLOYEE', payload: deleteTarget.id });
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-gray-900">Employees</h1>
        <button className="btn-primary" onClick={openAdd}>+ Add Employee</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          className="input-field max-w-xs"
          placeholder="Search name, email, phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input-field max-w-[160px]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Hired</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-500">No employees found.</td>
              </tr>
            )}
            {filtered.map((emp) => (
              <tr key={emp.id}>
                <td className="px-4 py-3 font-medium text-gray-900">{emp.fullName}</td>
                <td className="px-4 py-3 text-gray-600">{emp.email}</td>
                <td className="px-4 py-3 text-gray-600">{emp.phoneNumber || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${emp.employmentStatus === 'active' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {emp.employmentStatus}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{new Date(emp.dateHired).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button className="btn-secondary btn-sm" onClick={() => openEdit(emp)}>Edit</button>
                  <button className="btn-danger btn-sm" onClick={() => confirmDelete(emp)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form className="card w-full max-w-md p-5 space-y-4" onSubmit={handleSubmit}>
            <h2 className="font-semibold text-gray-900">{editingId ? 'Edit Employee' : 'Add Employee'}</h2>
            <div>
              <label className="label-field">Full name</label>
              <input className="input-field" required value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} />
            </div>
            <div>
              <label className="label-field">Email</label>
              <input type="email" className="input-field" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
            <div>
              <label className="label-field">Phone number</label>
              <input className="input-field" value={form.phoneNumber} onChange={(e) => setForm((f) => ({ ...f, phoneNumber: e.target.value }))} />
            </div>
            <div>
              <label className="label-field">Employment status</label>
              <select className="input-field" value={form.employmentStatus} onChange={(e) => setForm((f) => ({ ...f, employmentStatus: e.target.value }))}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="label-field">{editingId ? 'Reset password (optional)' : 'Temporary password'}</label>
              <input
                type="password"
                className="input-field"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder={editingId ? 'Leave blank to keep current password' : ''}
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn-primary">{editingId ? 'Save changes' : 'Add employee'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete employee?"
        message={`This will remove ${deleteTarget?.fullName || ''} from your team. Their historical attendance and orders will be kept for records.`}
        confirmLabel="Delete"
        danger
        onConfirm={performDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
