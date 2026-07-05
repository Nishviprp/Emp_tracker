// localStorage persistence layer for the Employee Tracker app.
// Everything lives under a single namespace key so the whole app's
// state can be inspected/exported/cleared as one object.

export const STORAGE_KEY = 'employeeTracker';
export const SESSION_KEY = 'employeeTracker_session';

export const emptyData = () => ({
  managers: [],
  employees: [],
  attendance: [],
  orders: [],
});

export function loadData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData();
    const parsed = JSON.parse(raw);
    return { ...emptyData(), ...parsed };
  } catch (err) {
    console.error('employeeTracker: failed to read localStorage, resetting.', err);
    return emptyData();
  }
}

export function saveData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('employeeTracker: failed to write localStorage.', err);
  }
}

export function loadSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  if (!session) {
    window.localStorage.removeItem(SESSION_KEY);
  } else {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}
