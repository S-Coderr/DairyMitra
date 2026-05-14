import { useState, useRef, useEffect } from 'react'
import { dairyOwnerAPI, rateAPI } from '../../api/services'
import { toast } from 'react-toastify'
import { calcMilkAmount, getErrorMessage, todayISO, formatCurrency, formatDate } from '../../utils/helpers'
import { Search, AlertTriangle, CheckCircle, Milk, RefreshCw } from 'lucide-react'

const SESSIONS = ['MORNING', 'EVENING']
const EMPTY_FORM = {
  cattleType: '', date: todayISO(), session: 'MORNING',
  quantity: '', fat: '', snf: '', water: '0'
}

export default function DairyMilkEntry() {
  const codeRef = useRef()
  const [supplierCode, setSupplierCode] = useState('')
  const [farmer, setFarmer] = useState(null)
  const [fetching, setFetching] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [computed, setComputed] = useState(null)
  const [activeRate, setActiveRate] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [todayEntries, setTodayEntries] = useState([])
  const [loadingEntries, setLoadingEntries] = useState(true)
  const [warnings, setWarnings] = useState([])

  const loadTodayEntries = () => {
    setLoadingEntries(true)
    dairyOwnerAPI.getMilkEntries({ date: todayISO() })
      .then(r => setTodayEntries(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoadingEntries(false))
  }

  useEffect(() => {
    loadTodayEntries()
    setTimeout(() => codeRef.current?.focus(), 100)
  }, [])

  const fetchFarmer = async () => {
    if (!supplierCode.trim()) return
    setFetching(true)
    setFarmer(null)
    setActiveRate(null)
    setComputed(null)
    setForm(f => ({ ...EMPTY_FORM, date: f.date, session: f.session }))
    try {
      const r = await dairyOwnerAPI.getSupplierByCode(supplierCode.trim())
      const f = r.data.data
      setFarmer(f)
      // Auto-select if only one cattle type
      if (f.cattleTypes?.length === 1) {
        setForm(prev => ({ ...prev, cattleType: f.cattleTypes[0] }))
        fetchRate(f.companyId, f.cattleTypes[0])
      }
    } catch {
      toast.error(`Farmer not found with code: ${supplierCode}`)
    } finally { setFetching(false) }
  }

  const fetchRate = async (companyId, cattleType) => {
    if (!companyId || !cattleType) return
    try {
      const r = await rateAPI.getActive(companyId, cattleType)
      setActiveRate(r.data.data)
    } catch {
      setActiveRate(null)
      toast.warn('No active rate chart found for this cattle type')
    }
  }

  const handleCattleChange = (type) => {
    setForm(f => ({ ...f, cattleType: type }))
    if (farmer?.companyId) fetchRate(farmer.companyId, type)
  }

  // Live compute whenever inputs change
  useEffect(() => {
    const qty = parseFloat(form.quantity)
    const fat = parseFloat(form.fat)
    const snf = parseFloat(form.snf)
    const water = parseFloat(form.water || 0)

    if (qty > 0 && fat > 0 && snf > 0 && activeRate) {
      const res = calcMilkAmount(qty, fat, snf, activeRate.fatRate, activeRate.snfRate)
      setComputed(res)
      const w = []
      if (snf < (activeRate.minSnfThreshold || 8.0))
        w.push(`SNF ${snf}% is below minimum threshold of ${activeRate.minSnfThreshold || 8.0}%`)
      if (water > (activeRate.maxWaterAllowed || 0.5))
        w.push(`Water ${water}L exceeds allowed limit of ${activeRate.maxWaterAllowed || 0.5}L`)
      setWarnings(w)
    } else {
      setComputed(null)
      setWarnings([])
    }
  }, [form.quantity, form.fat, form.snf, form.water, activeRate])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (!farmer) { toast.error('Please search for a farmer first'); return }
    if (!form.cattleType) { toast.error('Select cattle type'); return }
    if (!form.quantity || !form.fat || !form.snf) { toast.error('Fill quantity, fat %, and SNF %'); return }
    if (!activeRate) { toast.error('No active rate chart — contact Admin to set rates'); return }
    setSubmitting(true)
    try {
      await dairyOwnerAPI.createMilkEntry({
        supplierId: farmer.id,
        cattleType: form.cattleType,
        collectionDate: form.date,
        session: form.session,
        quantityLitres: parseFloat(form.quantity),
        fatPercentage: parseFloat(form.fat),
        snfPercentage: parseFloat(form.snf),
        waterQuantity: parseFloat(form.water || 0),
      })
      toast.success(`Entry saved — ${formatCurrency(computed?.amount)} for ${farmer.name}!`)
      // Reset for next entry
      setFarmer(null)
      setSupplierCode('')
      setActiveRate(null)
      setForm(f => ({ ...EMPTY_FORM, date: f.date, session: f.session }))
      setComputed(null)
      loadTodayEntries()
      setTimeout(() => codeRef.current?.focus(), 80)
    } catch (err) { toast.error(getErrorMessage(err)) }
    finally { setSubmitting(false) }
  }

  const todayQty = todayEntries.reduce((s, e) => s + (e.quantityLitres || 0), 0)
  const todayAmt = todayEntries.reduce((s, e) => s + (e.totalAmount || 0), 0)

  return (
    <div className="animate-fade-in">
      <h1 className="page-title mb-5 flex items-center gap-3">
        <Milk size={26} className="text-green-700" />Milk Entry
      </h1>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* ─── LEFT: Form ─── */}
        <div className="space-y-4">

          {/* Supplier Lookup */}
          <div className="card p-5">
            <h2 className="section-title mb-3">Find Farmer</h2>
            <div className="flex gap-2">
              <input
                ref={codeRef}
                type="number"
                className="input-field text-lg font-mono"
                placeholder="Enter Supplier Code (e.g. 101)"
                value={supplierCode}
                onChange={e => setSupplierCode(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && fetchFarmer()}
              />
              <button
                onClick={fetchFarmer}
                disabled={fetching || !supplierCode.trim()}
                className="btn-primary px-4 flex-shrink-0 flex items-center gap-2"
              >
                {fetching
                  ? <RefreshCw size={16} className="animate-spin" />
                  : <Search size={16} />}
                {fetching ? 'Finding...' : 'Find'}
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-2">Press Enter or click Find to look up the farmer</p>

            {farmer && (
              <div className="mt-3 p-4 bg-green-50 border-2 border-green-200 rounded-xl animate-fade-in">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={18} className="text-green-600 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-green-900">
                      #{farmer.supplierCode} — {farmer.name}
                    </p>
                    <p className="text-xs text-green-600">{farmer.phone || farmer.email || 'No contact'}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-1">
                  {farmer.cattleTypes?.map(t => (
                    <span key={t} className={`badge text-xs ${t === 'COW' ? 'badge-green' : 'badge-blue'}`}>
                      {t === 'COW' ? '🐄' : '🐃'} {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Entry Details */}
          <div className="card p-5">
            <h2 className="section-title mb-4">Entry Details</h2>
            <div className="space-y-4">

              {/* Cattle Type */}
              <div>
                <label className="label">Cattle Type <span className="text-red-500">*</span></label>
                <div className="flex gap-2">
                  {(farmer?.cattleTypes?.length ? farmer.cattleTypes : ['COW', 'BUFFALO']).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleCattleChange(type)}
                      disabled={!farmer}
                      className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-bold transition-all
                        ${form.cattleType === type
                          ? 'border-green-600 bg-green-50 text-green-800 shadow-sm'
                          : 'border-slate-200 text-slate-400 hover:border-slate-300'}
                        disabled:opacity-40 disabled:cursor-not-allowed`}
                    >
                      {type === 'COW' ? '🐄 Cow' : '🐃 Buffalo'}
                    </button>
                  ))}
                </div>
                {activeRate && (
                  <p className="text-xs text-green-600 mt-1.5 bg-green-50 px-3 py-1.5 rounded-lg">
                    ✓ Active rate: Fat ₹{activeRate.fatRate}/kg · SNF ₹{activeRate.snfRate}/kg
                  </p>
                )}
              </div>

              {/* Date + Session */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={form.date}
                    max={todayISO()}
                    onChange={e => set('date', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Session</label>
                  <div className="flex gap-1 h-10">
                    {SESSIONS.map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => set('session', s)}
                        className={`flex-1 rounded-xl border-2 text-xs font-bold transition-all
                          ${form.session === s
                            ? 'border-blue-500 bg-blue-50 text-blue-800'
                            : 'border-slate-200 text-slate-400 hover:border-blue-200'}`}
                      >
                        {s === 'MORNING' ? '🌅 Morning' : '🌙 Evening'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Measurements */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { k: 'quantity', label: 'Quantity (Litres)', step: '0.1', min: '0.1', max: '999', placeholder: '0.0' },
                  { k: 'fat', label: 'Fat %', step: '0.01', min: '0', max: '15', placeholder: '0.00' },
                  { k: 'snf', label: 'SNF %', step: '0.01', min: '0', max: '20', placeholder: '0.00' },
                  { k: 'water', label: 'Water (Litres)', step: '0.1', min: '0', placeholder: '0.0' },
                ].map(({ k, label, step, min, max, placeholder }) => (
                  <div key={k}>
                    <label className="label">{label}</label>
                    <input
                      type="number"
                      step={step}
                      min={min}
                      max={max}
                      className="input-field font-mono text-base"
                      placeholder={placeholder}
                      value={form[k]}
                      onChange={e => set(k, e.target.value)}
                      disabled={!farmer}
                    />
                  </div>
                ))}
              </div>

              {/* Warnings */}
              {warnings.map((w, i) => (
                <div key={i} className="flex items-start gap-2 bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs text-amber-700 font-medium">
                  <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                  {w}
                </div>
              ))}

              {/* Computed preview */}
              {computed && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 animate-fade-in">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Calculation</p>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white rounded-xl p-2.5 border border-slate-100">
                      <p className="text-xs text-slate-400 mb-1">Fat Kg</p>
                      <p className="font-bold text-slate-800 font-mono">{computed.fatKg}</p>
                    </div>
                    <div className="bg-white rounded-xl p-2.5 border border-slate-100">
                      <p className="text-xs text-slate-400 mb-1">SNF Kg</p>
                      <p className="font-bold text-slate-800 font-mono">{computed.snfKg}</p>
                    </div>
                    <div className="bg-green-50 rounded-xl p-2.5 border border-green-200">
                      <p className="text-xs text-green-600 mb-1">Amount</p>
                      <p className="font-bold text-green-800">{formatCurrency(computed.amount)}</p>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={submit}
                disabled={submitting || !farmer || !form.cattleType || !form.quantity || !form.fat || !form.snf}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base mt-1"
              >
                <Milk size={18} />
                {submitting ? 'Saving Entry...' : 'Submit Milk Entry'}
              </button>
            </div>
          </div>
        </div>

        {/* ─── RIGHT: Today's entries ─── */}
        <div className="card flex flex-col" style={{ maxHeight: 'calc(100vh - 140px)' }}>
          <div className="flex items-center justify-between p-5 border-b border-slate-100 flex-shrink-0">
            <h2 className="section-title">Today's Entries</h2>
            <div className="flex items-center gap-2">
              <span className="badge-blue">{todayEntries.length} entries</span>
              <button onClick={loadTodayEntries} className="btn-ghost p-1.5">
                <RefreshCw size={14} className={loadingEntries ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Quick stats bar */}
          {todayEntries.length > 0 && (
            <div className="grid grid-cols-2 gap-3 p-4 border-b border-slate-100 flex-shrink-0">
              <div className="bg-blue-50 rounded-xl p-3">
                <p className="text-xs text-blue-500 mb-0.5">Total Qty</p>
                <p className="font-bold text-blue-900 text-lg" style={{fontFamily:'Sora,sans-serif'}}>
                  {todayQty.toFixed(1)} <span className="text-sm font-normal">L</span>
                </p>
              </div>
              <div className="bg-green-50 rounded-xl p-3">
                <p className="text-xs text-green-500 mb-0.5">Total Amount</p>
                <p className="font-bold text-green-900 text-lg" style={{fontFamily:'Sora,sans-serif'}}>
                  {formatCurrency(todayAmt)}
                </p>
              </div>
            </div>
          )}

          {/* Entries list */}
          <div className="flex-1 overflow-y-auto p-4">
            {loadingEntries ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14" />)}
              </div>
            ) : todayEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                <Milk size={44} className="mb-3 opacity-20" />
                <p className="text-sm font-medium">No entries recorded today</p>
                <p className="text-xs mt-1">Start by entering a supplier code</p>
              </div>
            ) : (
              <div className="space-y-2">
                {[...todayEntries].reverse().map((e, i) => (
                  <div key={e.id || i} className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-white rounded-xl border border-slate-100 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono text-xs font-bold text-green-700">#{e.supplierCode}</span>
                        <span className="text-sm font-semibold text-slate-800 truncate">{e.farmerName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className={`badge text-xs ${e.cattleType === 'COW' ? 'badge-green' : 'badge-blue'}`}>{e.cattleType}</span>
                        <span>{e.session === 'MORNING' ? '🌅' : '🌙'} {e.session}</span>
                        <span>{e.quantityLitres}L</span>
                        <span>F:{e.fatPercentage}%</span>
                        <span>S:{e.snfPercentage}%</span>
                      </div>
                    </div>
                    <span className="font-bold text-green-700 ml-2 flex-shrink-0">{formatCurrency(e.totalAmount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
