import React from 'react';
import { useQuery } from 'react-query';
import { adminApi } from '../../api/adminApi';
import { Droplet, Users, IndianRupee, FileText, TrendingUp, Bell, UserCheck, ArrowRight, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Link } from 'react-router-dom';

export default function DairyAdminDashboard() {
  const { data: dashboardData, isLoading } = useQuery('adminDashboardStats', async () => {
    try {
      const [milkRes, pendingRes, notifRes] = await Promise.all([
        adminApi.getMilkReports(),
        adminApi.getPendingOwners(),
        adminApi.getNotifications()
      ]);
      
      const collections = milkRes.data?.data || [];
      const pendingOwners = pendingRes.data?.data || [];
      const notifications = notifRes.data?.data || [];

      // Calculate today's collection
      const todayStr = new Date().toISOString().split('T')[0];
      const todayCollections = collections.filter(c => c.collectionDate === todayStr);
      const totalMilkToday = todayCollections.reduce((sum, c) => sum + (c.quantity || 0), 0);
      const totalPayoutPending = collections.reduce((sum, c) => sum + (c.amount || 0), 0);

      // Build weekly chart from real data - group by day of week
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayCollections = collections.filter(c => c.collectionDate === dateStr);
        const cowMilk = dayCollections.filter(c => (c.cattleType || '').toLowerCase() === 'cow').reduce((s, c) => s + (c.quantity || 0), 0);
        const buffaloMilk = dayCollections.filter(c => (c.cattleType || '').toLowerCase() === 'buffalo').reduce((s, c) => s + (c.quantity || 0), 0);
        last7Days.push({
          day: dayNames[d.getDay()],
          cowMilk: parseFloat(cowMilk.toFixed(1)),
          buffaloMilk: parseFloat(buffaloMilk.toFixed(1))
        });
      }

      // Count distinct active owners from collections
      const ownerIds = new Set(collections.map(c => c.owner?.id).filter(Boolean));

      return {
        totalMilkToday,
        activeOwners: ownerIds.size,
        pendingOwners: pendingOwners.length,
        totalPayoutPending,
        growthRate: 'Active',
        chartData: last7Days,
        notifications: notifications.slice(0, 3).map(n => ({
          id: n.id,
          title: n.message,
          time: new Date(n.createdAt).toLocaleDateString(),
          type: n.notifType === 'approval' ? 'success' : 'info'
        })),
        recentReports: collections.length > 0
          ? [{ id: 1, title: `${collections.length} Collection Records`, date: 'Live Data', size: '-' }]
          : []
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white  h-96 rounded-2xl border border-gray-100 "></div>
          <div className="bg-white  h-96 rounded-2xl border border-gray-100 "></div>
        </div>
      </div>
    );
  }

  const stats = dashboardData || {
    totalMilkToday: 0,
    activeOwners: 0,
    pendingOwners: 0,
    totalPayoutPending: 0,
    growthRate: '-',
    chartData: [],
    notifications: [],
    recentReports: []
  };

  const statCards = [
    { title: "Today's Collection", value: `${stats.totalMilkToday.toLocaleString()} L`, icon: Droplet, color: 'bg-blue-600', trend: stats.growthRate },
    { title: 'Active Owners', value: stats.activeOwners, icon: Users, color: 'bg-indigo-600', trend: 'From collections' },
    { title: 'Pending Approvals', value: stats.pendingOwners, icon: UserCheck, color: 'bg-yellow-500', trend: 'Requires action' },
    { title: 'Total Collection Value', value: `₹${stats.totalPayoutPending.toLocaleString()}`, icon: IndianRupee, color: 'bg-green-600', trend: 'All time' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* ROLE-SPECIFIC HERO BANNER */}
      <div className="relative w-full h-64 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-indigo-500/20 border border-white/50 group">
        <img 
          src="/dairy_farm_bg.png" 
          alt="Company Management" 
          className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent"></div>
        <div className="absolute inset-0 p-10 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 w-max mb-4">
             <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
             <span className="text-white text-xs font-bold tracking-wider uppercase">Company Admin</span>
          </div>
          <h2 className="text-4xl font-display font-extrabold text-white mb-2 tracking-tight drop-shadow-lg">
            Company Command Center
          </h2>
          <p className="text-gray-100 font-medium max-w-lg drop-shadow-md">
            Manage your collection centers, set milk prices, and oversee operational efficiency across your entire dairy network.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900  tracking-tight">Dashboard Overview</h2>
          <p className="text-gray-500  mt-1">Real-time performance metrics and network status</p>
        </div>
      </div>

      {/* STATS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white  rounded-2xl p-6 shadow-sm border border-gray-100  relative overflow-hidden group hover:shadow-md transition-all">
              <div className="absolute -right-6 -top-6 bg-gray-50  w-24 h-24 rounded-full transition-transform group-hover:scale-150 duration-500"></div>
              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-500  uppercase tracking-wider">{stat.title}</p>
                  <h3 className="text-3xl font-extrabold text-gray-900  mt-2 mb-1">{stat.value}</h3>
                  <p className={`text-xs font-medium ${stat.color.includes('yellow') ? 'text-yellow-600 ' : 'text-green-600 '}`}>
                    {stat.trend}
                  </p>
                </div>
                <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* CHART SECTION - REAL DATA */}
        <div className="lg:col-span-2 bg-white  rounded-2xl p-6 shadow-sm border border-gray-100 ">
          <div className="flex items-center justify-between mb-6">
             <div>
               <h3 className="text-lg font-bold text-gray-900 ">Milk Collection Volume (Past 7 Days)</h3>
               <p className="text-sm text-gray-500">Comparing Cow vs Buffalo milk procurement</p>
             </div>
             <Activity className="text-indigo-500" />
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                <Bar dataKey="cowMilk" name="Cow Milk (L)" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="buffaloMilk" name="Buffalo Milk (L)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* NOTIFICATIONS SECTION */}
        <div className="bg-white  rounded-2xl p-6 shadow-sm border border-gray-100  flex flex-col">
          <div className="flex items-center justify-between mb-6">
             <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-indigo-50  flex items-center justify-center text-indigo-600 ">
                 <Bell size={16} />
               </div>
               <h3 className="text-lg font-bold text-gray-900 ">Notifications</h3>
             </div>
          </div>
          <div className="flex-1 space-y-4">
            {stats.notifications.length > 0 ? stats.notifications.map(notif => (
              <div key={notif.id} className="flex gap-3 items-start border-b border-gray-50  pb-4 last:border-0 last:pb-0">
                <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                  notif.type === 'info' ? 'bg-blue-500' : 
                  notif.type === 'warning' ? 'bg-yellow-500' : 'bg-green-500'
                }`}></div>
                <div>
                  <p className="text-sm font-semibold text-gray-900  leading-snug">{notif.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-gray-400 text-center py-4">No notifications</p>
            )}
          </div>
          <Link to="/admin/notifications" className="mt-6 text-sm font-semibold text-indigo-600  hover:text-indigo-800 flex items-center justify-center gap-1 transition-colors">
            View All Notifications <ArrowRight size={14} />
          </Link>
        </div>

      </div>

      {/* LOWER ROW: Pending Owners & Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* PENDING OWNERS */}
        <div className="bg-white  rounded-2xl shadow-sm border border-gray-100  overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100  flex justify-between items-center bg-gray-50/50 ">
            <div>
              <h3 className="text-lg font-bold text-gray-900 ">Action Required</h3>
              <p className="text-sm text-gray-500">Pending Dairy Owner Approvals</p>
            </div>
            <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2.5 py-0.5 rounded-full border border-yellow-200">
              {stats.pendingOwners} New
            </span>
          </div>
          <div className="p-6 flex-1 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-yellow-50  rounded-full flex items-center justify-center mb-4 border border-yellow-100 ">
              <UserCheck size={28} className="text-yellow-600 " />
            </div>
            <h4 className="text-gray-900  font-semibold mb-1">You have {stats.pendingOwners} applications waiting</h4>
            <p className="text-sm text-gray-500 max-w-sm mb-6">Review owner documents and assign them to specific collection centers before they can start onboarding farmers.</p>
            <Link to="/admin/pending-owners" className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition-colors shadow-sm">
              Review Applications
            </Link>
          </div>
        </div>

        {/* REPORTS SUMMARY */}
        <div className="bg-white  rounded-2xl shadow-sm border border-gray-100  overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100  flex justify-between items-center bg-gray-50/50 ">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-indigo-50  flex items-center justify-center text-indigo-600 ">
                 <FileText size={20} />
               </div>
               <div>
                 <h3 className="text-lg font-bold text-gray-900 ">Collection Summary</h3>
                 <p className="text-sm text-gray-500">Real-time data from your network</p>
               </div>
            </div>
          </div>
          <div className="p-4 flex-1">
            <div className="space-y-3">
              {stats.recentReports.length > 0 ? stats.recentReports.map(report => (
                <div key={report.id} className="group flex items-center justify-between p-4 rounded-xl border border-gray-100  hover:border-indigo-200 hover:bg-indigo-50/50 transition-all cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-gray-50  border border-gray-200  flex items-center justify-center group-hover:bg-indigo-100 group-hover:border-indigo-200 transition-colors text-gray-500 group-hover:text-indigo-600">
                      <FileText size={18} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900  group-hover:text-indigo-700 transition-colors">{report.title}</p>
                      <p className="text-xs text-gray-500">{report.date} • {report.size}</p>
                    </div>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-gray-400 text-center py-8">No collection records yet</p>
              )}
            </div>
            
            <Link to="/admin/milk-reports" className="mt-4 w-full flex items-center justify-center gap-2 py-3 px-4 border border-dashed border-gray-300  rounded-xl text-sm font-semibold text-gray-600  hover:bg-gray-50 hover:border-gray-400 transition-all">
              View All Reports
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
