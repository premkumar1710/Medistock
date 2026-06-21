import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, 
  LogOut, 
  RefreshCw, 
  Check, 
  Clock,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAlerts } from '../context/AlertContext';

const Navbar = ({ title }) => {
  const { logout, user } = useAuth();
  const { 
    alerts, 
    unreadCount, 
    markAsRead, 
    markAllRead, 
    triggerAlertCheck 
  } = useAlerts();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleScan = async () => {
    setScanning(true);
    await triggerAlertCheck();
    // Simulate slight loading to show responsiveness
    setTimeout(() => setScanning(false), 800);
  };

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8 relative z-50">
      {/* Page Title */}
      <h2 className="text-xl font-bold text-white tracking-wide">{title}</h2>

      {/* Navigation Actions */}
      <div className="flex items-center gap-4">
        {/* Manual Trigger (Admin / Manager only) */}
        {(user?.role === 'Admin' || user?.role === 'Inventory Manager') && (
          <button
            onClick={handleScan}
            disabled={scanning}
            title="Scan inventory and equipment for alerts"
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700/80 text-slate-300 hover:text-white rounded-lg text-xs font-semibold border border-slate-750 transition"
          >
            <RefreshCw size={14} className={scanning ? 'animate-spin text-teal-400' : ''} />
            <span>{scanning ? 'Scanning...' : 'Scan Stock'}</span>
          </button>
        )}

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-850 rounded-xl relative transition"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 rounded-full bg-rose-600 text-[10px] font-extrabold text-white flex items-center justify-center px-1 border-2 border-slate-900 shadow-md">
                {unreadCount}
              </span>
            )}
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-slide-in">
              {/* Dropdown Header */}
              <div className="px-4 py-3 bg-slate-950/60 border-b border-slate-800 flex justify-between items-center">
                <span className="text-xs font-extrabold text-white tracking-wide">Live Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => {
                      markAllRead();
                      setDropdownOpen(false);
                    }}
                    className="text-[10px] text-teal-400 hover:text-teal-300 font-bold hover:underline transition"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Notification List */}
              <div className="max-h-64 overflow-y-auto">
                {alerts.length === 0 ? (
                  <div className="p-6 text-center text-slate-500 text-xs">
                    <AlertTriangle className="mx-auto mb-2 text-slate-600" size={24} />
                    No active warnings or alerts.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-800/60">
                    {alerts.map((alert) => (
                      <div 
                        key={alert.id} 
                        className={`p-3 text-xs flex gap-2 group transition hover:bg-slate-850 ${
                          alert.type === 'Low Stock' 
                            ? 'bg-amber-950/10' 
                            : alert.type === 'Expiry' 
                            ? 'bg-rose-950/10' 
                            : 'bg-teal-950/10'
                        }`}
                      >
                        {/* Dot indicator matching alert type */}
                        <div className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${
                          alert.type === 'Low Stock' ? 'bg-amber-500' : alert.type === 'Expiry' ? 'bg-rose-500' : 'bg-teal-500'
                        }`} />

                        <div className="flex-1">
                          <p className="text-slate-200 leading-relaxed">{alert.message}</p>
                          <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-500">
                            <Clock size={10} />
                            <span>
                              {new Date(alert.created_at || alert.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Mark read button */}
                        <button
                          onClick={() => markAsRead(alert.id)}
                          title="Mark as read"
                          className="self-center p-1 bg-slate-850 hover:bg-teal-900 border border-slate-750 text-slate-400 group-hover:text-teal-400 rounded transition"
                        >
                          <Check size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Separator line */}
        <div className="h-6 w-px bg-slate-800" />

        {/* Logout Button */}
        <button
          onClick={logout}
          className="flex items-center gap-2 px-3 py-1.5 hover:bg-rose-900/10 text-slate-400 hover:text-rose-400 rounded-lg text-xs font-semibold border border-transparent hover:border-rose-950/30 transition"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
