import { useState, useEffect } from 'react'
import { farmerApi } from '../../api/farmerApi'
import { formatCurrency, formatDate } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import { Download } from 'lucide-react'

const thirtyDaysAgo = () => {
  const d = new Date(); d.setDate(d.getDate() - 30)
  return d.toISOString().split('T')[0]
}

export default function FarmerHistory() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [from, setFrom] = useState(thirtyDaysAgo())
  const [to, setTo] = useState(new Date().toISOString().split('T')[0])

  const load = () => {
    setLoading(true)
    farmerApi.getMilkHistory({ date: to })
      .then(r => setEntries(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [from, to])

  const exportCSV = () => {
    if (entries.length === 0) return
    const headers = 'Date,Session,Cattle,Qty(L),Fat%,SNF%,Fat Kg,SNF Kg,Amount'
    const rows = entries.map(e =>
      [e.collectionDate, e.session, e.cattleType, e.quantityLiters, e.fat,
       e.snf, e.fatKg || 0, e.snfKg || 0, e.amount].join(',')
    )
    const a = document.createElement('a')
    a.href = 'data:text/csv,' + encodeURIComponent([headers, ...rows].join('\n'))
    a.download = `milk-history-${from}-to-${to}.csv`
    a.click()
  }

  const columns = [
    { key: 'collectionDate', label: 'Date', render: v => formatDate(v) },
    { key: 'session', label: 'Session', render: v => <span className={`badge text-xs ${v === 'MORNING' ? 'badge-yellow' : 'badge-blue'}`}>{v}</span> },
    { key: 'cattleType', label: 'Cattle', render: v => <span className={`badge text-xs ${v === 'COW' ? 'badge-green' : 'badge-blue'}`}>{v}</span> },
    { key: 'quantityLiters', label: 'Qty (L)' },
    { key: 'fat', label: 'Fat %', render: v => `${v}%` },
    { key: 'snf', label: 'SNF %', render: v => `${v}%` },
    { key: 'amount', label: 'Amount', render: (v, row) => <span className="font-bold text-green-700">{formatCurrency(row.totalPrice || v || 0)}</span> },
  ]

  const totalQty = entries.reduce((s, e) => s + (e.quantityLiters || 0), 0)
  const totalAmt = entries.reduce((s, e) => s + (e.amount || 0), 0)

  return (
    <div className="animate-fade-in">
      <PageHeader title="Milk History"
        action={<button onClick={exportCSV} className="btn-secondary flex items-center gap-2"><Download size={16} />Export</button>} />

      {/* Date range */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="label mb-0 text-slate-500">From</label>
          <input type="date" className="input-field w-auto" value={from} onChange={e => setFrom(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <label className="label mb-0 text-slate-500">To</label>
          <input type="date" className="input-field w-auto" value={to} onChange={e => setTo(e.target.value)} />
        </div>
      </div>

      {/* Summary */}
      {entries.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-5">
          <div className="card p-4">
            <p className="text-xs text-slate-400 mb-1">Total Quantity</p>
            <p className="text-xl font-bold text-slate-800" style={{fontFamily:'Sora,sans-serif'}}>{totalQty.toFixed(1)} L</p>
          </div>
          <div className="card p-4">
            <p className="text-xs text-slate-400 mb-1">Total Earnings</p>
            <p className="text-xl font-bold text-green-700" style={{fontFamily:'Sora,sans-serif'}}>{formatCurrency(totalAmt)}</p>
          </div>
        </div>
      )}

      <div className="card p-5">
        <DataTable columns={columns} data={entries} loading={loading} emptyText="No entries for this date range" />
      </div>
    </div>
  )
}
