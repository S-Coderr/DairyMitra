import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/common/ProtectedRoute';
import Layout from '../layouts/Layout';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import NotFound from '../pages/NotFound';
import Landing from '../pages/Landing';

// Dashboards
import SuperAdminDashboard from '../pages/super-admin/Dashboard';
import SuperAdminCompanies from '../pages/super-admin/Companies';
import SuperAdminSubscriptions from '../pages/super-admin/Subscriptions';
import SuperAdminPendingAdmins from '../pages/super-admin/PendingAdmins';
import SuperAdminUsers from '../pages/super-admin/Users';

import DairyAdminDashboard from '../pages/dairy-admin/Dashboard';
import DairyAdminPendingOwners from '../pages/dairy-admin/PendingOwners';
import PriceManager from '../pages/dairy-admin/PriceManager';
import DairyAdminProfile from '../pages/dairy-admin/Profile';
import DairyAdminReports from '../pages/dairy-admin/Reports';
import Network from '../pages/dairy-admin/Network';

import DairyOwnerDashboard from '../pages/dairy-owner/Dashboard';
import DairyOwnerPendingFarmers from '../pages/dairy-owner/PendingFarmers';
import DairyOwnerAddCollection from '../pages/dairy-owner/AddCollection';
import DairyOwnerReports from '../pages/dairy-owner/Reports';
import DairyOwnerPayments from '../pages/dairy-owner/Payments';
import DairyOwnerFarmers from '../pages/dairy-owner/Farmers';

import FarmerDashboard from '../pages/farmer/Dashboard';
import FarmerHistory from '../pages/farmer/History';
import FarmerPayments from '../pages/farmer/Payments';

// Mock components for pages to ensure routing works
const Placeholder = ({ title }) => <div className="p-4 bg-white shadow rounded"><h2 className="text-xl">{title}</h2><p>Coming soon...</p></div>;

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Super Admin Routes */}
      <Route path="/super-admin/*" element={
        <ProtectedRoute role="SUPER_ADMIN">
          <Layout title="Super Admin" />
        </ProtectedRoute>
      }>
        <Route index element={<SuperAdminDashboard />} />
        <Route path="companies" element={<SuperAdminCompanies />} />
        <Route path="subscriptions" element={<SuperAdminSubscriptions />} />
        <Route path="pending-admins" element={<SuperAdminPendingAdmins />} />
        <Route path="users" element={<SuperAdminUsers />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin/*" element={
        <ProtectedRoute role="DAIRY_COMPANY_ADMIN">
          <Layout title="Dairy Admin" />
        </ProtectedRoute>
      }>
        <Route index element={<DairyAdminDashboard />} />
        <Route path="profile" element={<DairyAdminProfile />} />
        <Route path="prices" element={<PriceManager />} />
        <Route path="pending-owners" element={<DairyAdminPendingOwners />} />
        <Route path="network" element={<Network />} />
        <Route path="owner-payments" element={<Placeholder title="Owner Payments" />} />
        <Route path="milk-reports" element={<DairyAdminReports />} />
        <Route path="notifications" element={<Placeholder title="Notifications" />} />
      </Route>

      {/* Owner Routes */}
      <Route path="/owner/*" element={
        <ProtectedRoute role="DAIRY_OWNER">
          <Layout title="Dairy Owner" />
        </ProtectedRoute>
      }>
        <Route index element={<DairyOwnerDashboard />} />
        <Route path="profile" element={<Placeholder title="Profile" />} />
        <Route path="add-collection" element={<DairyOwnerAddCollection />} />
        <Route path="pending-farmers" element={<DairyOwnerPendingFarmers />} />
        <Route path="farmers" element={<DairyOwnerFarmers />} />
        <Route path="farmers/:id" element={<Placeholder title="Farmer Detail" />} />
        <Route path="payments" element={<DairyOwnerPayments />} />
        <Route path="reports" element={<DairyOwnerReports />} />
        <Route path="notifications" element={<Placeholder title="Notifications" />} />
      </Route>

      {/* Farmer Routes */}
      <Route path="/farmer/*" element={
        <ProtectedRoute role="FARMER">
          <Layout title="Farmer" />
        </ProtectedRoute>
      }>
        <Route index element={<FarmerDashboard />} />
        <Route path="milk-history" element={<FarmerHistory />} />
        <Route path="payments" element={<FarmerPayments />} />
        <Route path="prices" element={<Placeholder title="Price Info" />} />
        <Route path="notifications" element={<Placeholder title="Notifications" />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
