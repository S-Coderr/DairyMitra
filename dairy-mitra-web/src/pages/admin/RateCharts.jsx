import { useState, useEffect } from 'react'
import { adminAPI, publicAPI } from '../../api/services'
import { toast } from 'react-toastify'
import { getErrorMessage, formatDate } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import Modal from '../../components/ui/Modal'
import { Plus, TrendingUp } from 'lucide-react'

const CATTLE = ['COW', 'BUFFALO']
const INIT_FORM = { companyId: '', cattleType: 'COW', fatRate: '', snfRate: '', minSnfThreshold: '8.0', maxWaterAllowed: '0.5', effectiveFrom: '' }

export default function AdminRateCharts() {
  const [tab, setTab] = useState('COW')
  const [rates, setRates] = useState([])
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(INIT_FORM)
  const [submitting, setSubmitting] = useState(false)

  const load = () => {
    adminAPI.getRateCharts().then(r => setRates(r.data.data || [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    publicAPI.getCompanies().then(r => setCompanies(r.data.data || [])).catch(() => {})
  }, [])

  const openModal = (cattleType) => {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1)
    setForm({ ...INIT_FORM, cattleType, effectiveFrom: tomorrow.toISOString().split('T')[0] })
    setModalOpen(true)
  }

  const submit = async () => {
    if (!form.companyId || !form.fatRate || !form.snfRate || !form.effectiveFrom) {
      toast.error('Fill all required fields'); return
    }
    setSubmitting(true)
    try {
      await adminAPI.createRateChart({
        companyId: parseInt(form.companyId),
        cattleType: form.cattleType,
        fatRate: parseFloat(form.fatRate),
        snfRate: parseFloat(form.snfRate),
        minSnfThreshold: parseFloat(form.minSnfThreshold),
        maxWaterAllowed: parseFloat(form.maxWaterAllowed),
        effectiveFrom: form.effectiveFrom,
      })
      toast.success('Rate chart created! Previous rate deactivated.')
      setModalOpen(false)
      load()
    } catch (err) { toast.error(getErrorMessage(err)) }
    finally { setSubmitting(false) }
  }

  const filteredRates = rates.filter(r => r.cattleType === tab)
  const activeRates = filteredRates.filter(r => !r.effectiveTo)
  const historyRates = filteredRates.filter(r => r.effectiveTo)

  return (
    <div className="animate-fade-in">
      <PageHeader title="Rate Charts" subtitle="Manage fat & SNF rates per company"
        action={<button onClick={() => openModal(tab)} className="btn-primary flex items-center gap-2"><Plus size={16} />Update Rate</button>} />

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {CATTLE.map(type => (
          <button key={type} onClick={() => setTab(type)}
            className={`px-5 py-2 rounded-xl font-semibold text-sm transition-all ${tab === type ? 'bg-green-700 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:border-green-300'}`}>
            {type === 'COW' ? '🐄 Cow' : '🐃 Buffalo'}
          </button>
        ))}
      </div>

      {/* Active Rates */}
      {activeRates.length > 0 && (
        <div className="mb-5">
          <h2 className="section-title mb-3">Current Active Rates</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeRates.map(r => (
              <div key={r.id} className="card p-4 border-l-4 border-green-500">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-bold text-slate-800">{r.companyName}</p>
                    <span className="badge-green">Active</span>
                  </div>
                  <TrendingUp size={18} className="text-green-600" />
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <div className="bg-green-50 p-2 rounded-lg">
                    <p className="text-xs text-green-600">Fat Rate</p>
                    <p className="font-bold text-green-800">₹{r.fatRate}/kg</p>
                  </div>
                  <div className="bg-blue-50 p-2 rounded-lg">
                    <p className="text-xs text-blue-600">SNF Rate</p>
                    <p className="font-bold text-blue-800">₹{r.snfRate}/kg</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-2">Effective from {formatDate(r.effectiveFrom)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      {historyRates.length > 0 && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Rate History</h2>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>{['Company', 'Fat Rate', 'SNF Rate', 'Effective From', 'Effective To', 'Created By'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
              </thead>
              <tbody>
                {historyRates.map(r => (
                  <tr key={r.id} className="bg-white">
                    <td className="table-cell">{r.companyName}</td>
                    <td className="table-cell">₹{r.fatRate}/kg</td>
                    <td className="table-cell">₹{r.snfRate}/kg</td>
                    <td className="table-cell">{formatDate(r.effectiveFrom)}</td>
                    <td className="table-cell">{formatDate(r.effectiveTo)}</td>
                    <td className="table-cell">{r.createdByName || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && rates.length === 0 && (
        <div className="card p-12 text-center text-slate-400">No rate charts yet. Add the first one!</div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`Update ${form.cattleType} Rate`}>
        <div className="space-y-3">
          <div>
            <label className="label">Company <span className="text-red-500">*</span></label>
            <select className="input-field" value={form.companyId} onChange={e => setForm(f => ({ ...f, companyId: e.target.value }))}>
              <option value="">-- Select Company --</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { key: 'fatRate', label: 'Fat Rate (₹/kg)', req: true },
              { key: 'snfRate', label: 'SNF Rate (₹/kg)', req: true },
              { key: 'minSnfThreshold', label: 'Min SNF %' },
              { key: 'maxWaterAllowed', label: 'Max Water (L)' },
            ].map(({ key, label, req }) => (
              <div key={key}>
                <label className="label">{label}{req && <span className="text-red-500 ml-1">*</span>}</label>
                <input type="number" step="0.01" className="input-field"
                  value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <div>
            <label className="label">Effective From <span className="text-red-500">*</span></label>
            <input type="date" className="input-field" value={form.effectiveFrom}
              onChange={e => setForm(f => ({ ...f, effectiveFrom: e.target.value }))} />
          </div>
          <p className="text-xs text-amber-600 bg-amber-50 p-3 rounded-xl">
            ⚠️ Setting a new rate will automatically deactivate the current active rate for this company and cattle type.
          </p>
          <div className="flex gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={submit} disabled={submitting} className="btn-primary flex-1">{submitting ? 'Saving...' : 'Set Rate'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
