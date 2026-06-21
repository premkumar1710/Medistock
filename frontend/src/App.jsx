import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Inventory from './pages/Inventory';
import Suppliers from './pages/Suppliers';
import Equipment from './pages/Equipment';
import Analytics from './pages/Analytics';
import { Activity } from 'lucide-react';

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('inventory');

  // Page title mapping
  const titles = {
    inventory: 'Inventory Management',
    suppliers: 'Supplier Directory',
    equipment: 'Device Lifecycle Tracker',
    analytics: 'Analytics Dashboard'
  };

  // Loading spinner during auth checks
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400">
        <Activity className="animate-spin text-teal-400 mb-3" size={32} />
        <p className="text-xs uppercase font-extrabold tracking-wider">Verifying session token...</p>
      </div>
    );
  }

  // Not logged in -> Show portal sign-in
  if (!isAuthenticated) {
    return <Login />;
  }

  // Logged in -> Master Layout
  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <Navbar title={titles[currentPage] || 'MediStock Dashboard'} />

        {/* Dynamic page container */}
        <main className="flex-1 overflow-y-auto p-8 relative">
          {currentPage === 'inventory' && <Inventory />}
          {currentPage === 'suppliers' && <Suppliers />}
          {currentPage === 'equipment' && <Equipment />}
          {currentPage === 'analytics' && <Analytics />}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AlertProvider>
        <AppContent />
      </AlertProvider>
    </AuthProvider>
  );
}

export default App;
