import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { socketService } from '../services/socket';
import { useAuth } from './AuthContext';

const AlertContext = createContext(null);

export const AlertProvider = ({ children }) => {
  const [alerts, setAlerts] = useState([]);
  const [toasts, setToasts] = useState([]);
  const { user } = useAuth();

  // Load unread alerts from DB
  const loadAlerts = async () => {
    try {
      const data = await api.alerts.getAll();
      setAlerts(data);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  };

  // Add a self-dismissing toast popup
  const addToast = (alert) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, ...alert }]);
    
    // Auto-remove after 6 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter(t => t.id !== id));
    }, 6000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter(t => t.id !== id));
  };

  // Connect socket and load alerts when user logs in
  useEffect(() => {
    if (user) {
      loadAlerts();

      // Establish real-time connection
      socketService.connect((newAlert) => {
        // Append to local alert list
        setAlerts((prev) => [newAlert, ...prev]);
        // Trigger visual toast
        addToast(newAlert);
      });
    } else {
      socketService.disconnect();
      setAlerts([]);
      setToasts([]);
    }

    return () => {
      socketService.disconnect();
    };
  }, [user]);

  const markAsRead = async (id) => {
    try {
      await api.alerts.read(id);
      setAlerts((prev) => prev.filter(a => a.id !== id));
    } catch (error) {
      console.error('Error marking alert read:', error);
    }
  };

  const markAllRead = async () => {
    try {
      await api.alerts.readAll();
      setAlerts([]);
    } catch (error) {
      console.error('Error marking all alerts read:', error);
    }
  };

  const triggerAlertCheck = async () => {
    try {
      const data = await api.alerts.triggerCheck();
      setAlerts(data.alerts || []);
      // If new alerts were created, pop up a summary toast
      if (data.alerts && data.alerts.length > 0) {
        addToast({
          type: 'Low Stock',
          message: `Alert scan finished: Found ${data.alerts.length} unread warnings.`
        });
      }
    } catch (error) {
      console.error('Failed to trigger manual sweep:', error);
    }
  };

  return (
    <AlertContext.Provider value={{
      alerts,
      toasts,
      removeToast,
      unreadCount: alerts.length,
      markAsRead,
      markAllRead,
      triggerAlertCheck,
      refreshAlerts: loadAlerts
    }}>
      {children}

      {/* Floating Toast notification queue */}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-4 rounded-xl border shadow-2xl flex justify-between items-start animate-slide-in relative overflow-hidden transition-all duration-300 ${
              toast.type === 'Low Stock' 
                ? 'bg-amber-950/90 border-amber-500/50 text-amber-100'
                : toast.type === 'Expiry'
                ? 'bg-rose-950/90 border-rose-500/50 text-rose-100'
                : 'bg-teal-950/90 border-teal-500/50 text-teal-100'
            }`}
          >
            {/* Animated left border stripe */}
            <div className={`absolute top-0 left-0 bottom-0 w-1 ${
              toast.type === 'Low Stock' ? 'bg-amber-500' : toast.type === 'Expiry' ? 'bg-rose-500' : 'bg-teal-500'
            }`} />

            <div className="flex-1 pl-2">
              <span className="text-xs uppercase font-extrabold tracking-wider opacity-75">
                {toast.type} Alert
              </span>
              <p className="text-sm mt-1 font-medium">{toast.message}</p>
            </div>
            
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-100 text-xs font-bold leading-none p-1 rounded hover:bg-slate-800 transition"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </AlertContext.Provider>
  );
};

export const useAlerts = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlerts must be used within an AlertProvider');
  }
  return context;
};
