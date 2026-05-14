import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import toast from 'react-hot-toast';
import { FileText, Download, Calendar, Search, Filter } from 'lucide-react';

export default function MilkReports() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    date: '',
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1
  });

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.date) params.date = filters.date;
      else {
        params.year = filters.year;
        params.month = filters.month;
      }
      
      const response = await adminApi.getMilkReports(params);
      setCollections(response.data?.data || []);
    } catch (error) {
      toast.error('Failed to fetch milk collections');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, [filters]);

  const handleExport = async () => {
    try {
      const params = {};
      if (filters.date) params.date = filters.date;
      else {
        params.year = filters.year;
        params.month = filters.month;
      }
      
      const response = await adminApi.exportMilkCollections(params);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `milk_reports_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded!');
    } catch (error) {
      toast.error('Failed to export report');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Milk Reports</h1>
          <p className="text-slate-500 mt-1">View and export company-wide milk collections.</p>
        </div>
        
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl shadow-lg shadow-brand-500/30 transition-all"
        >
          <Download size={18} /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white p-6 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Filter size={20} className="text-slate-400" />
            <h3 className="font-bold text-slate-700">Filters:</h3>
          </div>
          
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
              <Calendar size={18} className="absolute left-3 top-3 text-slate-400" />
            </div>
            
            {!filters.date && (
              <>
                <select
                  value={filters.month}
                  onChange={(e) => setFilters({ ...filters, month: parseInt(e.target.value) })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>
                  ))}
                </select>
                
                <select
                  value={filters.year}
                  onChange={(e) => setFilters({ ...filters, year: parseInt(e.target.value) })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                >
                  {[0, 1, 2].map(offset => {
                    const year = new Date().getFullYear() - offset;
                    return <option key={year} value={year}>{year}</option>;
                  })}
                </select>
              </>
            )}
          </div>
          
          <button 
            onClick={() => setFilters({ date: '', year: new Date().getFullYear(), month: new Date().getMonth() + 1 })}
            className="px-4 py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white p-6 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="text-left py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Owner / Farmer</th>
                <th className="text-center py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Cattle</th>
                <th className="text-right py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Quantity</th>
                <th className="text-right py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Quality (F/S)</th>
                <th className="text-right py-4 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-8 text-slate-500">Loading records...</td></tr>
              ) : collections.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-8 text-slate-500">No milk collections found for selected period.</td></tr>
              ) : (
                collections.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-medium text-slate-800">
                      {new Date(c.collectionDate).toLocaleDateString()}
                      <span className="block text-xs text-slate-500 capitalize">{c.session}</span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-800">{c.owner?.name}</div>
                      <div className="text-xs text-slate-500">Farmer: {c.farmer?.name}</div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        c.cattleType === 'cow' ? 'bg-orange-100 text-orange-700' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {c.cattleType}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-slate-700">{c.quantityLiters} L</td>
                    <td className="py-4 px-4 text-right">
                      <span className="text-brand-600 font-bold">{c.fat}%</span> / <span className="text-teal-600 font-bold">{c.snf}%</span>
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-emerald-600">₹{c.amount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
