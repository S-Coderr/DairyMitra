import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { publicAPI } from '../../api/services'
import { toast } from 'react-toastify'
import { getErrorMessage } from '../../utils/helpers'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'

const CATTLE = ['COW', 'BUFFALO']

export default function RegisterFarmer() {
  const { registerFarmer } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [companies, setCompanies] = useState([])
  const [dairies, setDairies] = useState([])
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    companyId: '', dairyId: '', name: '', email: '', phone: '', password: '',
    supplierCode: '', cattleTypes: []
  })

  useEffect(() => {
    publicAPI.getCompanies().then(r => setCompanies(r.data.data || [])).catch(() => {})
  }, [])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const fetchDairies = async (companyId) => {
    try {
      const r = await publicAPI.getDairies(companyId)
      setDairies(r.data.data || [])
    } catch { setDairies([]) }
  }

  const toggleCattle = (type) => {
    setForm(f => ({
      ...f,
      cattleTypes: f.cattleTypes.includes(type)
        ? f.cattleTypes.filter(t => t !== type)
        : [...f.cattleTypes, type]
    }))
  }

  const submit = async () => {
    if (!form.name || !form.password || !form.dairyId || !form.supplierCode) {
      toast.error('Fill all required fields'); return
    }
    if (!form.email && !form.phone) { toast.error('Either email or phone is required'); return }
    if (form.cattleTypes.length === 0) { toast.error('Select at least one cattle type'); return }
    setLoading(true)
    try {
      await registerFarmer({
        ...form,
        companyId: parseInt(form.companyId),
        dairyId: parseInt(form.dairyId),
        supplierCode: parseInt(form.supplierCode),
      })
      toast.success('Registration successful!')
      navigate('/farmer/dashboard')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally { setLoading(false) }
  }

  return (
    <div className="card p-8 shadow-2xl animate-slide-up">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/login" className="text-slate-400 hover:text-slate-600"><ArrowLeft size={20} /></Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>Register as Farmer</h1>
          <p className="text-slate-500 text-xs">Create your farmer account</p>
        </div>
      </div>

      <div className="space-y-3">
        {/* Company */}
        <div>
          <label className="label">Company <span className="text-red-500">*</span></label>
          <select className="input-field" value={form.companyId}
            onChange={e => { set('companyId', e.target.value); set('dairyId', ''); fetchDairies(e.target.value) }}>
            <option value="">-- Select Company --</option>
            {companies.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
          </select>
        </div>

        {/* Dairy */}
        <div>
          <label className="label">Dairy <span className="text-red-500">*</span></label>
          <select className="input-field" value={form.dairyId} onChange={e => set('dairyId', e.target.value)} disabled={!form.companyId}>
            <option value="">-- Select Dairy --</option>
            {dairies.map(d => <option key={d.id} value={d.id}>{d.dairyName}</option>)}
          </select>
        </div>

        {/* Supplier Code */}
        <div>
          <label className="label">Supplier ID <span className="text-red-500">*</span></label>
          <input type="number" className="input-field" placeholder="Ask your dairy owner for your Supplier ID"
            value={form.supplierCode} onChange={e => set('supplierCode', e.target.value)} />
        </div>

        <div><label className="label">Full Name <span className="text-red-500">*</span></label>
          <input type="text" className="input-field" placeholder="Your full name"
            value={form.name} onChange={e => set('name', e.target.value)} /></div>

        <div><label className="label">Email</label>
          <input type="email" className="input-field" placeholder="farmer@example.com"
            value={form.email} onChange={e => set('email', e.target.value)} /></div>

        <div><label className="label">Phone</label>
          <input type="tel" className="input-field" placeholder="10-digit mobile number"
            value={form.phone} onChange={e => set('phone', e.target.value)} /></div>

        <p className="text-xs text-slate-400">* At least one of email or phone is required</p>

        <div>
          <label className="label">Password <span className="text-red-500">*</span></label>
          <div className="relative">
            <input type={showPwd ? 'text' : 'password'} className="input-field pr-10" placeholder="Min. 6 characters"
              value={form.password} onChange={e => set('password', e.target.value)} />
            <button type="button" onClick={() => setShowPwd(!showPwd)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Cattle Types */}
        <div>
          <label className="label">Cattle Types <span className="text-red-500">*</span></label>
          <div className="flex gap-2">
            {CATTLE.map(type => (
              <button key={type} type="button"
                onClick={() => toggleCattle(type)}
                className={`flex-1 py-2 rounded-xl border-2 text-sm font-semibold transition-all
                  ${form.cattleTypes.includes(type)
                    ? 'border-green-600 bg-green-50 text-green-800'
                    : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                {type === 'COW' ? '🐄 Cow' : '🐃 Buffalo'}
              </button>
            ))}
          </div>
        </div>

        <button onClick={submit} disabled={loading} className="btn-primary w-full mt-2">
          {loading ? 'Registering...' : 'Create Account'}
        </button>
      </div>

      <p className="text-center text-sm text-slate-500 mt-4">
        Already have an account? <Link to="/login" className="text-green-700 font-semibold">Sign In</Link>
      </p>
    </div>
  )
}
