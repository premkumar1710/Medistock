import React from 'react';

const StatCard = ({ title, value, subtext, icon: Icon, color = 'teal', onClick }) => {
  const colorMap = {
    teal: 'text-teal-400 bg-teal-500/10 border-teal-500/20 shadow-teal-500/5 hover:border-teal-500/40',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20 shadow-amber-500/5 hover:border-amber-500/40',
    rose: 'text-rose-400 bg-rose-500/10 border-rose-500/20 shadow-rose-500/5 hover:border-rose-500/40',
    sky: 'text-sky-400 bg-sky-500/10 border-sky-500/20 shadow-sky-500/5 hover:border-sky-500/40',
    slate: 'text-slate-400 bg-slate-500/10 border-slate-500/20 shadow-slate-500/5 hover:border-slate-500/40',
  };

  const cardStyle = colorMap[color] || colorMap.teal;

  return (
    <div 
      onClick={onClick}
      className={`p-6 rounded-2xl border bg-slate-900/60 backdrop-blur-xl shadow-xl flex items-center justify-between transition-all duration-300 relative group overflow-hidden ${
        onClick ? 'cursor-pointer hover:-translate-y-1' : ''
      } ${cardStyle.split(' ').slice(2).join(' ')}`}
    >
      {/* Visual background gradient stripe */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] transition duration-300 bg-gradient-to-r opacity-50 ${
        color === 'teal' ? 'from-teal-500 to-emerald-500' :
        color === 'amber' ? 'from-amber-500 to-orange-500' :
        color === 'rose' ? 'from-rose-500 to-pink-500' :
        color === 'sky' ? 'from-sky-500 to-blue-500' :
        'from-slate-500 to-slate-400'
      }`} />

      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
        <h3 className="text-3xl font-extrabold text-white tracking-tight">{value}</h3>
        {subtext && <p className="text-xs text-slate-500">{subtext}</p>}
      </div>

      <div className={`p-4 rounded-2xl border transition duration-300 ${cardStyle.split(' ').slice(0, 2).join(' ')}`}>
        <Icon size={24} />
      </div>
    </div>
  );
};

export default StatCard;
