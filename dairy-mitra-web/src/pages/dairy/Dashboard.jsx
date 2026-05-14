import { useState, useEffect } from 'react'
import { dairyOwnerAPI } from '../../api/services'
import StatCard from '../../components/ui/StatCard'
import PageHeader from '../../components/ui/PageHeader'
import { formatCurrency, formatDate, todayISO } from '../../utils/helpers'
import { Milk, Users, DollarSign, Droplets } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function DairyDashboard() {
  const [date, setDate] = useState(todayISO())
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    dairyOwnerAPI.getDailyReport(date)
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [date])

  return (
    <div className="animate-fade-in">
      <PageHeader title="Dairy Dashboard"
        action={
          <div className="flex items-center gap-2">
            <label className="label mb-0 text-slate-500">Date:</label>
            <input type="date" className="input-field w-auto" value={date} onChange={e => setDate(e.target.value)} max={todayISO()} />
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Litres" value={data?.totalLitres?.toFixed(1) ?? '—'} unit="L" icon={Milk} iconColor="bg-blue-100 text-blue-700" loading={loading} />
        <StatCard label="Total Amount" value={data ? formatCurrency(data.totalAmount) : '—'} icon={DollarSign} iconColor="bg-green-100 text-green-700" />
        <StatCard label="Farmers Today" value={data?.farmersCount ?? '—'} icon={Users} iconColor="bg-orange-100 text-orange-700" />
        <StatCard label="Total Farmers" value={data?.totalFarmers ?? '—'} icon={Users} iconColor="bg-slate-100 text-slate-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 30-day chart */}
        <div className="card p-5 lg:col-span-2">
          <h2 className="section-title mb-4">30-Day Milk Trend</h2>
          {data?.trend?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={v => v?.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v} L`, 'Quantity']} labelFormatter={l => formatDate(l)} />
                <Line type="monotone" dataKey="quantity" stroke="#16a34a" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-slate-400 text-sm">No trend data available</div>
          )}
        </div>

        {/* Top 5 farmers */}
        <div className="card p-5">
          <h2 className="section-title mb-4">Top Farmers Today</h2>
          {data?.topFarmers?.length > 0 ? (
            <div className="space-y-2">
              {data.topFarmers.map((f, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{f.farmerName}</p>
                    <p className="text-xs text-slate-400">#{f.supplierCode}</p>
                  </div>
                  <span className="text-sm font-bold text-green-700">{f.quantity}L</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm text-center py-8">No entries for this date</p>
          )}
        </div>
      </div>
    </div>
  )
}
