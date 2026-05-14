import React from 'react';
import { useQuery } from 'react-query';
import { Building2, Users, CreditCard, Activity, ArrowUpRight, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { superAdminApi } from '../../api/superAdminApi';

export default function SuperAdminDashboard() {
  const { data: statsResponse, isLoading } = useQuery('superAdminStats', async () => {
    const res = await superAdminApi.getStats();
    return res.data.data;
  });

  const { data: pendingAdmins = [] } = useQuery('pendingAdminsList', async () => {
    try {
      const res = await superAdminApi.getPendingAdmins();
      return (res.data?.data || []).map(admin => ({
        id: admin.id,
        name: admin.name,
        type: 'Admin',
        date: admin.registeredAt ? new Date(admin.registeredAt).toLocaleDateString() : 'Recently',
        status: 'Pending'
      }));
    } catch { return []; }
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="bg-white/60 backdrop-blur-xl h-36 rounded-3xl border border-white/40"></div>)}
        </div>
        <div className="bg-white/60 backdrop-blur-xl h-[400px] rounded-3xl border border-white/40"></div>
      </div>
    );
  }

  const stats = statsResponse || {
    totalCompanies: 0,
    totalFarmers: 0,
    totalAdmins: 0,
    totalOwners: 0,
    companiesActive: 0,
    companiesInactive: 0,
    adminsActive: 0,
    farmersActive: 0,
    ownersActive: 0
  };

  const cards = [
    { title: 'Total Companies', value: stats.totalCompanies || 0, icon: Building2, color: 'from-blue-500 to-brand-500', trend: `${stats.companiesActive || 0} Active` },
    { title: 'Total Farmers', value: stats.totalFarmers || 0, icon: Users, color: 'from-dairy-400 to-dairy-600', trend: `${stats.farmersActive || 0} Active` },
    { title: 'Total Admins', value: stats.totalAdmins || 0, icon: ShieldCheck, color: 'from-indigo-400 to-purple-500', trend: `${stats.adminsActive || 0} Active` },
    { title: 'Total Owners', value: stats.totalOwners || 0, icon: CreditCard, color: 'from-emerald-400 to-green-500', trend: `${stats.ownersActive || 0} Active` },
  ];

  // Build chart data from real stats
  const growthData = [
    { label: 'Companies', value: stats.totalCompanies || 0 },
    { label: 'Admins', value: stats.totalAdmins || 0 },
    { label: 'Owners', value: stats.totalOwners || 0 },
    { label: 'Farmers', value: stats.totalFarmers || 0 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* 3D NATURAL HERO BANNER */}
      <div className="relative w-full h-64 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-brand-500/20 border border-white/50 group">
        <img 
          src="/dairy_farm_bg.png" 
          alt="Natural Farm" 
          className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent"></div>
        <div className="absolute inset-0 p-10 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 w-max mb-4">
             <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
             <span className="text-white text-xs font-bold tracking-wider uppercase">Live Network</span>
          </div>
          <h2 className="text-4xl font-display font-extrabold text-white mb-2 tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            System Overview
          </h2>
          <p className="text-gray-100 font-medium max-w-md drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            Monitor real-time analytics, platform growth, and manage your dairy company network effortlessly.
          </p>
        </div>
      </div>

      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-end items-start sm:items-center gap-4">
        <div className="flex gap-3">
          <Link to="/super-admin/pending-admins" className="flex items-center gap-2 bg-white/80 backdrop-blur-md border border-white hover:bg-white text-slate-700 px-5 py-2.5 rounded-2xl font-bold transition-all shadow-lg shadow-slate-200/50 hover:shadow-xl hover:-translate-y-0.5">
            <Clock size={18} className="text-blue-600" />
            Approvals
            <span className="bg-gradient-to-r from-blue-500 to-teal-500 text-white text-xs py-0.5 px-2 rounded-full font-bold ml-1">{pendingAdmins.length}</span>
          </Link>
        </div>
      </div>

      {/* STATS ROW - PREMIUM GLASSMORPHISM */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx} 
              className="group relative bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/80 shadow-lg shadow-slate-200/40 hover:shadow-xl hover:shadow-brand-500/10 transition-all duration-300 hover:-translate-y-1 overflow-hidden"
            >
              {/* Animated background blob */}
              <div className={`absolute -right-10 -top-10 w-32 h-32 bg-gradient-to-br ${card.color} rounded-full opacity-10 group-hover:scale-150 transition-transform duration-700 ease-out`}></div>
              
              <div className="relative z-10 flex justify-between items-start">
                <div>
                  <p className="text-sm font-semibold text-slate-500 tracking-wide">{card.title}</p>
                  <h3 className="text-4xl font-display font-extrabold text-slate-800 mt-2 tracking-tight">{card.value}</h3>
                  <div className="flex items-center gap-1 mt-3 text-xs font-bold text-emerald-600 bg-emerald-50 w-max px-2 py-1 rounded-lg">
                    <ArrowUpRight size={14} />
                    {card.trend}
                  </div>
                </div>
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white shadow-lg transform group-hover:rotate-6 transition-transform duration-300`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* CHART SECTION - Shows entity distribution */}
        <div className="lg:col-span-2 bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-white shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between mb-8">
             <div>
               <h3 className="text-xl font-display font-bold text-slate-800">Platform Distribution</h3>
               <p className="text-sm font-medium text-slate-500">Total entities across the platform</p>
             </div>
             <div className="p-2 bg-brand-50 rounded-xl">
               <Activity className="text-brand-600" size={20} />
             </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="value" name="Count" stroke="#0ea5e9" strokeWidth={4} fillOpacity={1} fill="url(#colorValue)" activeDot={{ r: 6, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RECENT PENDING ADMINS - REAL DATA */}
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-white shadow-xl shadow-slate-200/50 flex flex-col">
          <div className="flex items-center justify-between mb-6">
             <h3 className="text-xl font-display font-bold text-slate-800">Pending Admins</h3>
             <Link to="/super-admin/pending-admins" className="text-sm font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1 transition-colors">
               View All <ArrowRight size={16} />
             </Link>
          </div>
          
          <div className="flex-1 space-y-4">
            {pendingAdmins.length > 0 ? pendingAdmins.slice(0, 5).map(reg => (
              <div key={reg.id} className="group p-4 bg-white/50 hover:bg-white rounded-2xl border border-slate-100 hover:border-brand-200 transition-all duration-300 hover:shadow-md cursor-pointer flex items-center gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 border bg-purple-50 border-purple-100 text-purple-600">
                  <Users size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate group-hover:text-brand-700 transition-colors">{reg.name}</p>
                  <p className="text-xs font-semibold text-slate-400 mt-0.5">{reg.date}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700">
                  {reg.status}
                </span>
              </div>
            )) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mb-4">
                  <ShieldCheck size={28} className="text-emerald-500" />
                </div>
                <p className="text-sm font-bold text-slate-800">All Caught Up!</p>
                <p className="text-xs text-slate-500 mt-1">No pending admin requests</p>
              </div>
            )}
          </div>

          <Link to="/super-admin/pending-admins" className="w-full mt-6 py-3.5 border-2 border-dashed border-slate-200 rounded-2xl text-sm font-bold text-slate-500 hover:bg-slate-50 hover:border-brand-300 hover:text-brand-600 transition-all text-center block">
            Manage Approvals
          </Link>
        </div>

      </div>
    </div>
  );
}
