import React from 'react';
import { useQuery } from 'react-query';
import { ownerApi } from '../../api/ownerApi';
import { Droplet, Users, IndianRupee, TrendingUp, CheckCircle, Clock, Activity, ArrowRight, UserPlus, PlusCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';

export default function DairyOwnerDashboard() {
  const { data: dashboardData, isLoading } = useQuery('ownerDashboardStats', async () => {
    try {
      const [farmersRes, pendingRes, collectionsRes, paymentsRes] = await Promise.all([
        ownerApi.getFarmers(),
        ownerApi.getPendingFarmers(),
        ownerApi.getReports(),
        ownerApi.getFarmerPayments()
      ]);
      
      const farmers = farmersRes.data?.data || [];
      const pendingFarmers = pendingRes.data?.data || [];
      const collections = collectionsRes.data?.data || [];
      const payouts = paymentsRes.data?.data || [];

      // Calculate today's collection
      const todayStr = new Date().toLocaleDateString('sv-SE');
      const todayCollections = collections.filter(c => c.collectionDate === todayStr);
      const todayCollection = todayCollections.reduce((sum, c) => sum + (c.quantityLiters || 0), 0);
      
      const todayPayouts = payouts
        .filter(p => p.paymentDate === todayStr)
        .reduce((sum, p) => sum + (p.amount || 0), 0);

      // Build chart data from real collections (today's entries by time)
      const chartData = todayCollections.length > 0
        ? todayCollections.map(c => ({
            time: c.createdAt ? new Date(c.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '',
            amount: c.quantityLiters || 0
          }))
        : [];

      // Calculate session summaries from today's collections
      const morningCollections = todayCollections.filter(c => (c.session || '').toLowerCase() === 'morning');
      const eveningCollections = todayCollections.filter(c => (c.session || '').toLowerCase() === 'evening');
      const morningTotal = morningCollections.reduce((s, c) => s + (c.quantityLiters || 0), 0);
      const eveningTotal = eveningCollections.reduce((s, c) => s + (c.quantityLiters || 0), 0);

      return {
        todayCollection: todayCollection.toFixed(1),
        totalFarmers: farmers.length,
        pendingFarmers: pendingFarmers.length,
        todayPayouts: todayPayouts.toFixed(2),
        growth: 'Active',
        chartData,
        morningTotal: morningTotal.toFixed(1),
        eveningTotal: eveningTotal.toFixed(1),
        recentCollections: todayCollections.slice(0, 5).map(c => ({
          id: c.id,
          farmerName: c.farmer ? c.farmer.name : 'Unknown',
          time: c.createdAt ? new Date(c.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-',
          type: c.cattleType,
          quantity: c.quantityLiters,
          fat: c.fat,
          snf: c.snf,
          amount: c.amount || 0
        }))
      };
    } catch (err) {
      console.error(err);
      return null;
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="bg-white  h-32 rounded-2xl border border-gray-100 "></div>)}
        </div>
        <div className="bg-white  h-96 rounded-2xl border border-gray-100 "></div>
      </div>
    );
  }

  const stats = dashboardData || {
    todayCollection: 0,
    totalFarmers: 0,
    pendingFarmers: 0,
    todayPayouts: 0,
    growth: '-',
    chartData: [],
    morningTotal: '0.0',
    eveningTotal: '0.0',
    recentCollections: []
  };

  const statCards = [
    { title: "Today's Milk (Liters)", value: stats.todayCollection, icon: Droplet, color: 'bg-blue-600', trend: stats.growth },
    { title: 'Total Farmers', value: stats.totalFarmers, icon: Users, color: 'bg-indigo-600', trend: 'Registered' },
    { title: 'Pending Farmers', value: stats.pendingFarmers, icon: Clock, color: 'bg-yellow-500', trend: 'Needs Approval' },
    { title: "Today's Payout", value: `₹${Number(stats.todayPayouts).toLocaleString()}`, icon: IndianRupee, color: 'bg-green-600', trend: 'Calculated' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* ROLE-SPECIFIC HERO BANNER */}
      <div className="relative w-full h-64 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-brand-500/20 border border-white/50 group">
        <img 
          src="/dairy_farm_bg.png" 
          alt="Collection Center" 
          className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent"></div>
        <div className="absolute inset-0 p-10 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 w-max mb-4">
             <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
             <span className="text-white text-xs font-bold tracking-wider uppercase">Dairy Owner</span>
          </div>
          <h2 className="text-4xl font-display font-extrabold text-white mb-2 tracking-tight drop-shadow-lg">
            Collection Center Overview
          </h2>
          <p className="text-gray-100 font-medium max-w-lg drop-shadow-md">
            Track daily milk intake, approve new farmers, and manage real-time deposits and payouts at your center.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900  tracking-tight">Center Operations</h2>
          <p className="text-gray-500  mt-1">Manage daily intake, farmers, and milk deposits</p>
        </div>
        <div className="flex gap-3">
          <Link to="/owner/pending-farmers" className="flex items-center gap-2 bg-white  border border-gray-200  hover:bg-gray-50 text-gray-700  px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm">
            <UserPlus size={18} />
            Approvals
          </Link>
          <Link to="/owner/add-collection" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm shadow-indigo-600/20">
            <PlusCircle size={18} />
            New Entry
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const isFarmersCard = stat.title === 'Total Farmers';
          
          const CardContent = (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all h-full">
              <div className="absolute -right-6 -top-6 bg-gray-50 w-24 h-24 rounded-full transition-transform group-hover:scale-150 duration-500"></div>
              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{stat.title}</p>
                  <h3 className="text-3xl font-extrabold text-gray-900 mt-2 mb-1">{stat.value}</h3>
                  <p className={`text-xs font-medium ${stat.color.includes('yellow') ? 'text-yellow-600' : 'text-green-600'}`}>
                    {stat.trend}
                  </p>
                </div>
                <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          );

          if (isFarmersCard) {
            return (
              <Link key={index} to="/owner/farmers" className="block transform hover:-translate-y-1 transition-transform">
                {CardContent}
              </Link>
            );
          }

          return (
            <div key={index}>
              {CardContent}
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* CHART SECTION - REAL DATA */}
        <div className="lg:col-span-2 bg-white  rounded-2xl p-6 shadow-sm border border-gray-100 ">
          <div className="flex items-center justify-between mb-6">
             <div>
               <h3 className="text-lg font-bold text-gray-900 ">Today's Collection Flow</h3>
               <p className="text-sm text-gray-500">Real-time milk deposit volume across shifts</p>
             </div>
             <Activity className="text-blue-500" />
          </div>
          <div className="h-80 w-full">
            {stats.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 'bold' }}
                    formatter={(value) => [`${value} Liters`, 'Collection']}
                  />
                  <Area type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorAmount)" activeDot={{ r: 6, strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <Droplet size={48} className="mx-auto mb-3 opacity-30" />
                  <p className="font-semibold">No collections today yet</p>
                  <p className="text-sm mt-1">Chart will update as milk is collected</p>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* QUICK ACTIONS & SUMMARY */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
             <div className="relative z-10">
               <h3 className="text-lg font-bold mb-2">Record Payment</h3>
               <p className="text-indigo-100 text-sm mb-6">Disburse funds to farmers for the last billing cycle.</p>
               <button className="w-full bg-white text-indigo-700 font-bold py-3 rounded-xl shadow-sm hover:bg-gray-50 transition-colors">
                 Process Payments
               </button>
             </div>
             <IndianRupee size={120} className="absolute -right-4 -bottom-4 text-white opacity-10" />
          </div>

          <div className="bg-white  rounded-2xl p-6 shadow-sm border border-gray-100 ">
             <h3 className="text-lg font-bold text-gray-900  mb-4">Shift Summary</h3>
             <div className="space-y-3">
               <div className="flex justify-between items-center p-3 bg-gray-50  rounded-xl">
                 <span className="text-sm font-semibold text-gray-600 ">Morning Shift</span>
                 <span className="font-bold text-gray-900 ">{stats.morningTotal} L</span>
               </div>
               <div className="flex justify-between items-center p-3 bg-gray-50  rounded-xl">
                 <span className="text-sm font-semibold text-gray-600 ">Evening Shift</span>
                 <span className="font-bold text-indigo-600 ">{stats.eveningTotal} L</span>
               </div>
             </div>
          </div>
        </div>

      </div>

      {/* DAILY COLLECTION HISTORY */}
      <div className="bg-white  rounded-2xl shadow-sm border border-gray-100  overflow-hidden">
        <div className="p-6 border-b border-gray-100  flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-gray-900 ">Recent Collections</h3>
            <p className="text-sm text-gray-500">Latest milk deposits recorded today</p>
          </div>
          <Link to="/owner/reports" className="text-sm font-semibold text-indigo-600  hover:text-indigo-800 flex items-center gap-1">
            View Full Ledger <ArrowRight size={16} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50  text-gray-500  text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Time</th>
                <th className="p-4 font-semibold">Farmer Name</th>
                <th className="p-4 font-semibold">Type</th>
                <th className="p-4 font-semibold">Quantity (L)</th>
                <th className="p-4 font-semibold">Quality (FAT/SNF)</th>
                <th className="p-4 font-semibold text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 ">
              {stats.recentCollections.length > 0 ? stats.recentCollections.map(collection => (
                <tr key={collection.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-sm font-medium text-gray-500 ">{collection.time}</td>
                  <td className="p-4">
                    <span className="font-semibold text-gray-900 ">{collection.farmerName}</span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                      (collection.type || '').toLowerCase() === 'cow' 
                      ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      {collection.type}
                    </span>
                  </td>
                  <td className="p-4 text-sm font-bold text-gray-900 ">
                    {Number(collection.quantity).toFixed(1)}
                  </td>
                  <td className="p-4 text-sm text-gray-600 ">
                    <span className="text-gray-900  font-medium">{collection.fat}</span> FAT / <span className="text-gray-900  font-medium">{collection.snf}</span> SNF
                  </td>
                  <td className="p-4 text-right font-bold text-green-600 ">
                    ₹{Number(collection.amount).toFixed(2)}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-sm text-gray-400">No collections recorded today yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
