import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const emptyItem = { name: '', quantity: 1, price: 0 };

export default function EmployeePlaceOrder() {
  const { dispatch } = useData();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState('online');
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const totalAmount = items.reduce((sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.price) || 0), 0);

  function updateItem(idx, field, value) {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  }

  function addItem() {
    setItems((prev) => [...prev, { ...emptyItem }]);
  }

  function removeItem(idx) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const cleanItems = items
      .map((it) => ({ name: it.name.trim(), quantity: Number(it.quantity) || 0, price: Number(it.price) || 0 }))
      .filter((it) => it.name && it.quantity > 0);

    if (cleanItems.length === 0) {
      setError('Add at least one item with a name and quantity.');
      return;
    }

    const total = cleanItems.reduce((sum, it) => sum + it.quantity * it.price, 0);

    dispatch({
      type: 'ADD_ORDER',
      payload: {
        id: uuidv4(),
        employeeId: currentUser.id,
        orderType,
        items: cleanItems,
        totalAmount: total,
        status: 'pending',
        notes: notes.trim(),
        createdAt: Date.now(),
      },
    });

    setSuccess(true);
    setItems([{ ...emptyItem }]);
    setNotes('');
    setTimeout(() => navigate('/employee/orders'), 1200);
  }

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <h1 className="text-xl font-bold text-gray-900">Place Order</h1>

      {success && (
        <div className="rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
          Order submitted successfully! Redirecting to My Orders…
        </div>
      )}

      <form className="card p-5 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label className="label-field">Order type</label>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setOrderType('online')} className={`rounded-md py-2 text-sm font-medium border ${orderType === 'online' ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 text-gray-700'}`}>Online</button>
            <button type="button" onClick={() => setOrderType('in-store')} className={`rounded-md py-2 text-sm font-medium border ${orderType === 'in-store' ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 text-gray-700'}`}>In-Store</button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="label-field mb-0">Items</label>
            <button type="button" className="text-sm text-primary-600 hover:underline" onClick={addItem}>+ Add item</button>
          </div>
          <div className="space-y-2">
            {items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  className="input-field col-span-6"
                  placeholder="Item name"
                  value={it.name}
                  onChange={(e) => updateItem(idx, 'name', e.target.value)}
                />
                <input
                  type="number"
                  min="1"
                  className="input-field col-span-2"
                  placeholder="Qty"
                  value={it.quantity}
                  onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input-field col-span-3"
                  placeholder="Price"
                  value={it.price}
                  onChange={(e) => updateItem(idx, 'price', e.target.value)}
                />
                <button
                  type="button"
                  className="col-span-1 text-red-500 hover:text-red-700 text-sm"
                  onClick={() => removeItem(idx)}
                  disabled={items.length === 1}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="label-field">Notes (optional)</label>
          <textarea className="input-field" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="text-sm text-gray-500">Total</span>
          <span className="text-lg font-bold text-gray-900">${totalAmount.toFixed(2)}</span>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" className="btn-primary w-full">Submit Order</button>
      </form>
    </div>
  );
}
