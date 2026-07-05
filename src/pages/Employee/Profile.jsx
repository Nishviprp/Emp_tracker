import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function EmployeeProfile() {
  const { currentUser, changePassword } = useAuth();
  const [showChange, setShowChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleChangePassword(e) {
    e.preventDefault();
    setError('');
    setSuccess(false);
    if (newPassword.length < 4) {
      setError('New password must be at least 4 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    await changePassword({ newPassword });
    setSuccess(true);
    setNewPassword('');
    setConfirmPassword('');
    setShowChange(false);
  }

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <h1 className="text-xl font-bold text-gray-900">My Profile</h1>

      {success && (
        <div className="rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
          Password updated successfully.
        </div>
      )}

      <div className="card p-5 space-y-4">
        <div>
          <p className="text-xs uppercase text-gray-400 font-medium">Full name</p>
          <p className="text-gray-900">{currentUser.fullName}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-gray-400 font-medium">Email</p>
          <p className="text-gray-900">{currentUser.email}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-gray-400 font-medium">Phone number</p>
          <p className="text-gray-900">{currentUser.phoneNumber || '—'}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-gray-400 font-medium">Employment status</p>
          <span className={`badge ${currentUser.employmentStatus === 'active' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
            {currentUser.employmentStatus}
          </span>
        </div>
        <p className="text-xs text-gray-400">
          These details are managed by your manager. Contact them to request changes.
        </p>
      </div>

      <div className="card p-5">
        {!showChange ? (
          <button className="btn-secondary" onClick={() => setShowChange(true)}>Change password</button>
        ) : (
          <form className="space-y-4" onSubmit={handleChangePassword}>
            <div>
              <label className="label-field">New password</label>
              <input type="password" className="input-field" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={4} required />
            </div>
            <div>
              <label className="label-field">Confirm new password</label>
              <input type="password" className="input-field" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={4} required />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2 justify-end">
              <button type="button" className="btn-secondary" onClick={() => { setShowChange(false); setError(''); }}>Cancel</button>
              <button type="submit" className="btn-primary">Update password</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
