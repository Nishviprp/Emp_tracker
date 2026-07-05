import { createContext, useContext, useEffect, useReducer } from 'react';
import { loadData, saveData } from '../utils/storage.js';

const DataContext = createContext(null);

function dataReducer(state, action) {
  switch (action.type) {
    case 'SET_DATA':
      return action.payload;

    case 'ADD_MANAGER':
      return { ...state, managers: [...state.managers, action.payload] };
    case 'UPDATE_MANAGER':
      return {
        ...state,
        managers: state.managers.map((m) =>
          m.id === action.payload.id ? { ...m, ...action.payload } : m
        ),
      };

    case 'ADD_EMPLOYEE':
      return { ...state, employees: [...state.employees, action.payload] };
    case 'UPDATE_EMPLOYEE':
      return {
        ...state,
        employees: state.employees.map((e) =>
          e.id === action.payload.id ? { ...e, ...action.payload } : e
        ),
      };
    case 'DELETE_EMPLOYEE':
      return {
        ...state,
        employees: state.employees.filter((e) => e.id !== action.payload),
        // cascade: keep historical attendance/orders but they become orphaned;
        // simplest & safest for a demo app is to leave them intact for records.
      };

    case 'ADD_ATTENDANCE':
      return { ...state, attendance: [...state.attendance, action.payload] };
    case 'UPDATE_ATTENDANCE':
      return {
        ...state,
        attendance: state.attendance.map((a) =>
          a.id === action.payload.id ? { ...a, ...action.payload } : a
        ),
      };
    case 'DELETE_ATTENDANCE':
      return { ...state, attendance: state.attendance.filter((a) => a.id !== action.payload) };

    case 'ADD_ORDER':
      return { ...state, orders: [...state.orders, action.payload] };
    case 'UPDATE_ORDER':
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.payload.id ? { ...o, ...action.payload } : o
        ),
      };

    default:
      return state;
  }
}

export function DataProvider({ children }) {
  const [data, dispatch] = useReducer(dataReducer, undefined, loadData);

  useEffect(() => {
    saveData(data);
  }, [data]);

  // Keep state in sync if localStorage changes in another tab of the same device.
  useEffect(() => {
    function onStorage(e) {
      if (e.key === 'employeeTracker') {
        dispatch({ type: 'SET_DATA', payload: loadData() });
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return <DataContext.Provider value={{ data, dispatch }}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within a DataProvider');
  return ctx;
}
