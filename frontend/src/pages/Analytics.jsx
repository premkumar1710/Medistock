import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line 
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart as PieIcon, 
  DollarSign, 
  Package, 
  Wrench, 
  Activity 
} from 'lucide-react';
import StatCard from '../components/StatCard';

const Analytics = () => {
  const [summary, setSummary] = useState(null);
  const [monthlyUsage, setMonthlyUsage] = useState([]);
  const [deptConsumption, setDeptConsumption] = useState([]);
  const [inventoryTrends, setInventoryTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load analytics reports
  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const [
          fetchedSummary, 
          fetchedMonthly, 
          fetchedDept, 
          fetchedTrends
        ] = await Promise.all([
          api.analytics.getSummary(),
          api.analytics.getMonthlyUsage(),
          api.analytics.getDepartmentConsumption(),
          api.analytics.getInventoryTrends()
        ]);

        setSummary(fetchedSummary);
        setMonthlyUsage(fetchedMonthly);
        setDeptConsumption(fetchedDept);
        setInventoryTrends(fetchedTrends);
      } catch (error) {
        console.error('Failed to load analytics records:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const COLORS = ['#0d9488', '#6366f1', '#38bdf8', '#f59e0b', '#10b981', '#ec4899'];

  return (
    <div className="space-y-6">
      {/* High level KPI cards */}
      {!loading && summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Total Stock Count"
            value={summary.inventory.totalQuantity}
            subtext={`${summary.inventory.uniqueLines} unique SKU lines`}
            icon={Package}
            color="teal"
          />
          <StatCard
            title="Operational Devices"
            value={summary.equipment.operational}
            subtext={`Out of ${summary.equipment.total} total units`}
            icon={Activity}
            color="sky"
          />
          <StatCard
            title="Active Maintenance"
            value={summary.equipment.underMaintenance}
            subtext="Devices in service"
            icon={Wrench}
            color={summary.equipment.underMaintenance > 0 ? "amber" : "teal"}
          />
          <StatCard
            title="Low Stock Warning"
            value={summary.inventory.lowStockLines}
            subtext="SKUs needing replacement"
            icon={TrendingUp}
            color={summary.inventory.lowStockLines > 0 ? "rose" : "teal"}
          />
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <BarChart3 className="animate-spin mx-auto mb-2 text-teal-400" size={24} />
          Compiling business intelligence metrics...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Bar Chart: Monthly Supply Usage */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
            <div className="mb-4">
              <h4 className="font-bold text-white text-sm tracking-wide flex items-center gap-2">
                <BarChart3 size={16} className="text-teal-400" />
                Monthly Supply Usage
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Quantity of surgical packs, syringes, and PPE items consumed</p>
            </div>
            <div className="h-80 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyUsage} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '10px' }} />
                  <Bar dataKey="Surgical Packs" fill="#0d9488" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Syringes & Needles" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="PPE Kits" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie Chart: Department Consumption */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
            <div className="mb-4">
              <h4 className="font-bold text-white text-sm tracking-wide flex items-center gap-2">
                <PieIcon size={16} className="text-teal-400" />
                Department Equipment Allocation
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Distribution count of registered medical machinery per division</p>
            </div>
            <div className="h-80 w-full flex flex-col md:flex-row items-center justify-center gap-6">
              <div className="h-full w-full md:w-1/2 text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deptConsumption}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {deptConsumption.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Custom Legend for Pie Chart */}
              <div className="w-full md:w-1/2 grid grid-cols-2 gap-3 text-xs">
                {deptConsumption.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-md shrink-0" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <div className="overflow-hidden">
                      <span className="text-slate-400 font-semibold truncate block">{entry.name}</span>
                      <span className="text-white font-mono font-bold text-[10px]">{entry.value} unit(s)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Line Chart: Inventory trends over time */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl lg:col-span-2 flex flex-col justify-between">
            <div className="mb-4">
              <h4 className="font-bold text-white text-sm tracking-wide flex items-center gap-2">
                <TrendingUp size={16} className="text-teal-400" />
                Inventory Stock & Consumption Flow
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Historical timeline tracking incoming stocks, consumed units, and total balance</p>
            </div>
            <div className="h-80 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={inventoryTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="incoming" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="consumed" stroke="#ec4899" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="balance" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default Analytics;
