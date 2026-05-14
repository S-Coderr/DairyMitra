import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// Auth pages
import Login from '../pages/auth/Login'
import RegisterOwner from '../pages/auth/RegisterOwner'
import RegisterFarmer from '../pages/auth/RegisterFarmer'

// Admin pages
import AdminDashboard from '../pages/admin/Dashboard'
import AdminCompanies from '../pages/admin/Companies'
import AdminDairies from '../pages/admin/Dairies'
import AdminRateCharts from '../pages/admin/RateCharts'
import AdminUsers from '../pages/admin/Users'
import AdminProfile from '../pages/admin/Profile'

// Dairy pages
import DairyDashboard from '../pages/dairy/Dashboard'
import DairyFarmers from '../pages/dairy/Farmers'
import DairyMilkEntry from '../pages/dairy/MilkEntry'
import DairyReports from '../pages/dairy/Reports'
import DairyPayments from '../pages/dairy/Payments'
import DairyProfile from '../pages/dairy/Profile'

// Farmer pages
import FarmerDashboard from '../pages/farmer/Dashboard'
import FarmerHistory from '../pages/farmer/History'
import FarmerPayments from '../pages/farmer/Payments'
import FarmerProfile from '../pages/farmer/Profile'

import DashboardLayout from '../layouts/DashboardLayout'
import AuthLayout from '../layouts/AuthLayout'

function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-4 border-green-700 border-t-transparent rounded-full animate-spin" /></div>

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (allowedRole && user.role !== allowedRole) return <Navigate to="/unauthorized" replace />

  return children
}

function RoleRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'SUPER_ADMIN') return <Navigate to="/admin/dashboard" replace />
  if (user.role === 'DAIRY_OWNER') return <Navigate to="/dairy/dashboard" replace />
  if (user.role === 'FARMER') return <Navigate to="/farmer/dashboard" replace />
  return <Navigate to="/login" replace />
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Root redirect */}
        <Route path="/" element={<RoleRedirect />} />

        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register-owner" element={<RegisterOwner />} />
          <Route path="/register-farmer" element={<RegisterFarmer />} />
        </Route>

        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRole="_SUPER_ADMIN">
            <DashboardLayout role="SUPER_ADMIN" />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="companies" element={<AdminCompanies />} />
          <Route path="dairies" element={<AdminDairies />} />
          <Route path="rate-charts" element={<AdminRateCharts />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>

        {/* Dairy Owner routes */}
        <Route path="/dairy" element={
          <ProtectedRoute allowedRole="DAIRY_OWNER">
            <DashboardLayout role="DAIRY_OWNER" />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DairyDashboard />} />
          <Route path="farmers" element={<DairyFarmers />} />
          <Route path="milk-entry" element={<DairyMilkEntry />} />
          <Route path="reports" element={<DairyReports />} />
          <Route path="payments" element={<DairyPayments />} />
          <Route path="profile" element={<DairyProfile />} />
        </Route>

        {/* Farmer routes */}
        <Route path="/farmer" element={
          <ProtectedRoute allowedRole="FARMER">
            <DashboardLayout role="FARMER" />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<FarmerDashboard />} />
          <Route path="history" element={<FarmerHistory />} />
          <Route path="payments" element={<FarmerPayments />} />
          <Route path="profile" element={<FarmerProfile />} />
        </Route>

        <Route path="/unauthorized" element={
          <div className="flex flex-col items-center justify-center h-screen gap-4">
            <h1 className="text-3xl font-bold text-slate-800">403 — Unauthorized</h1>
            <p className="text-slate-500">You don't have permission to access this page.</p>
            <a href="/" className="btn-primary">Go Home</a>
          </div>
        } />

        <Route path="*" element={
          <div className="flex flex-col items-center justify-center h-screen gap-4">
            <h1 className="text-3xl font-bold text-slate-800">404 — Not Found</h1>
            <a href="/" className="btn-primary">Go Home</a>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  )
}
