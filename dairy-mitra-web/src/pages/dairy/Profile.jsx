import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { dairyOwnerAPI } from '../../api/services'
import PageHeader from '../../components/ui/PageHeader'
import { LogOut } from 'lucide-react'

export default function DairyProfile() {
  const { user, logout } = useAuth()
  const [dairy, setDairy] = useState(null)

  useEffect(() => {
    dairyOwnerAPI.getMyDairy().then(r => setDairy(r.data.data)).catch(() => {})
  }, [])

  return (
    <div className="animate-fade-in">
      <PageHeader title="Profile" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl">
        {/* Account */}
        <div className="card p-6">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center">
              <span className="text-2xl font-bold text-blue-700">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>{user?.name}</h2>
              <span className="badge-blue">Dairy Owner</span>
            </div>
          </div>
          <div className="space-y-2">
            {[['Email', user?.email || '-'], ['Phone', user?.phone || '-']].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-sm text-slate-400">{k}</span>
                <span className="text-sm font-medium text-slate-800">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dairy Info */}
        {dairy && (
          <div className="card p-6">
            <h3 className="section-title mb-4">Dairy Information</h3>
            <div className="space-y-2">
              {[
                ['Dairy Name', dairy.dairyName],
                ['Location', dairy.locationName],
                ['District', dairy.district],
                ['State', dairy.state],
                ['Pincode', dairy.pincode],
                ['Company', dairy.companyName],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-sm text-slate-400">{k}</span>
                  <span className="text-sm font-medium text-slate-800">{v || '-'}</span>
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
