import { useMemo, useState } from 'react';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  completed: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
};

const nextStatus = {
  pending: 'completed',
  completed: 'cancelled',
  cancelled: 'pending',
};

export default function ManagerOrders() {
  const { data, dispatch } = useData();
  const { currentUser } = useAuth();

  const myEmployees = useMemo(
    () => data.employees.filter((e) => e.managerId === currentUser.id),
    [data.employees, currentUser.id]
  );
  const myEmployeeIds = useMemo(() => new Set(myEmployees.map((e) => e.id)), [myEmployees]);

  const [employeeFilter, setEmployeeFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [detailOrder, setDetailOrder] = useState(null);

  const filtered = useMemo(() => {
    return data.orders
      .filter((o) => myEmployeeIds.has(o.employeeId))
      .filter((o) => employeeFilter === 'all' || o.employeeId === employeeFilter)
      .filter((o) => typeFilter === 'all' || o.orderType === typeFilter)
      .filter((o) => statusFilter === 'all' || o.status === statusFilter)
      .filter((o) => !dateFilter || new Date(o.createdAt).toISOString().slice(0, 10) === dateFilter)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [data.orders, myEmployeeIds, employeeFilter, typeFilter, statusFilter, dateFilter]);

  function employeeName(id) {
    return myEmployees.find((e) => e.id === id)?.fullName || 'Unknown';
  }

  function advanceStatus(order) {
    dispatch({ type: 'UPDATE_ORDER', payload: { id: order.id, status: nextStatus[order.status] } });
  }

  function setStatus(order, status) {
    dispatch({ type: 'UPDATE_ORDER', payload: { id: order.id, status } });
    setDetailOrder((d) => (d && d.id === order.id ? { ...d, status } : d));
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-gray-900">Orders</h1>

      <div className="flex flex-wrap gap-3">
        <select className="input-field max-w-[180px]" value={employeeFilter} onChange={(e) => setEmployeeFilter(e.target.value)}>
          <option value="all">All employees</option>
          {myEmployees.map((e) => (
            <option key={e.id} value={e.id}>{e.fullName}</option>
          ))}
        </select>
        <select className="input-field max-w-[160px]" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">All types</option>
          <option value="online">Online</option>
          <option value="in-store">In-store</option>
        </select>
        <select className="input-field max-w-[160px]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input type="date" className="input-field max-w-[170px]" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-500">No orders match these filters.</td></tr>
            )}
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 font-medium text-gray-900">{employeeName(o.employeeId)}</td>
                <td className="px-4 py-3 text-gray-600 capitalize">{o.orderType}</td>
                <td className="px-4 py-3 text-gray-600">{o.items.length} item{o.items.length !== 1 ? 's' : ''}</td>
                <td className="px-4 py-3 text-gray-800 font-medium">${o.totalAmount.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${statusStyles[o.status]}`}>{o.status}</span>
                </td>
                <td className="px-4 py-3 text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button className="btn-secondary btn-sm" onClick={() => setDetailOrder(o)}>Details</button>
                  <button className="btn-primary btn-sm" onClick={() => advanceStatus(o)}>
                    Mark {nextStatus[o.status]}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="card w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Order Details</h2>
              <span className={`badge ${statusStyles[detailOrder.status]}`}>{detailOrder.status}</span>
            </div>
            <p className="text-sm text-gray-600">Employee: <span className="font-medium text-gray-900">{employeeName(detailOrder.employeeId)}</span></p>
            <p className="text-sm text-gray-600">Type: <span className="capitalize">{detailOrder.orderType}</span></p>
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Items</p>
              <ul className="text-sm divide-y divide-gray-100 border border-gray-100 rounded-md">
                {detailOrder.items.map((it, idx) => (
                  <li key={idx} className="flex justify-between px-3 py-2">
                    <span>{it.name} × {it.quantity}</span>
                    <span>${(it.price * it.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-right font-semibold text-gray-900">Total: ${detailOrder.totalAmount.toFixed(2)}</p>
            {detailOrder.notes && <p className="text-sm text-gray-600">Notes: {detailOrder.notes}</p>}
            <div className="flex gap-2 justify-end pt-2">
              <select
                className="input-field max-w-[160px]"
                value={detailOrder.status}
                onChange={(e) => setStatus(detailOrder, e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button className="btn-secondary" onClick={() => setDetailOrder(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
