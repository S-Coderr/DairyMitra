import { useState, useEffect } from 'react'
import { farmerApi } from '../../api/farmerApi'
import { formatCurrency, formatDate } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'

export default function FarmerPayments() {
  const [payments, setPayments] = useState([])
  const [summary, setSummary] = useState({ totalPaid: 0, totalPending: 0, totalEarned: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      farmerApi.getPayments(),
      farmerApi.getPaymentSummary()
    ]).then(([payRes, sumRes]) => {
      setPayments(payRes.data.data || [])
      setSummary(sumRes.data.data || { totalPaid: 0, totalPending: 0, totalEarned: 0 })
    }).catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const totalPaid = summary.totalPaid
  const totalPending = summary.totalPending

  const columns = [
    { key: 'paymentDate', label: 'Date', render: (v) => formatDate(v) },
    { key: 'amount', label: 'Amount', render: v => <span className="font-bold text-slate-800">{formatCurrency(v)}</span> },
    { key: 'status', label: 'Status', render: v => <span className={v === 'Paid' ? 'badge-green' : 'badge-yellow'}>{v}</span> },
    { key: 'paymentMode', label: 'Mode', render: v => v || '-' },
  ]

  return (
    <div className="animate-fade-in">
      <PageHeader title="Payments" subtitle="Your payment history" />

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 mb-5">
        <div className="card p-4 border-l-4 border-green-500">
          <p className="text-xs text-slate-400 mb-1">Total Received</p>
          <p className="text-xl font-bold text-green-700" style={{fontFamily:'Sora,sans-serif'}}>{formatCurrency(totalPaid)}</p>
        </div>
        <div className="card p-4 border-l-4 border-amber-400">
          <p className="text-xs text-slate-400 mb-1">Pending</p>
          <p className="text-xl font-bold text-amber-700" style={{fontFamily:'Sora,sans-serif'}}>{formatCurrency(totalPending)}</p>
        </div>
      </div>

      <div className="card p-5">
        <DataTable columns={columns} data={payments} loading={loading} emptyText="No payment records yet" />
      </div>
    </div>
  )
}
