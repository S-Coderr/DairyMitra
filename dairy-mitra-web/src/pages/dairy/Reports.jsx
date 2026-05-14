import { useState, useEffect } from 'react'
import { dairyOwnerAPI } from '../../api/services'
import { formatCurrency, formatDate, todayISO, currentMonthISO } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Download } from 'lucide-react'

export default function DairyReports() {
  const [tab, setTab] = useState('daily')
  const [date, setDate] = useState(todayISO())
  const [month, setMonth] = useState(currentMonthISO())
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  const load = () => {
    setLoading(true)
    const req = tab === 'daily' ? dairyOwnerAPI.getDailyReport(date) : dairyOwnerAPI.getMonthlyReport(month)
    req.then(r => setData(r.data.data)).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [tab, date, month])

  const exportCSV = () => {
    const rows = data?.entries || data?.farmers || []
    if (rows.length === 0) return
    const headers = Object.keys(rows[0]).join(',')
    const csv = [headers, ...rows.map(r => Object.values(r).join(','))].join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv,' + encodeURIComponent(csv)
    a.download = `report-${tab}-${tab === 'daily' ? date : month}.csv`
    a.click()
  }

  return (
    <div className="animate-fade-in">
      <PageHeader title="Reports" subtitle="Daily and monthly summaries"
        action={<button onClick={exportCSV} className="btn-secondary flex items-center gap-2"><Download size={16} />Export CSV</button>} />

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {['daily', 'monthly'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-xl font-semibold text-sm capitalize transition-all ${tab === t ? 'bg-green-700 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Date Picker */}
      <div className="flex items-center gap-3 mb-5">
        {tab === 'daily' ? (
          <input type="date" className="input-field w-auto" value={date} max={todayISO()} onChange={e => setDate(e.target.value)} />
        ) : (
          <input type="month" className="input-field w-auto" value={month} onChange={e => setMonth(e.target.value)} />
        )}
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-16" />)}</div>
      ) : !data ? (
        <div className="card p-12 text-center text-slate-400">No data for selected period</div>
      ) : (
        <div className="space-y-5">
          {/* Summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Litres', value: `${data.totalLitres?.toFixed(1) || 0} L` },
              { label: 'Total Amount', value: formatCurrency(data.totalAmount) },
              { label: 'Cow Milk', value: `${data.cowLitres?.toFixed(1) || 0} L` },
              { label: 'Buffalo Milk', value: `${data.buffaloLitres?.toFixed(1) || 0} L` },
            ].map(({ label, value }) => (
              <div key={label} className="card p-4">
                <p className="text-xs text-slate-400 mb-1">{label}</p>
                <p className="text-xl font-bold text-slate-800" style={{fontFamily:'Sora,sans-serif'}}>{value}</p>
              </div>
            ))}
          </div>

          {/* Chart */}
          {data.chartData?.length > 0 && (
            <div className="card p-5">
              <h2 className="section-title mb-4">Cow vs Buffalo Breakdown</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="cow" name="Cow (L)" fill="#86efac" radius={[4,4,0,0]} />
                  <Bar dataKey="buffalo" name="Buffalo (L)" fill="#60a5fa" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Table */}
          <div className="card p-5">
            <h2 className="section-title mb-4">{tab === 'daily' ? 'Entry Details' : 'Per-Farmer Summary'}</h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    {tab === 'daily'
                      ? ['#', 'Farmer', 'Cattle', 'Session', 'Qty (L)', 'Fat%', 'SNF%', 'Amount'].map(h => <th key={h} className="table-header">{h}</th>)
                      : ['#', 'Farmer', 'Qty (L)', 'Amount'].map(h => <th key={h} className="table-header">{h}</th>)
                    }
                  </tr>
                </thead>
                <tbody>
                  {(data.entries || data.farmers || []).map((row, i) => (
                    <tr key={i} className="bg-white hover:bg-slate-50">
                      {tab === 'daily' ? (
                        <>
                          <td className="table-cell font-mono text-green-700">#{row.supplierCode}</td>
                          <td className="table-cell font-medium">{row.farmerName}</td>
                          <td className="table-cell"><span className={`badge text-xs ${row.cattleType === 'COW' ? 'badge-green' : 'badge-blue'}`}>{row.cattleType}</span></td>
                          <td className="table-cell">{row.session}</td>
                          <td className="table-cell">{row.quantityLitres}</td>
                          <td className="table-cell">{row.fatPercentage}%</td>
                          <td className="table-cell">{row.snfPercentage}%</td>
                          <td className="table-cell font-bold text-green-700">{formatCurrency(row.totalAmount)}</td>
                        </>
                      ) : (
                        <>
                          <td className="table-cell font-mono text-green-700">#{row.supplierCode}</td>
                          <td className="table-cell font-medium">{row.name}</td>
                          <td className="table-cell">{row.totalQuantity?.toFixed(1)} L</td>
                          <td className="table-cell font-bold text-green-700">{formatCurrency(row.totalAmount)}</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
