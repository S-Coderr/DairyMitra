import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { ownerApi } from '../../api/ownerApi';
import { Filter, Download, FileSpreadsheet, Calendar, TrendingUp, IndianRupee, Droplet, Search } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Papa from 'papaparse';
import toast from 'react-hot-toast';

// Chart helper
const groupByDate = (collections) => {
  const grouped = {};
  collections.forEach(c => {
    const dateStr = c.collectionDate;
    if (!grouped[dateStr]) {
      grouped[dateStr] = { date: dateStr, cowMilk: 0, buffaloMilk: 0, payout: 0 };
    }
    if (c.cattleType === 'COW') {
      grouped[dateStr].cowMilk += c.quantityLiters || 0;
    } else {
      grouped[dateStr].buffaloMilk += c.quantityLiters || 0;
    }
    grouped[dateStr].payout += c.amount || 0;
  });
  return Object.values(grouped).sort((a, b) => new Date(a.date) - new Date(b.date));
};

export default function Reports() {
  const [dateFilter, setDateFilter] = useState('month'); // today, week, month, year
  const [searchTerm, setSearchTerm] = useState('');
  const [exporting, setExporting] = useState(false);

  // API Call
  const { data: reportData, isLoading } = useQuery(['reports', dateFilter], async () => {
    try {
      const d = new Date();
      let params = {};
      if (dateFilter === 'today') {
        params = { date: d.toISOString().split('T')[0] };
      } else if (dateFilter === 'month') {
        params = { year: d.getFullYear(), month: d.getMonth() + 1 };
      } else if (dateFilter === 'year') {
        params = { year: d.getFullYear() };
      }
      
      const res = await ownerApi.getReports(params);
      const collections = res.data?.data || [];
      
      const chartData = groupByDate(collections);
      const totalMilk = collections.reduce((sum, c) => sum + (c.quantityLiters || 0), 0);
      const totalAmount = collections.reduce((sum, c) => sum + (c.amount || 0), 0);
      const avgFat = collections.length ? collections.reduce((sum, c) => sum + (c.fat || 0), 0) / collections.length : 0;
      const avgSnf = collections.length ? collections.reduce((sum, c) => sum + (c.snf || 0), 0) / collections.length : 0;

      return {
        records: collections.map(c => ({
          id: c.id,
          date: c.collectionDate,
          farmer: c.farmer ? c.farmer.name : 'Unknown',
          code: c.farmer ? c.farmer.farmerCode : '-',
          shift: c.session || 'Morning',
          type: c.cattleType,
          quantity: c.quantityLiters || 0,
          fat: c.fat || 0,
          snf: c.snf || 0,
          amount: c.amount || 0
        })),
        chartData,
        summary: {
          totalMilk: totalMilk.toFixed(1),
          totalAmount: totalAmount.toFixed(2),
          avgFat: avgFat.toFixed(1),
          avgSnf: avgSnf.toFixed(1)
        }
      };
    } catch (err) {
      console.error(err);
      toast.error('Failed to load reports');
      return null;
    }
  });

  const handleExportCSV = () => {
    setExporting(true);
    try {
      if (!reportData?.records || reportData.records.length === 0) {
        toast.error('No data available to export');
        setExporting(false);
        return;
      }
      
      const csv = Papa.unparse(reportData?.records || []);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `milk_collection_report_${dateFilter}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Report exported successfully!');
    } catch (err) {
      toast.error('Failed to export report');
    }
    setExporting(false);
  };

  const records = reportData?.records || [];
  const chartData = reportData?.chartData || [];
  const summary = reportData?.summary || { totalMilk: 0, totalAmount: 0, avgFat: 0, avgSnf: 0 };

  const filteredRecords = records.filter(record => 
    record.farmer.toLowerCase().includes(searchTerm.toLowerCase()) || 
    record.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 ">Analytics & Reports</h2>
          <p className="text-gray-500  mt-1">Generate insights and export collection data</p>
        </div>
        
        <button 
          onClick={handleExportCSV}
          disabled={exporting || isLoading}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm shadow-indigo-600/20"
        >
          {exporting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <FileSpreadsheet size={18} />}
          Export CSV
        </button>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white  rounded-2xl shadow-sm border border-gray-100  p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="flex items-center gap-2 bg-gray-100  p-1 rounded-xl w-full sm:w-auto">
          {['today', 'week', 'month', 'year'].map(filter => (
            <button 
              key={filter}
              onClick={() => setDateFilter(filter)}
              className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-bold rounded-lg transition-colors capitalize ${
                dateFilter === filter 
                ? 'bg-white  text-indigo-600  shadow-sm' 
                : 'text-gray-500 hover:text-gray-700 :text-gray-300'
              }`}
            >
              {filter === 'today' ? 'Today' : `This ${filter}`}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-2 text-sm text-gray-500 ">
          <Calendar size={16} />
          <span>Showing data for: <strong>{dateFilter.toUpperCase()}</strong></span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
          {[1,2,3,4].map(i => <div key={i} className="bg-gray-200  h-32 rounded-2xl border border-gray-100 "></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white  rounded-2xl p-6 shadow-sm border border-gray-100  flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50  flex items-center justify-center text-blue-600 ">
              <Droplet size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 ">Total Milk</p>
              <h3 className="text-2xl font-bold text-gray-900 ">{summary.totalMilk} L</h3>
            </div>
          </div>
          <div className="bg-white  rounded-2xl p-6 shadow-sm border border-gray-100  flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-50  flex items-center justify-center text-green-600 ">
              <IndianRupee size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 ">Total Payout</p>
              <h3 className="text-2xl font-bold text-gray-900 ">₹{summary.totalAmount.toLocaleString()}</h3>
            </div>
          </div>
          <div className="bg-white  rounded-2xl p-6 shadow-sm border border-gray-100  flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50  flex items-center justify-center text-purple-600 ">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 ">Avg FAT %</p>
              <h3 className="text-2xl font-bold text-gray-900 ">{summary.avgFat}%</h3>
            </div>
          </div>
          <div className="bg-white  rounded-2xl p-6 shadow-sm border border-gray-100  flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50  flex items-center justify-center text-indigo-600 ">
              <Filter size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 ">Avg SNF %</p>
              <h3 className="text-2xl font-bold text-gray-900 ">{summary.avgSnf}%</h3>
            </div>
          </div>
        </div>
      )}

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white  rounded-2xl p-6 shadow-sm border border-gray-100 ">
          <h3 className="text-lg font-bold text-gray-900  mb-6">Milk Collection Volume</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="cowMilk" name="Cow Milk (L)" stackId="a" fill="#4f46e5" radius={[0, 0, 4, 4]} />
                <Bar dataKey="buffaloMilk" name="Buffalo Milk (L)" stackId="a" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white  rounded-2xl p-6 shadow-sm border border-gray-100 ">
          <h3 className="text-lg font-bold text-gray-900  mb-6">Payout Trends</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`₹${value}`, 'Daily Payout']}
                />
                <Line type="monotone" dataKey="payout" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white  rounded-2xl shadow-sm border border-gray-100  overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-100  bg-gray-50/50  flex flex-col sm:flex-row gap-4 justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900 ">Detailed Ledger</h3>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by farmer name or code..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white  border border-gray-200  rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-900 "
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50  text-gray-500  text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Farmer Name</th>
                <th className="p-4 font-semibold">Shift & Type</th>
                <th className="p-4 font-semibold text-right">Quantity (L)</th>
                <th className="p-4 font-semibold text-right">FAT / SNF</th>
                <th className="p-4 font-semibold text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 ">
              {isLoading ? (
                [1,2,3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-4"><div className="h-4 bg-gray-200  rounded w-24"></div></td>
                    <td className="p-4"><div className="h-4 bg-gray-200  rounded w-32"></div></td>
                    <td className="p-4"><div className="h-4 bg-gray-200  rounded w-24"></div></td>
                    <td className="p-4"><div className="h-4 bg-gray-200  rounded w-16 ml-auto"></div></td>
                    <td className="p-4"><div className="h-4 bg-gray-200  rounded w-16 ml-auto"></div></td>
                    <td className="p-4"><div className="h-4 bg-gray-200  rounded w-20 ml-auto"></div></td>
                  </tr>
                ))
              ) : filteredRecords.length > 0 ? (
                filteredRecords.map(record => (
                  <tr key={record.id} className="hover:bg-gray-50 :bg-gray-700/30 transition-colors">
                    <td className="p-4 text-sm font-medium text-gray-600 ">{record.date}</td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-900 ">{record.farmer}</span>
                        <span className="text-xs text-gray-500">{record.code}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm">
                      <span className="text-gray-700  mr-2">{record.shift}</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        record.type === 'COW' 
                        ? 'bg-blue-50 text-blue-700 border border-blue-200   ' 
                        : 'bg-slate-100 text-slate-700 border border-slate-200   '
                      }`}>
                        {record.type}
                      </span>
                    </td>
                    <td className="p-4 text-right text-sm font-bold text-gray-900 ">
                      {record.quantity.toFixed(1)}
                    </td>
                    <td className="p-4 text-right text-sm text-gray-600 ">
                      {record.fat} / {record.snf}
                    </td>
                    <td className="p-4 text-right font-bold text-green-600 ">
                      ₹{record.amount.toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500 ">
                    No records found for the selected filters.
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
