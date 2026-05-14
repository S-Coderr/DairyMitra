import { useState, useEffect, useCallback } from 'react'
import { dairyOwnerAPI } from '../../api/services'
import { toast } from 'react-toastify'
import { getErrorMessage, formatDate } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { Plus, Copy, Check, Search } from 'lucide-react'

const CATTLE = ['COW', 'BUFFALO']
const INIT = { name: '', email: '', phone: '', password: '', cattleTypes: [] }

export default function DairyFarmers() {
  const [farmers, setFarmers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [successModal, setSuccessModal] = useState(false)
  const [newFarmer, setNewFarmer] = useState(null)
  const [form, setForm] = useState(INIT)
  const [submitting, setSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const load = () => {
    setLoading(true)
    dairyOwnerAPI.getFarmers().then(r => setFarmers(r.data.data || [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const toggleCattle = (type) => setForm(f => ({
    ...f, cattleTypes: f.cattleTypes.includes(type)
      ? f.cattleTypes.filter(t => t !== type)
      : [...f.cattleTypes, type]
  }))

  const submit = async () => {
    if (!form.name || !form.password) { toast.error('Name and password required'); return }
    if (!form.email && !form.phone) { toast.error('Either email or phone required'); return }
    if (form.cattleTypes.length === 0) { toast.error('Select at least one cattle type'); return }
    setSubmitting(true)
    try {
      const r = await dairyOwnerAPI.createFarmer(form)
      setNewFarmer(r.data.data)
      setModalOpen(false)
      setSuccessModal(true)
      setForm(INIT)
      load()
    } catch (err) { toast.error(getErrorMessage(err)) }
    finally { setSubmitting(false) }
  }

  const copy = () => {
    if (newFarmer?.supplierCode) {
      navigator.clipboard.writeText(String(newFarmer.supplierCode))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const filtered = farmers.filter(f =>
    !search || f.name?.toLowerCase().includes(search.toLowerCase()) ||
    String(f.supplierCode).includes(search) || f.phone?.includes(search)
  )

  const columns = [
    { key: 'supplierCode', label: 'Supplier ID', render: v => <span className="font-mono font-bold text-green-700">#{v}</span> },
    { key: 'name', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    { key: 'cattleTypes', label: 'Cattle', render: v => (v || []).map(t => <span key={t} className={`badge mr-1 ${t === 'COW' ? 'badge-green' : 'badge-blue'}`}>{t}</span>) },
    { key: 'createdAt', label: 'Joined', render: v => formatDate(v) },
    { key: 'isActive', label: 'Status', render: v => <span className={v ? 'badge-green' : 'badge-gray'}>{v ? 'Active' : 'Inactive'}</span> },
  ]

  return (
    <div className="animate-fade-in">
      <PageHeader title="Farmers" subtitle="Manage your dairy suppliers"
        action={<button onClick={() => { setForm(INIT); setModalOpen(true) }} className="btn-primary flex items-center gap-2"><Plus size={16} />Add Farmer</button>} />

      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" className="input-field pl-9" placeholder="Search by name, ID, phone..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <DataTable columns={columns} data={filtered} loading={loading} emptyText="No farmers found" />
      </div>

      {/* Add Farmer Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add New Farmer">
        <div className="space-y-3">
          <div>
            <label className="label">Full Name <span className="text-red-500">*</span></label>
            <input type="text" className="input-field" placeholder="Farmer's full name"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input type="tel" className="input-field" placeholder="10-digit mobile number"
              value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input-field" placeholder="farmer@example.com"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <p className="text-xs text-slate-400">* At least one of email or phone is required</p>
          <div>
            <label className="label">Password <span className="text-red-500">*</span></label>
            <div className="relative">
              <input type={showPwd ? 'text' : 'password'} className="input-field pr-10" placeholder="Set login password"
                value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
              <button type="button" onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{showPwd ? 'Hide' : 'Show'}</button>
            </div>
          </div>
          <div>
            <label className="label">Cattle Types <span className="text-red-500">*</span></label>
            <div className="flex gap-2">
              {CATTLE.map(type => (
                <button key={type} type="button" onClick={() => toggleCattle(type)}
                  className={`flex-1 py-2 rounded-xl border-2 text-sm font-semibold transition-all
                    ${form.cattleTypes.includes(type)
                      ? 'border-green-600 bg-green-50 text-green-800'
                      : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                  {type === 'COW' ? '🐄 Cow' : '🐃 Buffalo'}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={submit} disabled={submitting} className="btn-primary flex-1">{submitting ? 'Adding...' : 'Add Farmer'}</button>
          </div>
        </div>
      </Modal>

      {/* Success Modal */}
      <Modal isOpen={successModal} onClose={() => setSuccessModal(false)} title="Farmer Added!" size="sm">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <Check size={28} className="text-green-700" />
          </div>
          <div>
            <p className="text-slate-600 text-sm mb-3">{newFarmer?.name} has been registered.</p>
            <p className="text-xs text-slate-400 mb-2">Supplier ID (share with farmer)</p>
            <div className="flex items-center gap-2 bg-green-50 border-2 border-green-200 rounded-xl p-3">
              <span className="text-3xl font-bold text-green-800 flex-1" style={{fontFamily:'Sora,sans-serif'}}>#{newFarmer?.supplierCode}</span>
              <button onClick={copy} className={`p-2 rounded-lg transition-all ${copied ? 'bg-green-600 text-white' : 'bg-white text-green-700 border border-green-300 hover:bg-green-50'}`}>
                {copied ? <Check size={18} /> : <Copy size={18} />}
              </button>
            </div>
          </div>
          <button onClick={() => setSuccessModal(false)} className="btn-primary w-full">Done</button>
        </div>
      </Modal>
    </div>
  )
}
