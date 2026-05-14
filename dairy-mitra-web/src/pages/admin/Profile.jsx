import { useAuth } from '../../contexts/AuthContext'
import PageHeader from '../../components/ui/PageHeader'
import { LogOut } from 'lucide-react'

export default function AdminProfile() {
  const { user, logout } = useAuth()
  return (
    <div className="animate-fade-in">
      <PageHeader title="Profile" />
      <div className="card p-6 max-w-md">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center">
            <span className="text-3xl font-bold text-purple-700">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900" style={{fontFamily:'Sora,sans-serif'}}>{user?.name}</h2>
            <span className="badge-blue">Company Admin</span>
          </div>
        </div>
        <div className="space-y-3">
          {[['Email', user?.email || '-'], ['Phone', user?.phone || '-'], ['Role', user?.role]].map(([k, v]) => (
            <div key={k} className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-sm text-slate-500">{k}</span>
              <span className="text-sm font-medium text-slate-800">{v}</span>
            </div>
          ))}
        </div>
        <button onClick={logout} className="btn-danger w-full mt-6 flex items-center justify-center gap-2">
          <LogOut size={16} />Logout
        </button>
      </div>
    </div>
  )
}
