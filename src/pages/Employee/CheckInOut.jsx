import { useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { computeTotalHours, formatTime12h, todayISO } from '../../utils/dateUtils.js';

export default function EmployeeCheckInOut() {
  const { data, dispatch } = useData();
  const { currentUser } = useAuth();
  const today = todayISO();

  const todaysRecord = useMemo(
    () => data.attendance.find((a) => a.employeeId === currentUser.id && a.date === today),
    [data.attendance, currentUser.id, today]
  );

  function handleCheckIn() {
    if (todaysRecord) return;
    dispatch({
      type: 'ADD_ATTENDANCE',
      payload: {
        id: uuidv4(),
        employeeId: currentUser.id,
        date: today,
        checkInTime: formatTime12h(),
        checkOutTime: '',
        totalHours: 0,
        notes: '',
        createdAt: Date.now(),
      },
    });
  }

  function handleCheckOut() {
    if (!todaysRecord || todaysRecord.checkOutTime) return;
    const checkOutTime = formatTime12h();
    dispatch({
      type: 'UPDATE_ATTENDANCE',
      payload: {
        id: todaysRecord.id,
        checkOutTime,
        totalHours: computeTotalHours(todaysRecord.checkInTime, checkOutTime),
      },
    });
  }

  return (
    <div className="max-w-lg mx-auto text-center space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Check In / Check Out</h1>
        <p className="text-sm text-gray-500">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      <div className="card p-8 space-y-5">
        {!todaysRecord && (
          <>
            <p className="text-gray-600">You haven't checked in today.</p>
            <button className="btn-primary w-full text-lg py-4" onClick={handleCheckIn}>
              Check In
            </button>
          </>
        )}

        {todaysRecord && !todaysRecord.checkOutTime && (
          <>
            <p className="text-green-700 font-medium">You checked in at {todaysRecord.checkInTime}</p>
            <button className="btn-danger w-full text-lg py-4" onClick={handleCheckOut}>
              Check Out
            </button>
          </>
        )}

        {todaysRecord && todaysRecord.checkOutTime && (
          <>
            <p className="text-green-700 font-medium">You checked in at {todaysRecord.checkInTime}</p>
            <p className="text-gray-700 font-medium">You checked out at {todaysRecord.checkOutTime}</p>
            <div className="rounded-md bg-primary-50 py-3">
              <p className="text-sm text-gray-500">Total hours worked today</p>
              <p className="text-2xl font-bold text-primary-700">{todaysRecord.totalHours}</p>
            </div>
            <p className="text-xs text-gray-400">You've completed your attendance for today. See you tomorrow!</p>
          </>
        )}
      </div>
    </div>
  );
}
