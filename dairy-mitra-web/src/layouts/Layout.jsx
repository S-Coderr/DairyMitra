import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Menu, X, Bell, LogOut, LayoutDashboard, Building2,
  Users, UserCheck, FileText, Settings, Banknote,
  Droplet, IndianRupee, PieChart, Activity
} from 'lucide-react';
import toast from 'react-hot-toast';

const MENU_ITEMS = {
  SUPER_ADMIN: [
    { name: 'Dashboard', path: '/super-admin', icon: LayoutDashboard },
    { name: 'Companies', path: '/super-admin/companies', icon: Building2 },
    { name: 'Approvals', path: '/super-admin/pending-admins', icon: UserCheck },
    { name: 'Subscriptions', path: '/super-admin/subscriptions', icon: Banknote },
    { name: 'All Users', path: '/super-admin/users', icon: Users },
  ],
  DAIRY_COMPANY_ADMIN: [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Price Manager', path: '/admin/prices', icon: IndianRupee },
    { name: 'Approvals', path: '/admin/pending-owners', icon: UserCheck },
    { name: 'Network', path: '/admin/network', icon: Users },
    { name: 'Reports', path: '/admin/milk-reports', icon: FileText },
    { name: 'Settings', path: '/admin/profile', icon: Settings },
  ],
  DAIRY_OWNER: [
    { name: 'Dashboard', path: '/owner', icon: LayoutDashboard },
    { name: 'Farmers', path: '/owner/farmers', icon: Users },
    { name: 'Add Collection', path: '/owner/add-collection', icon: Droplet },
    { name: 'Approvals', path: '/owner/pending-farmers', icon: UserCheck },
    { name: 'Analytics', path: '/owner/reports', icon: PieChart },
    { name: 'Payments', path: '/owner/payments', icon: IndianRupee },
  ],
  FARMER: [
    { name: 'Dashboard', path: '/farmer', icon: LayoutDashboard },
    { name: 'Milk Ledger', path: '/farmer/milk-history', icon: Activity },
    { name: 'Payments', path: '/farmer/payments', icon: IndianRupee },
  ]
};

export default function Layout({ title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const menu = user?.role ? MENU_ITEMS[user.role] : [];

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  return (
    <div className="min-h-screen font-body flex overflow-hidden relative">

      {/* BEAUTIFUL NATURAL 3D BACKGROUND */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        <img
          src="/dairy_farm_bg.png"
          alt="Natural Dairy Farm"
          className="w-full h-full object-cover opacity-50 scale-105 animate-slow-float transition-all duration-[20s]"
        />
        {/* Dynamic Glassmorphism Overlays */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50/70 via-white/40 to-dairy-50/70 backdrop-blur-[1px]"></div>

        {/* Animated Interactive Orbs */}
        <div className="absolute top-[-10%] left-[-5%] w-[60%] h-[60%] bg-dairy-400/20 rounded-full blur-[100px] animate-pulse-slow mix-blend-multiply"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[60%] h-[60%] bg-brand-400/20 rounded-full blur-[100px] animate-pulse-slow mix-blend-multiply" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* MOBILE OVERLAY */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-72 bg-white/60 backdrop-blur-2xl border-r border-white/50
        transform transition-transform duration-300 ease-in-out shadow-[4px_0_24px_rgba(0,0,0,0.02)]
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col
      `}>
        <div className="h-24 flex items-center px-8 border-b border-white/40">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/80 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/10 p-1 border border-white">
              <img src="/dairy_logo.png" alt="DairyMitra" className="w-full h-full object-contain drop-shadow-md" />
            </div>
            <h1 className="text-2xl font-display font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-700 to-teal-600 tracking-tight">DairyMitra</h1>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3.5 rounded-2xl font-medium transition-all duration-200
                ${isActive
                  ? 'bg-brand-50 text-brand-700 shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}
              `}
              end={item.path === `/super-admin` || item.path === `/admin` || item.path === `/owner` || item.path === `/farmer`}
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} className={isActive ? 'text-brand-600' : 'text-slate-400'} />
                  {item.name}
                  {isActive && <div className="ml-auto w-1.5 h-6 bg-brand-600 rounded-full animate-in slide-in-from-right-2" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-dairy-50 rounded-2xl p-4 border border-dairy-100">
            <p className="text-xs font-semibold text-dairy-800 mb-1">Help & Support</p>
            <p className="text-xs text-dairy-600 mb-3">Need assistance with the system?</p>
            <button className="w-full py-2 bg-white text-dairy-700 text-xs font-bold rounded-xl shadow-sm border border-dairy-100 hover:bg-dairy-100 transition-colors">
              Contact Support
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 h-screen relative z-10">

        {/* GLASS NAVBAR */}
        <header className="h-20 bg-white/60 backdrop-blur-md border-b border-slate-200/50 sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <Menu size={24} />
            </button>
            <h2 className="hidden sm:block text-xl font-display font-bold text-slate-800">{title}</h2>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">

            <button className="relative p-2.5 text-slate-500 hover:text-slate-800 hover:bg-white rounded-xl transition-colors shadow-sm border border-transparent hover:border-slate-200">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
            </button>

            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 pl-2 pr-3 py-1.5 bg-white border border-slate-200 rounded-2xl hover:border-brand-300 hover:shadow-sm transition-all"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center text-brand-700 font-bold border border-brand-200">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-bold text-slate-800 leading-none mb-1">{user?.name || 'User'}</p>
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider leading-none">
                    {user?.role?.replace(/_/g, ' ') || 'GUEST'}
                  </p>
                </div>
              </button>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 py-2 z-50 animate-in slide-in-from-top-2 fade-in duration-200">
                    <div className="px-4 py-3 border-b border-slate-100 mb-2">
                      <p className="text-sm font-bold text-slate-800">{user?.name}</p>
                      <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{user?.email || 'No email'}</p>
                    </div>
                    <button className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-2">
                      <Settings size={16} /> Account Settings
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* SCROLLABLE CONTENT */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto pb-12">
            <Outlet />
          </div>
        </div>

      </main>
    </div>
  );
}
