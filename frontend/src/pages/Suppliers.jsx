import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Truck, 
  Star, 
  Award, 
  Mail, 
  Phone, 
  User,
  AlertCircle
} from 'lucide-react';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';

const Suppliers = () => {
  const { user } = useAuth();

  // State lists
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Modals controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    rating: 4.0,
    cost_efficiency_score: 80
  });

  const isEditable = user?.role === 'Admin' || user?.role === 'Inventory Manager';

  // Load suppliers list
  const loadSuppliers = async () => {
    setLoading(true);
    try {
      const data = await api.suppliers.getAll();
      setSuppliers(data);
    } catch (err) {
      setError('Failed to fetch suppliers database.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  // Filter suppliers by name or contact person
  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    (s.contact_person && s.contact_person.toLowerCase().includes(search.toLowerCase()))
  );

  // Stats calculation
  const totalCount = suppliers.length;
  const averageRating = totalCount > 0 
    ? (suppliers.reduce((sum, s) => sum + parseFloat(s.rating), 0) / totalCount).toFixed(1)
    : '0.0';

  // Open modal for add
  const handleOpenAdd = () => {
    setEditingSupplier(null);
    setFormData({
      name: '',
      contact_person: '',
      email: '',
      phone: '',
      rating: 4.5,
      cost_efficiency_score: 85
    });
    setError('');
    setIsModalOpen(true);
  };

  // Open modal for edit
  const handleOpenEdit = (s) => {
    setEditingSupplier(s);
    setFormData({
      name: s.name,
      contact_person: s.contact_person || '',
      email: s.email || '',
      phone: s.phone || '',
      rating: s.rating,
      cost_efficiency_score: s.cost_efficiency_score
    });
    setError('');
    setIsModalOpen(true);
  };

  // Form submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name) {
      setError('Supplier name is required.');
      return;
    }

    try {
      const payload = {
        ...formData,
        rating: parseFloat(formData.rating) || 0.0,
        cost_efficiency_score: parseFloat(formData.cost_efficiency_score) || 0.0
      };

      if (editingSupplier) {
        await api.suppliers.update(editingSupplier.id, payload);
      } else {
        await api.suppliers.create(payload);
      }

      setIsModalOpen(false);
      loadSuppliers();
    } catch (err) {
      setError(err.message || 'Failed to register supplier.');
    }
  };

  // Delete handler
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this supplier?')) {
      try {
        await api.suppliers.delete(id);
        loadSuppliers();
      } catch (err) {
        alert(err.message || 'Failed to remove supplier.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard
          title="Registered Suppliers"
          value={totalCount}
          subtext="Active vendor partnerships"
          icon={Truck}
          color="teal"
        />
        <StatCard
          title="Average Supplier Rating"
          value={`${averageRating} / 5.0`}
          subtext="Quality standard scorecard"
          icon={Star}
          color="amber"
        />
      </div>

      {/* Filter / Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search suppliers or contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 focus:border-teal-500 text-white rounded-xl text-xs w-72 focus:outline-none transition"
          />
        </div>

        {isEditable && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-teal-900/10 transition"
          >
            <Plus size={16} />
            <span>Add Supplier</span>
          </button>
        )}
      </div>

      {/* Grid of Suppliers Cards */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <Truck className="animate-spin mx-auto mb-2 text-teal-400" size={24} />
          Fetching supplier directory...
        </div>
      ) : filteredSuppliers.length === 0 ? (
        <div className="p-12 text-center text-slate-500 bg-slate-900/40 rounded-2xl border border-slate-850">
          No suppliers found matching your query.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuppliers.map((s) => (
            <div 
              key={s.id} 
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between shadow-xl group hover:border-slate-700 transition duration-300"
            >
              {/* Subtle top decoration */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-slate-800 group-hover:bg-teal-500 transition duration-300" />

              <div className="space-y-4">
                {/* Supplier name header */}
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-bold text-white text-sm tracking-wide leading-tight mt-1">{s.name}</h4>
                  
                  {/* Rating Badge */}
                  <div className="flex items-center gap-1 px-2 py-1 rounded bg-slate-850 border border-slate-800 shrink-0">
                    <Star size={12} className="text-amber-400 fill-amber-400" />
                    <span className="text-[10px] font-extrabold text-amber-200">{s.rating}</span>
                  </div>
                </div>

                {/* Contact parameters */}
                <div className="space-y-2.5 text-xs text-slate-400 pt-2 border-t border-slate-850/60">
                  {s.contact_person && (
                    <div className="flex items-center gap-2">
                      <User size={13} className="text-slate-500" />
                      <span className="text-slate-300">{s.contact_person}</span>
                    </div>
                  )}
                  {s.email && (
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Mail size={13} className="text-slate-500" />
                      <a href={`mailto:${s.email}`} className="hover:text-teal-400 truncate hover:underline">{s.email}</a>
                    </div>
                  )}
                  {s.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={13} className="text-slate-500" />
                      <span className="font-mono">{s.phone}</span>
                    </div>
                  )}
                </div>

                {/* Cost efficiency indicator meter */}
                <div className="pt-2">
                  <div className="flex justify-between items-center text-[10px] uppercase font-extrabold tracking-wider text-slate-500 mb-1.5">
                    <span className="flex items-center gap-1">
                      <Award size={10} /> Cost Efficiency
                    </span>
                    <span className="text-teal-400 font-mono">{s.cost_efficiency_score}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full transition-all duration-500" 
                      style={{ width: `${s.cost_efficiency_score}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Administrative actions */}
              {isEditable && (
                <div className="flex gap-2 border-t border-slate-850/60 mt-5 pt-4 justify-end">
                  <button
                    onClick={() => handleOpenEdit(s)}
                    className="flex items-center gap-1 px-2.5 py-1 bg-slate-850 hover:bg-slate-800 text-[10px] font-bold text-slate-300 hover:text-white rounded border border-slate-800 transition"
                  >
                    <Edit size={10} />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="flex items-center gap-1 px-2.5 py-1 bg-slate-850 hover:bg-rose-950/20 text-[10px] font-bold text-slate-300 hover:text-rose-450 rounded border border-slate-800 hover:border-rose-900/20 transition"
                  >
                    <Trash2 size={10} />
                    <span>Remove</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Register/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSupplier ? 'Modify Supplier Details' : 'Register New Vendor'}
      >
        {error && (
          <div className="mb-4 p-4 bg-rose-950/40 border border-rose-500/30 text-rose-100 rounded-xl flex gap-2 items-center text-xs">
            <AlertCircle size={14} className="text-rose-400 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
              Supplier Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Medline Industries"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
              Contact Person
            </label>
            <input
              type="text"
              value={formData.contact_person}
              onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
              placeholder="Jane Watson"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Contact Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="contact@medline.com"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Contact Phone
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="1-800-555-0100"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Performance Rating (0.0 to 5.0)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Cost Efficiency Score (0 to 100)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.cost_efficiency_score}
                onChange={(e) => setFormData({ ...formData, cost_efficiency_score: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold transition"
            >
              {editingSupplier ? 'Save Changes' : 'Register Vendor'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Suppliers;
