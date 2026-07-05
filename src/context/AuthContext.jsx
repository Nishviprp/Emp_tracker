import { createContext, useContext, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useData } from './DataContext.jsx';
import { hashPassword, verifyPassword } from '../utils/crypto.js';
import { loadSession, saveSession } from '../utils/storage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { data, dispatch } = useData();
  const [currentUser, setCurrentUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // Restore session on load, re-hydrating fresh profile fields from data.
  useEffect(() => {
    const session = loadSession();
    if (session) {
      if (session.role === 'manager') {
        const manager = data.managers.find((m) => m.id === session.id);
        if (manager) setCurrentUser({ role: 'manager', ...manager });
      } else if (session.role === 'employee') {
        const employee = data.employees.find((e) => e.id === session.id);
        if (employee) setCurrentUser({ role: 'employee', ...employee });
      }
    }
    setInitializing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep currentUser fresh whenever underlying data changes (e.g. profile edits).
  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role === 'manager') {
      const manager = data.managers.find((m) => m.id === currentUser.id);
      if (manager) setCurrentUser({ role: 'manager', ...manager });
    } else {
      const employee = data.employees.find((e) => e.id === currentUser.id);
      if (employee) setCurrentUser({ role: 'employee', ...employee });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  async function managerRegister({ fullName, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const exists = data.managers.some((m) => m.email.toLowerCase() === normalizedEmail);
    if (exists) {
      throw new Error('An account with this email already exists.');
    }
    const passwordHash = await hashPassword(password);
    const manager = {
      id: uuidv4(),
      email: normalizedEmail,
      password: passwordHash,
      fullName: fullName.trim(),
      createdAt: Date.now(),
    };
    dispatch({ type: 'ADD_MANAGER', payload: manager });
    setCurrentUser({ role: 'manager', ...manager });
    saveSession({ role: 'manager', id: manager.id });
    return manager;
  }

  async function managerLogin({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const manager = data.managers.find((m) => m.email.toLowerCase() === normalizedEmail);
    if (!manager) throw new Error('No manager account found with this email.');
    const ok = await verifyPassword(password, manager.password);
    if (!ok) throw new Error('Incorrect password.');
    setCurrentUser({ role: 'manager', ...manager });
    saveSession({ role: 'manager', id: manager.id });
    return manager;
  }

  async function employeeLogin({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const employee = data.employees.find((e) => e.email.toLowerCase() === normalizedEmail);
    if (!employee) throw new Error('No employee account found with this email. Ask your manager to add you.');
    const ok = await verifyPassword(password, employee.password);
    if (!ok) throw new Error('Incorrect password.');
    if (employee.employmentStatus === 'inactive') {
      throw new Error('Your account is inactive. Contact your manager.');
    }
    setCurrentUser({ role: 'employee', ...employee });
    saveSession({ role: 'employee', id: employee.id });
    return employee;
  }

  function logout() {
    setCurrentUser(null);
    saveSession(null);
  }

  async function changePassword({ newPassword }) {
    if (!currentUser) return;
    const passwordHash = await hashPassword(newPassword);
    if (currentUser.role === 'manager') {
      dispatch({ type: 'UPDATE_MANAGER', payload: { id: currentUser.id, password: passwordHash } });
    } else {
      dispatch({ type: 'UPDATE_EMPLOYEE', payload: { id: currentUser.id, password: passwordHash } });
    }
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        initializing,
        managerRegister,
        managerLogin,
        employeeLogin,
        logout,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
