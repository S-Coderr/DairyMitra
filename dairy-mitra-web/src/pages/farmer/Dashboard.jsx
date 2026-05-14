import React from 'react';
import { useQuery } from 'react-query';
import { farmerApi } from '../../api/farmerApi';
import { Droplet, IndianRupee, TrendingUp, Calendar, Bell, ArrowRight, Wallet, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';

export default function FarmerDashboard() {
  const { data: dashboardData, isLoading } = useQuery('farmerDashboardStats', async () => {
    try {
      const [milkRes, paymentsRes, notifRes] = await Promise.all([
        farmerApi.getRecentCollections(),
        farmerApi.getPayments(),
        farmerApi.getNotifications()
      ]);
      
      const milkHistory = milkRes.data?.data || [];
      const paymentHistory = paymentsRes.data?.data || [];
      const notifications = notifRes.data?.data || [];
      
      // Calculate stats
      const thisMonthMilk = milkHistory.reduce((sum, m) => sum + (m.quantityLiters || 0), 0);
      const thisMonthEarnings = milkHistory.reduce((sum, m) => sum + (m.amount || 0), 0);
      const lastPayment = paymentHistory.length > 0 ? paymentHistory[0] : null;
      
      const chartData = milkHistory.slice(0, 7).reverse().map(m => ({
        date: m.collectionDate ? new Date(m.collectionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '',
        milk: m.quantityLiters || 0
      }));

      return {
        thisMonthMilk: thisMonthMilk.toFixed(1),
        thisMonthEarnings: thisMonthEarnings,
        lastPaymentAmount: lastPayment ? lastPayment.amount : 0,
        lastPaymentDate: lastPayment ? new Date(lastPayment.paymentDate).toLocaleDateString() : '-',
        growth: 'Active',
        chartData,
        milkHistory: milkHistory.slice(0, 5).map(m => ({
          id: m.id,
          date: new Date(m.collectionDate).toLocaleString(),
          shift: m.session || 'morning',
          type: m.cattleType,
          quantity: m.quantityLiters,
          fat: m.fat,
          snf: m.snf,
          amount: m.amount || 0
        })),
        paymentHistory: paymentHistory.slice(0, 3).map(p => ({
          id: p.id,
          cycle: 'Recent',
          date: new Date(p.paymentDate).toLocaleDateString(),
          amount: p.amount,
          status: p.status || 'Paid'
        })),
        notifications: notifications.slice(0, 3).map(n => ({
          id: n.id,
          title: n.message,
          time: new Date(n.createdAt).toLocaleDateString(),
          type: 'info'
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
          {[1,2,3,4].map(i => <div key={i} className="bg-gray-200  h-32 rounded-2xl border border-gray-100 "></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-gray-200  h-80 rounded-2xl border border-gray-100 "></div>
          <div className="bg-gray-200  h-80 rounded-2xl border border-gray-100 "></div>
        </div>
      </div>
    );
  }

  const stats = dashboardData || {
    thisMonthMilk: 0,
    thisMonthEarnings: 0,
    lastPaymentAmount: 0,
    lastPaymentDate: '-',
    growth: '-',
    chartData: [],
    milkHistory: [],
    paymentHistory: [],
    notifications: []
  };

  const statCards = [
    { title: "This Month's Milk", value: `${stats.thisMonthMilk} L`, icon: Droplet, color: 'bg-blue-500', trend: stats.growth },
    { title: "This Month's Earnings", value: `₹${stats.thisMonthEarnings.toLocaleString()}`, icon: TrendingUp, color: 'bg-green-500', trend: 'Estimated' },
    { title: "Last Payment", value: `₹${stats.lastPaymentAmount.toLocaleString()}`, icon: Wallet, color: 'bg-indigo-500', trend: 'Credited' },
    { title: "Payment Date", value: stats.lastPaymentDate, icon: Calendar, color: 'bg-purple-500', trend: 'Bank Transfer' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* ROLE-SPECIFIC HERO BANNER */}
      <div className="relative w-full h-64 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-dairy-500/20 border border-white/50 group">
        <img 
          src="/dairy_farm_bg.png" 
          alt="Dairy Life" 
          className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent"></div>
        <div className="absolute inset-0 p-10 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 w-max mb-4">
             <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
             <span className="text-white text-xs font-bold tracking-wider uppercase">Farmer</span>
          </div>
          <h2 className="text-4xl font-display font-extrabold text-white mb-2 tracking-tight drop-shadow-lg">
            Your Dairy Life
          </h2>
          <p className="text-gray-100 font-medium max-w-lg drop-shadow-md">
            Monitor your daily milk contributions, track quality metrics, and stay updated on your earnings and payments.
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-3xl font-extrabold text-gray-900  tracking-tight">Personal Dashboard</h2>
        <p className="text-gray-500  mt-1">Track your daily milk deposits, earnings, and payouts</p>
      </div>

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
                  <p className="text-xs font-medium text-green-600 ">{stat.trend}</p>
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
               <h3 className="text-lg font-bold text-gray-900 ">Milk Deposit Volume (Recent)</h3>
               <p className="text-sm text-gray-500">Your recent contributions to the center</p>
             </div>
             <Activity className="text-blue-500" />
          </div>
          <div className="h-80 w-full">
            {stats.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 'bold', color: '#4f46e5' }}
                    formatter={(value) => [`${value} Liters`, 'Deposited']}
                  />
                  <Line type="monotone" dataKey="milk" stroke="#4f46e5" strokeWidth={4} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 8, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <Droplet size={48} className="mx-auto mb-3 opacity-30" />
                  <p className="font-semibold">No milk collection data yet</p>
                  <p className="text-sm mt-1">Your chart will appear after deposits are recorded</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* NOTIFICATIONS & PAYMENTS SECTION */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-1/4 translate-y-1/4">
              <Wallet size={120} />
            </div>
            <div className="relative z-10">
              <h3 className="text-green-100 font-semibold mb-1 flex items-center gap-2">
                <IndianRupee size={18} /> Estimated Next Payout
              </h3>
              <p className="text-4xl font-extrabold mt-2">₹{stats.thisMonthEarnings.toLocaleString()}</p>
              <p className="text-sm text-green-100 mt-2">Based on current month collections</p>
            </div>
          </div>

          <div className="bg-white  rounded-2xl p-6 shadow-sm border border-gray-100  flex flex-col">
            <div className="flex items-center justify-between mb-4">
               <div className="flex items-center gap-2">
                 <h3 className="text-lg font-bold text-gray-900 ">Alerts</h3>
               </div>
               <Bell size={18} className="text-gray-400" />
            </div>
            <div className="flex-1 space-y-4">
              {stats.notifications.length > 0 ? stats.notifications.map(notif => (
                <div key={notif.id} className="flex gap-3 items-start border-b border-gray-50  pb-4 last:border-0 last:pb-0">
                  <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                    notif.type === 'info' ? 'bg-blue-500' : 
                    notif.type === 'warning' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}></div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900  leading-snug">{notif.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-gray-400 text-center py-4">No notifications yet</p>
              )}
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* MILK HISTORY LEDGER */}
        <div className="bg-white  rounded-2xl shadow-sm border border-gray-100  overflow-hidden">
          <div className="p-6 border-b border-gray-100  flex justify-between items-center bg-gray-50/50 ">
            <div>
              <h3 className="text-lg font-bold text-gray-900 ">Recent Deposits</h3>
              <p className="text-sm text-gray-500">Your latest milk history</p>
            </div>
            <Link to="/farmer/milk-history" className="text-sm font-semibold text-indigo-600  hover:text-indigo-800 flex items-center gap-1">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {stats.milkHistory.length > 0 ? stats.milkHistory.map(record => (
                <div key={record.id} className="flex justify-between items-center p-4 border border-gray-100  rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-50  flex items-center justify-center text-blue-600  shrink-0">
                      <Droplet size={18}/>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 ">{record.date}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {record.shift} • FAT: {record.fat} • SNF: {record.snf}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-gray-900 ">₹{record.amount}</p>
                    <p className="text-xs font-bold text-indigo-600  mt-0.5">{record.quantity} L</p>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-gray-400 text-center py-8">No milk deposits recorded yet</p>
              )}
            </div>
          </div>
        </div>

        {/* PAYMENT HISTORY */}
        <div className="bg-white  rounded-2xl shadow-sm border border-gray-100  overflow-hidden">
          <div className="p-6 border-b border-gray-100  flex justify-between items-center bg-gray-50/50 ">
            <div>
              <h3 className="text-lg font-bold text-gray-900 ">Payment Records</h3>
              <p className="text-sm text-gray-500">Past disbursements to your bank</p>
            </div>
            <Link to="/farmer/payments" className="text-sm font-semibold text-indigo-600  hover:text-indigo-800 flex items-center gap-1">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white  text-gray-400  text-xs uppercase tracking-wider border-b border-gray-100 ">
                  <th className="p-4 font-semibold">Billing Cycle</th>
                  <th className="p-4 font-semibold">Date Paid</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 ">
                {stats.paymentHistory.length > 0 ? stats.paymentHistory.map(payment => (
                  <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-sm font-medium text-gray-900 ">{payment.cycle}</td>
                    <td className="p-4 text-sm text-gray-500 ">{payment.date}</td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-green-50 text-green-700 border border-green-200">
                        {payment.status}
                      </span>
                    </td>
                    <td className="p-4 text-right font-bold text-gray-900 ">
                      ₹{payment.amount.toLocaleString()}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" className="p-8 text-center text-sm text-gray-400">No payment records yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
