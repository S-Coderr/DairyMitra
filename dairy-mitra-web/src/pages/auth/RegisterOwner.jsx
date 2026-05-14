import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { publicAPI } from '../../api/services'
import { toast } from 'react-toastify'
import { getErrorMessage } from '../../utils/helpers'
import { ArrowLeft, Eye, EyeOff, Milk } from 'lucide-react'

const STEPS = ['Company', 'Dairy Details', 'Account']

export default function RegisterOwner() {
  const { registerOwner } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [companies, setCompanies] = useState([])
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    companyId: '', name: '', email: '', phone: '', password: '',
    dairyName: '', locationName: '', address: '', village: '', district: '', state: '', pincode: ''
  })

  useEffect(() => {
    publicAPI.getCompanies().then(r => setCompanies(r.data.data || [])).catch(() => {})
  }, [])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const next = () => {
    if (step === 0 && !form.companyId) { toast.error('Select a company'); return }
    if (step === 1 && (!form.dairyName || !form.locationName)) { toast.error('Fill required fields'); return }
    setStep(s => s + 1)
  }

  const submit = async () => {
    if (!form.name || !form.password) { toast.error('Fill all required fields'); return }
    if (!form.email && !form.phone) { toast.error('Either email or phone is required'); return }
    setLoading(true)
    try {
      await registerOwner({ ...form, companyId: parseInt(form.companyId) })
      toast.success('Registration successful!')
      navigate('/dairy/dashboard')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally { setLoading(false) }
  }

  return (
    <div className="card p-8 shadow-2xl animate-slide-up">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/login" className="text-slate-400 hover:text-slate-600">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>Register Dairy</h1>
          <p className="text-slate-500 text-xs">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
        </div>
        <div className="ml-auto flex gap-1">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 w-8 rounded-full transition-colors ${i <= step ? 'bg-green-600' : 'bg-slate-200'}`} />
          ))}
        </div>
      </div>

      {/* Step 0: Company */}
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="label">Select Company <span className="text-red-500">*</span></label>
            <select className="input-field" value={form.companyId} onChange={e => set('companyId', e.target.value)}>
              <option value="">-- Select Company --</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
            </select>
          </div>
          <button onClick={next} className="btn-primary w-full">Continue</button>
        </div>
      )}

      {/* Step 1: Dairy Details */}
      {step === 1 && (
        <div className="space-y-3">
          {[
            { key: 'dairyName', label: 'Dairy Centre Name', req: true, placeholder: 'e.g. Sunrise Dairy' },
            { key: 'locationName', label: 'Location Name', req: true, placeholder: 'e.g. Sector 14, Karnal' },
            { key: 'address', label: 'Address', placeholder: 'Full address' },
            { key: 'village', label: 'Village', placeholder: 'Village name' },
            { key: 'district', label: 'District', placeholder: 'District' },
            { key: 'state', label: 'State', placeholder: 'State' },
            { key: 'pincode', label: 'Pincode', placeholder: '6-digit pincode' },
          ].map(({ key, label, req, placeholder }) => (
            <div key={key}>
              <label className="label">{label}{req && <span className="text-red-500 ml-1">*</span>}</label>
              <input type="text" className="input-field" placeholder={placeholder}
                value={form[key]} onChange={e => set(key, e.target.value)} />
            </div>
          ))}
          <div className="flex gap-2 pt-1">
            <button onClick={() => setStep(0)} className="btn-secondary flex-1">Back</button>
            <button onClick={next} className="btn-primary flex-1">Continue</button>
          </div>
        </div>
      )}

      {/* Step 2: Account */}
      {step === 2 && (
        <div className="space-y-3">
          <div>
            <label className="label">Full Name <span className="text-red-500">*</span></label>
            <input type="text" className="input-field" placeholder="Your full name"
              value={form.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input-field" placeholder="owner@example.com"
              value={form.email} onChange={e => set('email', e.target.value)} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input type="tel" className="input-field" placeholder="10-digit mobile number"
              value={form.phone} onChange={e => set('phone', e.target.value)} />
          </div>
          <p className="text-xs text-slate-400">* At least one of email or phone is required</p>
          <div>
            <label className="label">Password <span className="text-red-500">*</span></label>
            <div className="relative">
              <input type={showPwd ? 'text' : 'password'} className="input-field pr-10"
                placeholder="Min. 6 characters" value={form.password}
                onChange={e => set('password', e.target.value)} />
              <button type="button" onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={() => setStep(1)} className="btn-secondary flex-1">Back</button>
            <button onClick={submit} disabled={loading} className="btn-primary flex-1">
              {loading ? 'Registering...' : 'Register'}
            </button>
          </div>
        </div>
      )}

      <p className="text-center text-sm text-slate-500 mt-4">
        Already have an account? <Link to="/login" className="text-green-700 font-semibold">Sign In</Link>
      </p>
    </div>
  )
}
