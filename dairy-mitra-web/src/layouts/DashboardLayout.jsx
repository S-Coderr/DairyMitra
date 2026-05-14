import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  LayoutDashboard, Building2, Milk, BarChart3, CreditCard, User, LogOut,
  Users, ChevronLeft, ChevronRight, Menu, X, Building, LineChart, ClipboardList
} from 'lucide-react'

const ADMIN_MENU = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/companies', label: 'Companies', icon: Building2 },
  { path: '/admin/dairies', label: 'Dairies', icon: Building },
  { path: '/admin/rate-charts', label: 'Rate Charts', icon: LineChart },
  { path: '/admin/users', label: 'Users', icon: Users },
  { path: '/admin/profile', label: 'Profile', icon: User },
]

const DAIRY_MENU = [
  { path: '/dairy/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/dairy/farmers', label: 'Farmers', icon: Users },
  { path: '/dairy/milk-entry', label: 'Milk Entry', icon: Milk },
  { path: '/dairy/reports', label: 'Reports', icon: BarChart3 },
  { path: '/dairy/payments', label: 'Payments', icon: CreditCard },
  { path: '/dairy/profile', label: 'Profile', icon: User },
]

const FARMER_MENU = [
  { path: '/farmer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/farmer/history', label: 'Milk History', icon: ClipboardList },
  { path: '/farmer/payments', label: 'Payments', icon: CreditCard },
  { path: '/farmer/profile', label: 'Profile', icon: User },
]

const ROLE_MENUS = { ADMIN: ADMIN_MENU, DAIRY_OWNER: DAIRY_MENU, FARMER: FARMER_MENU }
const ROLE_LABELS = { ADMIN: 'Company Admin', DAIRY_OWNER: 'Dairy Owner', FARMER: 'Farmer' }
const ROLE_COLORS = { ADMIN: 'bg-purple-100 text-purple-800', DAIRY_OWNER: 'bg-blue-100 text-blue-800', FARMER: 'bg-green-100 text-green-800' }

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const menu = ROLE_MENUS[role] || []

  const Sidebar = ({ mobile }) => (
    <aside className={`
      ${mobile ? 'fixed inset-y-0 left-0 z-50' : 'relative hidden lg:flex'}
      ${collapsed && !mobile ? 'w-16' : 'w-60'}
      flex flex-col bg-white border-r border-slate-200 transition-all duration-300 ease-in-out
    `}>
      {/* Logo area */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-100">
        <div className="w-9 h-9 rounded-xl bg-green-700 flex items-center justify-center flex-shrink-0">
          <Milk size={18} className="text-white" />
        </div>
        {(!collapsed || mobile) && (
          <div>
            <div className="font-bold text-slate-900 text-sm" style={{fontFamily:'Sora,sans-serif'}}>DairyMitra</div>
            <div className="text-xs text-slate-400">Management</div>
          </div>
        )}
        {!mobile && (
          <button onClick={() => setCollapsed(!collapsed)} className="ml-auto text-slate-400 hover:text-slate-600 transition-colors">
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}
        {mobile && (
          <button onClick={() => setMobileOpen(false)} className="ml-auto text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        )}
      </div>

      {/* User info */}
      {(!collapsed || mobile) && (
        <div className="px-3 py-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <span className="text-green-800 font-bold text-xs">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-slate-800 truncate">{user?.name}</div>
              <span className={`badge text-xs ${ROLE_COLORS[role]}`}>{ROLE_LABELS[role]}</span>
            </div>
          </div>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {menu.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''} ${collapsed && !mobile ? 'justify-center' : ''}`}
            title={collapsed && !mobile ? label : undefined}
          >
            <Icon size={17} className="flex-shrink-0" />
            {(!collapsed || mobile) && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-2 py-3 border-t border-slate-100">
        <button
          onClick={logout}
          className={`sidebar-item w-full text-red-500 hover:text-red-700 hover:bg-red-50 ${collapsed && !mobile ? 'justify-center' : ''}`}
          title={collapsed && !mobile ? 'Logout' : undefined}
        >
          <LogOut size={17} className="flex-shrink-0" />
          {(!collapsed || mobile) && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />
      
      {/* Mobile sidebar */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 lg:hidden modal-backdrop" onClick={() => setMobileOpen(false)} />
          <Sidebar mobile />
        </>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header */}
        <header className="flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-200 flex-shrink-0">
          <button className="lg:hidden text-slate-500 hover:text-slate-700" onClick={() => setMobileOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-sm">
            <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-green-800 font-bold text-xs">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
            </div>
            <span className="text-slate-700 font-medium hidden sm:block">{user?.name}</span>
            <span className={`badge text-xs ${ROLE_COLORS[role]} hidden sm:flex`}>{ROLE_LABELS[role]}</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
