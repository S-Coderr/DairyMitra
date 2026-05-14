import { useState, useEffect } from 'react'
import { dairyOwnerAPI } from '../../api/services'
import { toast } from 'react-toastify'
import { getErrorMessage, formatCurrency, formatDate, todayISO } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { Plus, CreditCard } from 'lucide-react'

export default function DairyPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [markingId, setMarkingId] = useState(null)
  const [form, setForm] = useState({ periodStart: '', periodEnd: todayISO() })

  const load = () => {
    setLoading(true)
    dairyOwnerAPI.getPayments()
      .then(r => setPayments(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const generate = async () => {
    if (!form.periodStart || !form.periodEnd) { toast.error('Select period start and end'); return }
    setSubmitting(true)
    try {
      await dairyOwnerAPI.generatePayments(form)
      toast.success('Payments generated!')
      setModalOpen(false)
      load()
    } catch (err) { toast.error(getErrorMessage(err)) }
    finally { setSubmitting(false) }
  }

  const markPaid = async (id) => {
    setMarkingId(id)
    try {
      await dairyOwnerAPI.markPaid(id)
      toast.success('Marked as paid!')
      load()
    } catch (err) { toast.error(getErrorMessage(err)) }
    finally { setMarkingId(null) }
  }

  const columns = [
    { key: 'supplierCode', label: 'Supplier ID', render: v => <span className="font-mono font-bold text-green-700">#{v}</span> },
    { key: 'farmerName', label: 'Farmer' },
    { key: 'periodStart', label: 'Period', render: (v, row) => `${formatDate(v)} – ${formatDate(row.periodEnd)}` },
    { key: 'totalQuantity', label: 'Qty (L)', render: v => `${v?.toFixed(1)} L` },
    { key: 'totalAmount', label: 'Amount', render: v => <span className="font-bold text-green-700">{formatCurrency(v)}</span> },
    { key: 'paymentStatus', label: 'Status', render: v => <span className={v === 'PAID' ? 'badge-green' : 'badge-yellow'}>{v}</span> },
    { key: 'paidOn', label: 'Paid On', render: v => v ? formatDate(v) : '-' },
    {
      key: '_action', label: '', render: (_, row) =>
        row.paymentStatus === 'PENDING' ? (
          <button onClick={e => { e.stopPropagation(); markPaid(row.id) }}
            disabled={markingId === row.id}
            className="btn-primary py-1 px-3 text-xs">
            {markingId === row.id ? '...' : 'Mark Paid'}
          </button>
        ) : <span className="text-xs text-slate-400">Paid</span>
    }
  ]

  const totalPending = payments.filter(p => p.paymentStatus === 'PENDING').reduce((s, p) => s + p.totalAmount, 0)

  return (
    <div className="animate-fade-in">
      <PageHeader title="Payments" subtitle="Manage farmer payment ledger"
        action={
          <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} />Generate Payments
          </button>
        }
      />

      {/* Summary */}
      {totalPending > 0 && (
        <div className="card p-4 mb-5 border-l-4 border-amber-400 bg-amber-50 flex items-center gap-4">
          <CreditCard size={22} className="text-amber-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Pending Payments</p>
            <p className="text-xl font-bold text-amber-900">{formatCurrency(totalPending)}</p>
          </div>
        </div>
      )}

      <div className="card p-5">
        <DataTable columns={columns} data={payments} loading={loading} emptyText="No payment records yet" />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Generate Payments" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-slate-500">Generate payment entries for all farmers for the selected period.</p>
          <div>
            <label className="label">Period Start <span className="text-red-500">*</span></label>
            <input type="date" className="input-field" value={form.periodStart}
              onChange={e => setForm(f => ({ ...f, periodStart: e.target.value }))} />
          </div>
          <div>
            <label className="label">Period End <span className="text-red-500">*</span></label>
            <input type="date" className="input-field" value={form.periodEnd}
              onChange={e => setForm(f => ({ ...f, periodEnd: e.target.value }))} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={generate} disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
