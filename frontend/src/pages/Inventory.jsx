import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlerts } from '../context/AlertContext';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Package, 
  AlertTriangle, 
  Calendar,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';

const Inventory = () => {
  const { user } = useAuth();
  const { refreshAlerts } = useAlerts();

  // Inventory lists & stats
  const [items, setItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Modal controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    SKU: '',
    category: '',
    quantity: 0,
    reorder_level: 10,
    expiry_date: '',
    supplier_id: ''
  });

  const isEditable = user?.role === 'Admin' || user?.role === 'Inventory Manager';

  // Load inventory list & suppliers
  const loadData = async () => {
    setLoading(true);
    try {
      // Gather both items and suppliers in parallel
      const [fetchedItems, fetchedSuppliers] = await Promise.all([
        api.inventory.getAll(),
        api.suppliers.getAll()
      ]);
      setItems(fetchedItems);
      setSuppliers(fetchedSuppliers);
    } catch (err) {
      setError('Failed to load inventory assets. Please check backend connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter items programmatically for real-time reactivity
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                          item.SKU.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === '' || item.category === category;
    const matchesLowStock = !lowStockOnly || item.quantity <= item.reorder_level;
    return matchesSearch && matchesCategory && matchesLowStock;
  });

  // Calculate top KPI stats from active state
  const totalUniqueLines = items.length;
  const totalQuantitySum = items.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockCount = items.filter(item => item.quantity <= item.reorder_level).length;

  // Open modal for add
  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      SKU: '',
      category: '',
      quantity: 10,
      reorder_level: 5,
      expiry_date: '',
      supplier_id: suppliers[0]?.id || ''
    });
    setError('');
    setIsModalOpen(true);
  };

  // Open modal for edit
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      SKU: item.SKU,
      category: item.category,
      quantity: item.quantity,
      reorder_level: item.reorder_level,
      expiry_date: item.expiry_date || '',
      supplier_id: item.supplier_id || ''
    });
    setError('');
    setIsModalOpen(true);
  };

  // Handle Form Submit (Add or Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Basic client validation
    if (!formData.name || !formData.SKU || !formData.category) {
      setError('Please fill in all required fields (Name, SKU, Category).');
      return;
    }

    try {
      const payload = {
        ...formData,
        quantity: parseInt(formData.quantity) || 0,
        reorder_level: parseInt(formData.reorder_level) || 0,
        supplier_id: formData.supplier_id ? parseInt(formData.supplier_id) : null,
        expiry_date: formData.expiry_date || null
      };

      if (editingItem) {
        await api.inventory.update(editingItem.id, payload);
      } else {
        await api.inventory.create(payload);
      }

      setIsModalOpen(false);
      loadData();
      refreshAlerts(); // Sweep alerts dynamically
    } catch (err) {
      setError(err.message || 'Failed to save inventory item.');
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this inventory item?')) {
      try {
        await api.inventory.delete(id);
        loadData();
        refreshAlerts();
      } catch (err) {
        alert(err.message || 'Failed to delete item.');
      }
    }
  };

  // List unique categories for category filter
  const categoriesList = [...new Set(items.map(item => item.category))];

  return (
    <div className="space-y-6">
      {/* Top KPI StatCards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Stock Items" 
          value={totalUniqueLines} 
          subtext="Unique SKU inventory items"
          icon={Package} 
          color="teal"
        />
        <StatCard 
          title="Total Units On Hand" 
          value={totalQuantitySum} 
          subtext="Sum of all stocks combined"
          icon={Package} 
          color="sky"
        />
        <StatCard 
          title="Low Stock Items" 
          value={lowStockCount} 
          subtext="Items at or below reorder level"
          icon={AlertTriangle} 
          color={lowStockCount > 0 ? "amber" : "teal"}
        />
      </div>

      {/* Main Grid Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        {/* Table Header Filter Actions */}
        <div className="p-6 bg-slate-950/20 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Searching and Category filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search SKU or Name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-teal-500 text-white rounded-xl text-xs w-60 focus:outline-none transition"
              />
            </div>

            <div className="relative">
              <Filter size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="pl-9 pr-8 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-teal-500 text-white rounded-xl text-xs focus:outline-none appearance-none transition"
              >
                <option value="">All Categories</option>
                {categoriesList.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none pl-2">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
                className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 bg-slate-950 border-slate-800"
              />
              <span className="text-xs text-slate-400 font-semibold hover:text-slate-200 transition">
                Low Stock Only
              </span>
            </label>
          </div>

          {/* Add Item Action (Manager/Admin Only) */}
          {isEditable && (
            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-teal-900/10 hover:shadow-teal-500/10 transition"
            >
              <Plus size={16} />
              <span>Add Stock Item</span>
            </button>
          )}
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-slate-400">
              <RefreshCw className="animate-spin mx-auto mb-2 text-teal-400" size={24} />
              Fetching stocks database...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm">
              No inventory items found matching your filters.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/40 text-slate-400 text-[10px] uppercase font-bold tracking-wider border-b border-slate-800">
                  <th className="py-4 px-6">Item Name</th>
                  <th className="py-4 px-6">SKU Code</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6 text-right">Qty</th>
                  <th className="py-4 px-6 text-right">Reorder Level</th>
                  <th className="py-4 px-6">Expiry</th>
                  <th className="py-4 px-6">Supplier</th>
                  {isEditable && <th className="py-4 px-6 text-center">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/60 text-xs">
                {filteredItems.map((item) => {
                  const isLow = item.quantity <= item.reorder_level;
                  return (
                    <tr 
                      key={item.id} 
                      className={`hover:bg-slate-850/40 transition duration-150 ${
                        isLow ? 'bg-amber-950/10 hover:bg-amber-950/20 text-amber-100' : 'text-slate-300'
                      }`}
                    >
                      <td className="py-4 px-6 font-semibold text-white">
                        <div className="flex items-center gap-2">
                          <span>{item.name}</span>
                          {isLow && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/30 text-amber-400 font-extrabold text-[9px] uppercase tracking-wider flex items-center gap-1 shrink-0">
                              <AlertTriangle size={8} /> Low Stock
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-mono text-slate-400">{item.SKU}</td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-1 bg-slate-800 rounded-lg text-slate-300 border border-slate-750">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right font-bold text-white pr-8">{item.quantity}</td>
                      <td className="py-4 px-6 text-right font-medium text-slate-400 pr-8">{item.reorder_level}</td>
                      <td className="py-4 px-6">
                        {item.expiry_date ? (
                          <span className="flex items-center gap-1">
                            <Calendar size={12} className="text-slate-500" />
                            {item.expiry_date}
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-slate-400 font-medium">
                        {item.supplier?.name || <span className="text-slate-600">-</span>}
                      </td>
                      {isEditable && (
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleOpenEdit(item)}
                              title="Edit item details"
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-350 hover:text-white rounded-lg border border-slate-750 transition"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(item.id)}
                              title="Delete item"
                              className="p-1.5 bg-slate-800 hover:bg-rose-900/20 text-slate-350 hover:text-rose-400 rounded-lg border border-slate-750 hover:border-rose-950/30 transition"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add/Edit Modal Dialoag */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Inventory Item' : 'Add New Inventory Item'}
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
              Item Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Surgical Packs"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                SKU Code *
              </label>
              <input
                type="text"
                required
                value={formData.SKU}
                onChange={(e) => setFormData({ ...formData, SKU: e.target.value })}
                placeholder="SP-DISP-001"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Category *
              </label>
              <input
                type="text"
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Consumables"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Quantity *
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Reorder Level *
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.reorder_level}
                onChange={(e) => setFormData({ ...formData, reorder_level: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Expiry Date
              </label>
              <input
                type="date"
                value={formData.expiry_date}
                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition text-slate-300"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                Supplier
              </label>
              <select
                value={formData.supplier_id}
                onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-teal-500 text-white rounded-xl focus:outline-none transition appearance-none text-slate-300"
              >
                <option value="">No Supplier Link</option>
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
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
              {editingItem ? 'Save Changes' : 'Register Stock'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Inventory;
