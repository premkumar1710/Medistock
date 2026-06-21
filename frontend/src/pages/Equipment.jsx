import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlerts } from '../context/AlertContext';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Activity, 
  Wrench, 
  History, 
  Calendar, 
  DollarSign, 
  User, 
  FileText,
  AlertCircle
} from 'lucide-react';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';

const Equipment = () => {
  const { user } = useAuth();
  const { refreshAlerts } = useAlerts();

  // State
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Maintenance Log Drawer
  const [activeHistoryLogs, setActiveHistoryLogs] = useState(null); // equipment object
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyLogs, setHistoryLogs] = useState([]);

  // Modals
  const [isEqModalOpen, setIsEqModalOpen] = useState(false);
  const [editingEq, setEditingEq] = useState(null);
  const [isMaintModalOpen, setIsMaintModalOpen] = useState(false);
  const [maintEq, setMaintEq] = useState(null);

  // Form: Equipment
  const [eqFormData, setEqFormData] = useState({
    name: '',
    serial_number: '',
    department: '',
    status: 'Operational',
    purchase_date: '',
    next_service_date: ''
  });

  // Form: Maintenance Log
  const [maintFormData, setMaintFormData] = useState({
    service_date: new Date().toISOString().split('T')[0],
    technician_notes: '',
    cost: 0.00,
    performed_by: '',
    updated_status: 'Operational',
    next_service_date: ''
  });

  const isAdminOrManager = user?.role === 'Admin' || user?.role === 'Inventory Manager';

  // Load assets
  const loadEquipment = async () => {
    setLoading(true);
    try {
      const data = await api.equipment.getAll();
      setEquipmentList(data);
    } catch (err) {
      setError('Failed to load medical equipment registry.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEquipment();
  }, []);

  // Filter equipment
  const filteredEquipment = equipmentList.filter(eq => {
    const matchesSearch = eq.name.toLowerCase().includes(search.toLowerCase()) || 
                          eq.serial_number.toLowerCase().includes(search.toLowerCase()) ||
                          eq.department.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === '' || eq.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate statistics
  const totalCount = equipmentList.length;
  const operationalCount = equipmentList.filter(eq => eq.status === 'Operational').length;
  const maintenanceCount = equipmentList.filter(eq => eq.status === 'Under Maintenance').length;

  // Open Add Equipment
  const handleOpenAddEq = () => {
    setEditingEq(null);
    setEqFormData({
      name: '',
      serial_number: '',
      department: '',
      status: 'Operational',
      purchase_date: '',
      next_service_date: ''
    });
    setError('');
    setIsEqModalOpen(true);
  };

  // Open Edit Equipment
  const handleOpenEditEq = (eq) => {
    setEditingEq(eq);
    setEqFormData({
      name: eq.name,
      serial_number: eq.serial_number,
      department: eq.department,
      status: eq.status,
      purchase_date: eq.purchase_date || '',
      next_service_date: eq.next_service_date || ''
    });
    setError('');
    setIsEqModalOpen(true);
  };

  // Open Maintenance Log creation
  const handleOpenMaint = (eq) => {
    setMaintEq(eq);
    // Suggest a next service date six months from now
    const nextSixMonths = new Date();
    nextSixMonths.setMonth(nextSixMonths.getMonth() + 6);
    const nextSixStr = nextSixMonths.toISOString().split('T')[0];

    setMaintFormData({
      service_date: new Date().toISOString().split('T')[0],
      technician_notes: '',
      cost: 150.00,
      performed_by: user?.name || '',
      updated_status: eq.status === 'Under Maintenance' ? 'Operational' : eq.status,
      next_service_date: nextSixStr
    });
    setError('');
    setIsMaintModalOpen(true);
  };

  // Toggle/View History Log Drawer
  const handleViewHistory = async (eq) => {
    if (activeHistoryLogs && activeHistoryLogs.id === eq.id) {
      setActiveHistoryLogs(null);
      setHistoryLogs([]);
      return;
    }

    setActiveHistoryLogs(eq);
    setHistoryLoading(true);
    try {
      const logs = await api.equipment.getLogs(eq.id);
      setHistoryLogs(logs);
    } catch (err) {
      console.error(err);
      alert('Failed to retrieve maintenance logs.');
    } finally {
      setHistoryLoading(false);
    }
  };

  // Handle Equipment Form Submit
  const handleEqSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!eqFormData.name || !eqFormData.serial_number || !eqFormData.department) {
      setError('Name, Serial Number, and Department are required.');
      return;
    }

    try {
      const payload = {
        ...eqFormData,
        purchase_date: eqFormData.purchase_date || null,
        next_service_date: eqFormData.next_service_date || null
      };

      if (editingEq) {
        await api.equipment.update(editingEq.id, payload);
      } else {
        await api.equipment.create(payload);
      }

      setIsEqModalOpen(false);
      loadEquipment();
      refreshAlerts();
    } catch (err) {
      setError(err.message || 'Failed to record equipment.');
    }
  };

  // Handle Quick Status Switch (e.g. Doctor setting "Under Maintenance")
  const handleQuickStatusChange = async (eq, newStatus) => {
    try {
      await api.equipment.update(eq.id, { status: newStatus });
      loadEquipment();
      refreshAlerts();
    } catch (err) {
      alert(err.message || 'Failed to update equipment status.');
    }
  };

  // Handle Maintenance Submit
  const handleMaintSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!maintFormData.service_date || !maintFormData.performed_by) {
      setError('Service date and technician performer details are required.');
      return;
    }

    try {
      await api.equipment.createLog(maintEq.id, {
        ...maintFormData,
        cost: parseFloat(maintFormData.cost) || 0.0
      });

      setIsMaintModalOpen(false);
      loadEquipment();
      refreshAlerts();
    } catch (err) {
      setError(err.message || 'Failed to log maintenance event.');
    }
  };

  // Delete handler
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this equipment asset?')) {
      try {
        await api.equipment.delete(id);
        loadEquipment();
        refreshAlerts();
      } catch (err) {
        alert(err.message || 'Failed to remove equipment.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Registered Devices"
          value={totalCount}
          subtext="Hospital medical machinery assets"
          icon={Activity}
          color="teal"
        />
        <StatCard
          title="Operational Devices"
          value={operationalCount}
          subtext="Devices fully functioning"
          icon={Activity}
          color="sky"
        />
        <StatCard
          title="Under Maintenance"
          value={maintenanceCount}
          subtext="Devices currently undergoing servicing"
          icon={Wrench}
          color={maintenanceCount > 0 ? "amber" : "teal"}
        />
      </div>

      {/* Main Grid View */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        {/* Filter bar */}
        <div className="p-6 bg-slate-950/20 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search name, serial, or department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-teal-500 text-white rounded-xl text-xs w-64 focus:outline-none transition"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-teal-500 text-white rounded-xl text-xs focus:outline-none transition appearance-none"
            >
              <option value="">All Statuses</option>
              <option value="Operational">Operational</option>
              <option value="Under Maintenance">Under Maintenance</option>
              <option value="Retired">Retired</option>
            </select>
          </div>

          {isAdminOrManager && (
            <button
              onClick={handleOpenAddEq}
              className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-teal-900/10 transition"
            >
              <Plus size={16} />
              <span>Register Device</span>
            </button>
          )}
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-slate-400">
              <Activity className="animate-spin mx-auto mb-2 text-teal-400" size={24} />
              Fetching equipment registry...
            </div>
          ) : filteredEquipment.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm">
              No equipment found matching filters.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/40 text-slate-400 text-[10px] uppercase font-bold tracking-wider border-b border-slate-800">
                  <th className="py-4 px-6">Device Name</th>
                  <th className="py-4 px-6">Serial Number</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Purchased</th>
                  <th className="py-4 px-6">Next Service</th>
                  <th className="py-4 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/60 text-xs text-slate-350">
                {filteredEquipment.map((eq) => {
                  const statusColors = {
                    'Operational': 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
                    'Under Maintenance': 'bg-amber-500/10 border-amber-500/30 text-amber-400',
                    'Retired': 'bg-rose-500/10 border-rose-500/30 text-rose-450'
                  };
                  return (
                    <React.Fragment key={eq.id}>
                      <tr className={`hover:bg-slate-850/30 transition duration-150 ${activeHistoryLogs?.id === eq.id ? 'bg-slate-850/20' : ''}`}>
                        <td className="py-4 px-6 font-semibold text-white">{eq.name}</td>
                        <td className="py-4 px-6 font-mono text-slate-400">{eq.serial_number}</td>
                        <td className="py-4 px-6">{eq.department}</td>
                        <td className="py-4 px-6">
                          <select
                            value={eq.status}
                            onChange={(e) => handleQuickStatusChange(eq, e.target.value)}
                            className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold uppercase tracking-wide focus:outline-none appearance-none ${
                              statusColors[eq.status] || 'bg-slate-800 border-slate-700 text-slate-300'
                            }`}
                          >
                            <option value="Operational">Operational</option>
                            <option value="Under Maintenance">Maintenance</option>
                            <option value="Retired">Retired</option>
                          </select>
                        </td>
                        <td className="py-4 px-6">{eq.purchase_date || '-'}</td>
                        <td className="py-4 px-6 font-medium">
                          {eq.next_service_date ? (
                            <span className="flex items-center gap-1">
                              <Calendar size={12} className="text-slate-500" />
                              {eq.next_service_date}
                            </span>
                          ) : (
                            <span className="text-slate-655">-</span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Schedule Maintenance (Admin/Manager only) */}
                            {isAdminOrManager && (
                              <button
                                onClick={() => handleOpenMaint(eq)}
                                title="Log Maintenance Event"
                                className="p-1.5 bg-slate-800 hover:bg-teal-900 border border-slate-750 text-slate-400 hover:text-teal-400 rounded-lg transition"
                              >
                                <Wrench size={14} />
                              </button>
                            )}
                            
                            {/* View History logs */}
                            <button
                              onClick={() => handleViewHistory(eq)}
                              title="Toggle Maintenance History Logs"
                              className={`p-1.5 border rounded-lg transition ${
                                activeHistoryLogs?.id === eq.id 
                                  ? 'bg-teal-600/10 border-teal-500/20 text-teal-400' 
                                  : 'bg-slate-800 border-slate-750 text-slate-400 hover:text-white'
                              }`}
                            >
                              <History size={14} />
                            </button>

                            {/* Edit/Delete (Admin/Manager only) */}
                            {isAdminOrManager && (
                              <>
                                <button
                                  onClick={() => handleOpenEditEq(eq)}
                                  title="Edit details"
                                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg border border-slate-750 transition"
                                >
                                  <Edit size={14} />
                                </button>
                                <button
                                  onClick={() => handleDelete(eq.id)}
                                  title="Delete equipment"
                                  className="p-1.5 bg-slate-800 hover:bg-rose-900/20 text-slate-400 hover:text-rose-400 rounded-lg border border-slate-750 hover:border-rose-950/35 transition"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Maintenance History drawer */}
                      {activeHistoryLogs?.id === eq.id && (
                        <tr className="bg-slate-950/30">
                          <td colSpan={7} className="p-6 border-b border-slate-850">
                            <div className="space-y-4 animate-slide-in">
                              <div className="flex justify-between items-center">
                                <h5 className="font-extrabold text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                                  <History size={14} className="text-teal-400" />
                                  <span>Service History Logs for {eq.name}</span>
                                </h5>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  Serial: {eq.serial_number}
                                </span>
                              </div>

                              {historyLoading ? (
                                <p className="text-xs text-slate-500">Querying service files...</p>
                              ) : historyLogs.length === 0 ? (
                                <p className="text-xs text-slate-500 p-4 bg-slate-900/40 rounded-xl border border-slate-850 text-center">
                                  No maintenance actions registered for this machine yet.
                                </p>
                              ) : (
                                <div className="space-y-3">
                                  {historyLogs.map((log) => (
                                    <div 
                                      key={log.id} 
                                      className="p-4 bg-slate-900/80 border border-slate-850 rounded-2xl flex flex-col md:flex-row md:items-start justify-between gap-4"
                                    >
                                      <div className="space-y-1.5">
                                        <div className="flex items-center gap-3">
                                          <span className="flex items-center gap-1 text-[11px] font-bold text-white">
                                            <Calendar size={12} className="text-slate-500" />
                                            {log.service_date}
                                          </span>
                                          <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                            <User size={12} className="text-slate-500" />
                                            {log.performed_by}
                                          </span>
                                        </div>
                                        {log.technician_notes && (
                                          <p className="text-slate-400 text-xs italic font-medium leading-relaxed pl-4 border-l-2 border-slate-800">
                                            "{log.technician_notes}"
                                          </p>
                                        )}
                                      </div>
                                      <div className="shrink-0 text-right">
                                        <span className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-teal-400 font-bold font-mono">
                                          <DollarSign size={10} />
                                          {parseFloat(log.cost).toFixed(2)}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal: Register / Edit Equipment */}
      <Modal
        isOpen={isEqModalOpen}
        onClose={() => setIsEqModalOpen(false)}
        title={editingEq ? 'Edit Device Details' : 'Register Medical Equipment'}
      >
        {error && (
          <div className="mb-4 p-4 bg-rose-950/40 border border-rose-500/30 text-rose-100 rounded-xl flex gap-2 items-center text-xs">
            <AlertCircle size={14} className="text-rose-400 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleEqSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
              Device Name *
            </label>
            <input
              type="text"
              required
              value={eqFormData.name}
              onChange={(e) => setEqFormData({ ...eqFormData, name: e.target.value })}
              placeholder="e.g. Ventilator V-500"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Serial Number *
              </label>
              <input
                type="text"
                required
                value={eqFormData.serial_number}
                onChange={(e) => setEqFormData({ ...eqFormData, serial_number: e.target.value })}
                placeholder="VENT-500-993"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Department Allocation *
              </label>
              <input
                type="text"
                required
                value={eqFormData.department}
                onChange={(e) => setEqFormData({ ...eqFormData, department: e.target.value })}
                placeholder="ICU"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-1">
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Status
              </label>
              <select
                value={eqFormData.status}
                onChange={(e) => setEqFormData({ ...eqFormData, status: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition appearance-none"
              >
                <option value="Operational">Operational</option>
                <option value="Under Maintenance">Maintenance</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
            <div className="col-span-1">
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Purchase Date
              </label>
              <input
                type="date"
                value={eqFormData.purchase_date}
                onChange={(e) => setEqFormData({ ...eqFormData, purchase_date: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition text-slate-350"
              />
            </div>
            <div className="col-span-1">
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Next Service Date
              </label>
              <input
                type="date"
                value={eqFormData.next_service_date}
                onChange={(e) => setEqFormData({ ...eqFormData, next_service_date: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition text-slate-350"
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={() => setIsEqModalOpen(false)}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold transition"
            >
              {editingEq ? 'Save Changes' : 'Register Device'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Schedule/Log Maintenance Event */}
      <Modal
        isOpen={isMaintModalOpen}
        onClose={() => setIsMaintModalOpen(false)}
        title={maintEq ? `Record Maintenance: ${maintEq.name}` : 'Log Maintenance Event'}
      >
        {error && (
          <div className="mb-4 p-4 bg-rose-950/40 border border-rose-500/30 text-rose-100 rounded-xl flex gap-2 items-center text-xs">
            <AlertCircle size={14} className="text-rose-400 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleMaintSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Service Performed Date *
              </label>
              <input
                type="date"
                required
                value={maintFormData.service_date}
                onChange={(e) => setMaintFormData({ ...maintFormData, service_date: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition text-slate-300"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Technician / Performed By *
              </label>
              <input
                type="text"
                required
                value={maintFormData.performed_by}
                onChange={(e) => setMaintFormData({ ...maintFormData, performed_by: e.target.value })}
                placeholder="Alex Mercer (Biomed)"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Maintenance Cost ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={maintFormData.cost}
                onChange={(e) => setMaintFormData({ ...maintFormData, cost: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Next Service Date
              </label>
              <input
                type="date"
                value={maintFormData.next_service_date}
                onChange={(e) => setMaintFormData({ ...maintFormData, next_service_date: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition text-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1">
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Post-Service Status
              </label>
              <select
                value={maintFormData.updated_status}
                onChange={(e) => setMaintFormData({ ...maintFormData, updated_status: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition appearance-none"
              >
                <option value="Operational">Operational</option>
                <option value="Under Maintenance">Under Maintenance</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
              Technician Notes / Report
            </label>
            <textarea
              rows="3"
              value={maintFormData.technician_notes}
              onChange={(e) => setMaintFormData({ ...maintFormData, technician_notes: e.target.value })}
              placeholder="Detail sensors replaced, software calibrations, test validation results..."
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition resize-none"
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={() => setIsMaintModalOpen(false)}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold transition"
            >
              Log Service Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Equipment;
