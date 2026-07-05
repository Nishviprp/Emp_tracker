import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function LoginPage() {
  const { managerLogin, managerRegister, employeeLogin } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('manager'); // 'manager' | 'employee'
  const [mode, setMode] = useState('login'); // 'login' | 'register' (manager only)
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function switchRole(newRole) {
    setRole(newRole);
    setMode('login');
    setError('');
    setForm({ fullName: '', email: '', password: '' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (role === 'manager') {
        if (mode === 'register') {
          if (!form.fullName.trim()) throw new Error('Please enter your full name.');
          if (form.password.length < 4) throw new Error('Password must be at least 4 characters.');
          await managerRegister(form);
        } else {
          await managerLogin(form);
        }
        navigate('/manager/dashboard', { replace: true });
      } else {
        await employeeLogin(form);
        navigate('/employee/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="card w-full max-w-md p-6">
        <h1 className="text-xl font-bold text-center text-primary-700">Employee Tracker</h1>
        <p className="text-center text-sm text-gray-500 mt-1">Time tracking &amp; order management, all local to this device.</p>

        <div className="mt-6 grid grid-cols-2 gap-1 rounded-lg bg-gray-100 p-1">
          <button
            type="button"
            onClick={() => switchRole('manager')}
            className={`rounded-md py-2 text-sm font-medium ${role === 'manager' ? 'bg-white shadow text-primary-700' : 'text-gray-600'}`}
          >
            Manager
          </button>
          <button
            type="button"
            onClick={() => switchRole('employee')}
            className={`rounded-md py-2 text-sm font-medium ${role === 'employee' ? 'bg-white shadow text-primary-700' : 'text-gray-600'}`}
          >
            Employee
          </button>
        </div>

        {role === 'manager' && (
          <div className="mt-4 flex justify-center gap-4 text-sm">
            <button
              type="button"
              className={mode === 'login' ? 'font-semibold text-primary-700' : 'text-gray-500'}
              onClick={() => setMode('login')}
            >
              Login
            </button>
            <span className="text-gray-300">|</span>
            <button
              type="button"
              className={mode === 'register' ? 'font-semibold text-primary-700' : 'text-gray-500'}
              onClick={() => setMode('register')}
            >
              Register
            </button>
          </div>
        )}

        {role === 'employee' && (
          <p className="mt-4 text-center text-xs text-gray-500">
            Employee accounts are created by your manager. Contact them if you don't have credentials.
          </p>
        )}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          {role === 'manager' && mode === 'register' && (
            <div>
              <label className="label-field">Full name</label>
              <input
                className="input-field"
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                required
              />
            </div>
          )}
          <div>
            <label className="label-field">Email</label>
            <input
              type="email"
              className="input-field"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label-field">Password</label>
            <input
              type="password"
              className="input-field"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              required
              minLength={4}
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading
              ? 'Please wait…'
              : role === 'manager'
              ? mode === 'register'
                ? 'Create manager account'
                : 'Log in'
              : 'Log in'}
          </button>
        </form>
      </div>
    </div>
  );
}
