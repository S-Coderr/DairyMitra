import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { farmerAPI } from '../../api/services'
import PageHeader from '../../components/ui/PageHeader'
import { LogOut } from 'lucide-react'

export default function FarmerProfile() {
  const { user, logout } = useAuth()
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    farmerAPI.getProfile().then(r => setProfile(r.data.data)).catch(() => {})
  }, [])

  const info = profile || user

  return (
    <div className="animate-fade-in">
      <PageHeader title="My Profile" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl">
        <div className="card p-6">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center">
              <span className="text-2xl font-bold text-green-700">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>{user?.name}</h2>
              <span className="badge-green">Farmer</span>
            </div>
          </div>
          <div className="space-y-2">
            {[
              ['Email', user?.email || '-'],
              ['Phone', user?.phone || '-'],
              ['Supplier ID', `#${user?.supplierInfo?.supplierCode || '-'}`],
              ['Dairy', user?.supplierInfo?.dairyName || '-'],
              ['Company', user?.supplierInfo?.companyName || '-'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-sm text-slate-400">{k}</span>
                <span className="text-sm font-medium text-slate-800">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {info?.cattleTypes && (
          <div className="card p-6">
            <h3 className="section-title mb-4">My Cattle</h3>
            <div className="flex gap-3 flex-wrap">
              {info.cattleTypes.map(t => (
                <div key={t} className="flex-1 min-w-24 bg-slate-50 rounded-xl p-4 text-center border border-slate-200">
                  <p className="text-3xl mb-1">{t === 'COW' ? '🐄' : '🐃'}</p>
                  <p className="text-sm font-semibold text-slate-700">{t}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <button onClick={logout} className="btn-danger mt-5 flex items-center gap-2">
        <LogOut size={16} />Logout
      </button>
    </div>
  )
}
