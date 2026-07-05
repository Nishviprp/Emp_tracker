import { useMemo, useState } from 'react';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  completed: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
};

const PAGE_SIZE = 5;

export default function EmployeeMyOrders() {
  const { data } = useData();
  const { currentUser } = useAuth();

  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [detailOrder, setDetailOrder] = useState(null);

  const filtered = useMemo(() => {
    return data.orders
      .filter((o) => o.employeeId === currentUser.id)
      .filter((o) => statusFilter === 'all' || o.status === statusFilter)
      .filter((o) => typeFilter === 'all' || o.orderType === typeFilter)
      .filter((o) => !dateFilter || new Date(o.createdAt).toISOString().slice(0, 10) === dateFilter)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [data.orders, currentUser.id, statusFilter, typeFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function applyFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-gray-900">My Orders</h1>

      <div className="flex flex-wrap gap-3">
        <select className="input-field max-w-[160px]" value={statusFilter} onChange={(e) => applyFilter(setStatusFilter, e.target.value)}>
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select className="input-field max-w-[160px]" value={typeFilter} onChange={(e) => applyFilter(setTypeFilter, e.target.value)}>
          <option value="all">All types</option>
          <option value="online">Online</option>
          <option value="in-store">In-store</option>
        </select>
        <input type="date" className="input-field max-w-[170px]" value={dateFilter} onChange={(e) => applyFilter(setDateFilter, e.target.value)} />
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pageItems.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">No orders match these filters.</td></tr>
            )}
            {pageItems.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 text-gray-600 capitalize">{o.orderType}</td>
                <td className="px-4 py-3 text-gray-600">{o.items.length} item{o.items.length !== 1 ? 's' : ''}</td>
                <td className="px-4 py-3 text-gray-800 font-medium">${o.totalAmount.toFixed(2)}</td>
                <td className="px-4 py-3"><span className={`badge ${statusStyles[o.status]}`}>{o.status}</span></td>
                <td className="px-4 py-3 text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <button className="btn-secondary btn-sm" onClick={() => setDetailOrder(o)}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm">
          <button className="btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span className="text-gray-500">Page {page} of {totalPages}</span>
          <button className="btn-secondary btn-sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}

      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="card w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Order Details</h2>
              <span className={`badge ${statusStyles[detailOrder.status]}`}>{detailOrder.status}</span>
            </div>
            <p className="text-sm text-gray-600">Type: <span className="capitalize">{detailOrder.orderType}</span></p>
            <ul className="text-sm divide-y divide-gray-100 border border-gray-100 rounded-md">
              {detailOrder.items.map((it, idx) => (
                <li key={idx} className="flex justify-between px-3 py-2">
                  <span>{it.name} × {it.quantity}</span>
                  <span>${(it.price * it.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <p className="text-right font-semibold text-gray-900">Total: ${detailOrder.totalAmount.toFixed(2)}</p>
            {detailOrder.notes && <p className="text-sm text-gray-600">Notes: {detailOrder.notes}</p>}
            <div className="flex justify-end pt-2">
              <button className="btn-secondary" onClick={() => setDetailOrder(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
