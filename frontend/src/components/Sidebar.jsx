import React from 'react';
import { 
  LayoutDashboard, 
  Truck, 
  Activity, 
  BarChart3, 
  Shield, 
  UserCircle 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ currentPage, setCurrentPage }) => {
  const { user } = useAuth();

  const navigationItems = [
    { id: 'inventory', label: 'Inventory Items', icon: LayoutDashboard, roles: ['Admin', 'Inventory Manager', 'Doctor/Staff'] },
    { id: 'suppliers', label: 'Suppliers Directory', icon: Truck, roles: ['Admin', 'Inventory Manager', 'Doctor/Staff'] },
    { id: 'equipment', label: 'Device Lifecycle', icon: Activity, roles: ['Admin', 'Inventory Manager', 'Doctor/Staff'] },
    { id: 'analytics', label: 'Analytics Dashboard', icon: BarChart3, roles: ['Admin', 'Inventory Manager', 'Doctor/Staff'] },
  ];

  const filteredNavItems = navigationItems.filter(item => 
    !user || item.roles.includes(user.role)
  );

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen shrink-0">
      {/* Brand Logo Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="bg-teal-500 text-slate-950 p-2 rounded-xl font-bold shadow-lg shadow-teal-500/20">
          <Activity size={24} />
        </div>
        <div>
          <h1 className="font-extrabold text-lg tracking-tight text-white">MediStock</h1>
          <span className="text-[10px] text-teal-400 font-bold uppercase tracking-widest">Hospital Hub</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-teal-600/10 text-teal-400 border border-teal-500/20 shadow-md shadow-teal-900/5'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-teal-400' : 'text-slate-400'} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Session profile section at bottom */}
      {user && (
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-3 p-2 bg-slate-900/80 border border-slate-800 rounded-2xl">
            <div className="text-teal-500 shrink-0">
              {user.role === 'Admin' ? (
                <Shield size={24} className="text-teal-500" />
              ) : (
                <UserCircle size={24} className="text-slate-400" />
              )}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-slate-800 text-teal-400 border border-teal-500/10 uppercase mt-0.5 tracking-wider">
                {user.role}
              </span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
