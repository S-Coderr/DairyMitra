import { useState, useEffect } from 'react'
import { adminAPI } from '../../api/services'
import StatCard from '../../components/ui/StatCard'
import PageHeader from '../../components/ui/PageHeader'
import { Building2, Building, Users, Milk } from 'lucide-react'
import { formatDate, formatCurrency } from '../../utils/helpers'

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminAPI.getDashboard()
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const stats = data || {}

  return (
    <div className="animate-fade-in">
      <PageHeader title="Admin Dashboard" subtitle="Platform-wide overview" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Companies" value={stats.totalCompanies ?? '—'} icon={Building2} iconColor="bg-purple-100 text-purple-700" />
        <StatCard label="Dairies" value={stats.totalDairies ?? '—'} icon={Building} iconColor="bg-blue-100 text-blue-700" />
        <StatCard label="Farmers" value={stats.totalFarmers ?? '—'} icon={Users} iconColor="bg-green-100 text-green-700" />
        <StatCard label="Milk Today" value={stats.totalMilkToday ?? '—'} unit="L" icon={Milk} iconColor="bg-yellow-100 text-yellow-700" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Dairies */}
        <div className="card p-5">
          <h2 className="section-title mb-4">Recently Created Dairies</h2>
          {loading ? (
            <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-10" />)}</div>
          ) : stats.recentDairies?.length > 0 ? (
            <div className="space-y-2">
              {stats.recentDairies.map((d) => (
                <div key={d.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{d.dairyName}</p>
                    <p className="text-xs text-slate-400">{d.companyName} • {d.district}</p>
                  </div>
                  <span className="text-xs text-slate-400">{formatDate(d.createdAt)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm text-center py-6">No dairies yet</p>
          )}
        </div>

        {/* Active Rate Charts */}
        <div className="card p-5">
          <h2 className="section-title mb-4">Active Rate Charts</h2>
          {loading ? (
            <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-10" />)}</div>
          ) : stats.activeRateCharts?.length > 0 ? (
            <div className="space-y-2">
              {stats.activeRateCharts.map((r) => (
                <div key={r.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{r.companyName}</p>
                    <p className="text-xs text-slate-400">{r.cattleType}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-green-700">Fat: ₹{r.fatRate}/kg</p>
                    <p className="text-xs text-slate-500">SNF: ₹{r.snfRate}/kg</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm text-center py-6">No active rate charts</p>
          )}
        </div>
      </div>
    </div>
  )
}
