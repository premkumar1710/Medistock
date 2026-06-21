import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Activity, Lock, Mail, AlertCircle } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Visual background ambient glow circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-teal-900/10 blur-[100px] -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-indigo-900/10 blur-[100px] -z-10" />

      {/* Main Container */}
      <div className="w-full max-w-md bg-slate-900/60 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative">
        
        {/* Top Glow bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 to-indigo-500 rounded-t-3xl" />

        {/* Brand Logo Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="bg-teal-500 text-slate-950 p-3 rounded-2xl font-bold shadow-lg shadow-teal-500/20 mb-3">
            <Activity size={32} />
          </div>
          <h2 className="text-2xl font-black text-white tracking-wide">MediStock Portal</h2>
          <p className="text-xs text-slate-400 mt-1">Centralized Hospital Stock & Device Management</p>
        </div>

        {/* Errors Container */}
        {error && (
          <div className="mb-6 p-4 bg-rose-950/40 border border-rose-500/30 text-rose-100 rounded-2xl flex gap-3 items-center text-xs animate-slide-in">
            <AlertCircle size={16} className="text-rose-400 shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@medistock.com"
                className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-850 hover:border-slate-700 focus:border-teal-500 text-white rounded-xl text-sm focus:outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Security Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-850 hover:border-slate-700 focus:border-teal-500 text-white rounded-xl text-sm focus:outline-none transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-teal-900/10 hover:shadow-teal-500/10 focus:outline-none disabled:opacity-50 transition-all duration-200 mt-2"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Accounts Panel */}
        <div className="mt-8 pt-6 border-t border-slate-800/80">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold mb-3 text-center">
            Demo Portal Access Logins
          </p>
          <div className="space-y-2">
            {[
              { role: 'Admin', email: 'admin@medistock.com', pass: 'adminpassword', desc: 'Full privileges & sweeps' },
              { role: 'Inventory Manager', email: 'manager@medistock.com', pass: 'managerpassword', desc: 'Edit stocks & suppliers' },
              { role: 'Doctor/Staff', email: 'doctor@medistock.com', pass: 'doctorpassword', desc: 'Read-only dashboard access' }
            ].map((account) => (
              <button
                key={account.role}
                type="button"
                onClick={() => handleDemoFill(account.email, account.pass)}
                className="w-full flex items-center justify-between p-2.5 bg-slate-950 border border-slate-850 hover:border-teal-500/30 hover:bg-slate-900 rounded-xl text-[11px] text-left transition group"
              >
                <div>
                  <span className="font-bold text-white group-hover:text-teal-400">
                    {account.role}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-0.5">{account.desc}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-slate-400 font-mono">{account.email}</span>
                  <p className="text-[9px] font-mono text-slate-600 mt-0.5">pass: {account.pass}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
