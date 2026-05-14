import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { CreditCard, Search, Filter, MoreVertical, Plus, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { superAdminApi } from '../../api/superAdminApi';

export default function Subscriptions() {
  const [searchTerm, setSearchTerm] = useState('');
  
  // API call
  const { data: subsResponse, isLoading } = useQuery('subscriptions', async () => {
    try {
      const res = await superAdminApi.getSubscriptions();
      if (res.data && res.data.data) {
        return res.data.data.map(sub => {
          const endDate = new Date(sub.endDate);
          const now = new Date();
          const daysLeft = (endDate - now) / (1000 * 60 * 60 * 24);
          
          let status = 'Expired';
          if (daysLeft > 30) status = 'Active';
          else if (daysLeft > 0) status = 'Expiring Soon';

          return {
            id: sub.id,
            company: sub.company ? sub.company.name : 'Unknown',
            plan: 'Custom Plan',
            amount: `₹${sub.amount}`,
            status,
            nextBilling: endDate.toLocaleDateString(),
            farmersLimit: 'Unlimited'
          };
        });
      }
      return [];
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  const subscriptions = subsResponse || [];
  
  const filteredSubs = subscriptions.filter(sub => 
    sub.company.toLowerCase().includes(searchTerm.toLowerCase()) || 
    sub.plan.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Active': return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-sm"><CheckCircle size={14}/> {status}</span>;
      case 'Expired': return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-red-50 text-red-700 border border-red-100 shadow-sm"><AlertTriangle size={14}/> {status}</span>;
      case 'Expiring Soon': return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-700 border border-amber-100 shadow-sm"><Clock size={14}/> {status}</span>;
      default: return <span className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 text-slate-700 border border-slate-200 shadow-sm">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700 relative z-10">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/70 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-lg shadow-slate-200/50">
        <div>
          <h2 className="text-3xl font-display font-extrabold text-slate-800 tracking-tight drop-shadow-sm">Subscription Plans</h2>
          <p className="text-slate-600 font-medium mt-1">Manage billing, plans, and company subscriptions</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-500/30 hover:shadow-xl hover:-translate-y-0.5">
          <Plus size={20} />
          Create New Plan
        </button>
      </div>

      {/* STATS ROW */}
      {(() => {
        const activeSubs = subscriptions.filter(s => s.status === 'Active').length;
        const totalRevenue = subscriptions.reduce((sum, s) => sum + parseFloat((s.amount || '₹0').replace('₹', '').replace(',', '') || 0), 0);
        const expiringSubs = subscriptions.filter(s => s.status === 'Expiring Soon').length;
        return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-xl shadow-slate-200/40 flex items-center gap-4 hover:-translate-y-1 transition-transform">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-sm">
            <CheckCircle size={28} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 tracking-wide">Active Subscriptions</p>
            <p className="text-3xl font-display font-extrabold text-slate-800 tracking-tight">{activeSubs}</p>
          </div>
        </div>
        <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-xl shadow-slate-200/40 flex items-center gap-4 hover:-translate-y-1 transition-transform">
          <div className="w-14 h-14 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600 border border-brand-100 shadow-sm">
            <CreditCard size={28} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 tracking-wide">Total Revenue</p>
            <p className="text-3xl font-display font-extrabold text-slate-800 tracking-tight">₹{totalRevenue.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-xl shadow-slate-200/40 flex items-center gap-4 hover:-translate-y-1 transition-transform">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100 shadow-sm">
            <AlertTriangle size={28} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 tracking-wide">Expiring in 30 days</p>
            <p className="text-3xl font-display font-extrabold text-slate-800 tracking-tight">{expiringSubs}</p>
          </div>
        </div>
      </div>
        );
      })()}

      {/* TABLE CONTAINER */}
      <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-xl shadow-slate-200/40 border border-white overflow-hidden">
        
        {/* FILTER BAR */}
        <div className="p-6 border-b border-slate-100/50 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/30">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by company or plan name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all text-slate-800 font-medium placeholder-slate-400"
            />
          </div>
          <button className="flex items-center gap-2 px-5 py-3 bg-white/50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 hover:bg-white hover:border-brand-300 transition-all shadow-sm w-full sm:w-auto">
            <Filter size={16} className="text-brand-500" />
            Filters
          </button>
        </div>

        {/* DATA TABLE */}
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                <th className="p-5 pl-6 border-b border-slate-100">Company</th>
                <th className="p-5 border-b border-slate-100">Current Plan</th>
                <th className="p-5 border-b border-slate-100">Amount</th>
                <th className="p-5 border-b border-slate-100">Farmer Limit</th>
                <th className="p-5 border-b border-slate-100">Next Billing</th>
                <th className="p-5 border-b border-slate-100">Status</th>
                <th className="p-5 pr-6 border-b border-slate-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              {isLoading ? (
                [1,2,3,4].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-5 pl-6"><div className="h-5 bg-slate-200 rounded-md w-32"></div></td>
                    <td className="p-5"><div className="h-6 bg-slate-200 rounded-md w-20"></div></td>
                    <td className="p-5"><div className="h-5 bg-slate-200 rounded-md w-24"></div></td>
                    <td className="p-5"><div className="h-5 bg-slate-200 rounded-md w-16"></div></td>
                    <td className="p-5"><div className="h-5 bg-slate-200 rounded-md w-24"></div></td>
                    <td className="p-5"><div className="h-6 bg-slate-200 rounded-md w-20"></div></td>
                    <td className="p-5 pr-6"><div className="h-5 bg-slate-200 rounded-md w-8 ml-auto"></div></td>
                  </tr>
                ))
              ) : filteredSubs.length > 0 ? (
                filteredSubs.map(sub => (
                  <tr key={sub.id} className="hover:bg-brand-50/30 transition-colors group">
                    <td className="p-5 pl-6">
                      <p className="font-bold text-slate-800 text-base">{sub.company}</p>
                    </td>
                    <td className="p-5">
                      <span className="inline-flex px-3 py-1.5 rounded-xl bg-brand-50 text-brand-700 text-xs font-bold border border-brand-100 shadow-sm">
                        {sub.plan}
                      </span>
                    </td>
                    <td className="p-5 text-sm font-bold text-slate-700">
                      {sub.amount}
                    </td>
                    <td className="p-5 text-sm font-semibold text-slate-500">
                      {sub.farmersLimit}
                    </td>
                    <td className="p-5 text-sm font-semibold text-slate-500">
                      {sub.nextBilling}
                    </td>
                    <td className="p-5">
                      {getStatusBadge(sub.status)}
                    </td>
                    <td className="p-5 pr-6 text-right">
                      <button className="p-2 text-slate-400 hover:text-brand-600 hover:bg-white border border-transparent hover:border-slate-200 rounded-xl transition-all shadow-sm">
                        <MoreVertical size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="p-12 text-center text-slate-500">
                    <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CreditCard size={32} className="text-slate-300" />
                    </div>
                    <p className="text-xl font-display font-bold text-slate-800 mb-1">No subscriptions found</p>
                    <p className="text-sm font-medium">Try adjusting your search filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
