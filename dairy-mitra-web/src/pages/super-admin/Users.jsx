import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Users as UsersIcon, Search, Filter, MoreVertical, Edit2, Shield, User, Droplet, Building } from 'lucide-react';
import { superAdminApi } from '../../api/superAdminApi';

export default function Users() {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  
  // API call
  const { data: usersResponse, isLoading } = useQuery('allUsers', async () => {
    try {
      const [adminsRes, ownersRes, farmersRes] = await Promise.all([
        superAdminApi.getAdmins(),
        superAdminApi.getOwners(),
        superAdminApi.getFarmers()
      ]);
      
      const admins = (adminsRes.data?.data || []).map(u => ({ ...u, role: 'DAIRY_COMPANY_ADMIN' }));
      const owners = (ownersRes.data?.data || []).map(u => ({ ...u, role: 'DAIRY_OWNER' }));
      const farmers = (farmersRes.data?.data || []).map(u => ({ ...u, role: 'FARMER' }));
      
      const allUsers = [...admins, ...owners, ...farmers].map(u => ({
        id: `${u.role}_${u.id}`,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        status: u.isActive ? 'Active' : 'Inactive',
        joined: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'
      }));
      
      return allUsers;
    } catch (error) {
      console.error(error);
      return [];
    }
  });

  const users = usersResponse || [];
  
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          (user.phone && user.phone.includes(searchTerm));
    const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role) => {
    const labels = {
      'SUPER_ADMIN': { text: 'Super Admin', color: 'bg-red-50 text-red-700 border-red-100', icon: Shield },
      'DAIRY_COMPANY_ADMIN': { text: 'Company Admin', color: 'bg-blue-50 text-blue-700 border-blue-100', icon: Building },
      'DAIRY_OWNER': { text: 'Dairy Owner', color: 'bg-emerald-50 text-emerald-700 border-emerald-100', icon: User },
      'FARMER': { text: 'Farmer', color: 'bg-purple-50 text-purple-700 border-purple-100', icon: Droplet },
    };
    const config = labels[role] || { text: role, color: 'bg-slate-50 text-slate-700 border-slate-200', icon: User };
    const Icon = config.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border shadow-sm ${config.color}`}>
        <Icon size={12} /> {config.text}
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700 relative z-10">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/70 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-lg shadow-slate-200/50">
        <div>
          <h2 className="text-3xl font-display font-extrabold text-slate-800 tracking-tight drop-shadow-sm">All Platform Users</h2>
          <p className="text-slate-600 font-medium mt-1">Directory of all users registered in the system</p>
        </div>
      </div>

      {/* TABLE CONTAINER */}
      <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-xl shadow-slate-200/40 border border-white overflow-hidden">
        
        {/* FILTER BAR */}
        <div className="p-6 border-b border-slate-100/50 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/30">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search users by name, email or phone..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all text-slate-800 font-medium placeholder-slate-400"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
             <div className="relative flex items-center bg-white/50 border border-slate-200 rounded-2xl px-4 py-3 w-full sm:w-auto hover:border-brand-300 transition-all focus-within:ring-4 focus-within:ring-brand-500/10 focus-within:border-brand-500">
               <Filter size={16} className="text-slate-400 mr-2" />
               <select 
                 value={roleFilter}
                 onChange={(e) => setRoleFilter(e.target.value)}
                 className="bg-transparent text-sm font-bold text-slate-700 focus:outline-none w-full appearance-none pr-4 cursor-pointer"
               >
                 <option value="ALL">All Roles</option>
                 <option value="SUPER_ADMIN">Super Admins</option>
                 <option value="DAIRY_COMPANY_ADMIN">Company Admins</option>
                 <option value="DAIRY_OWNER">Dairy Owners</option>
                 <option value="FARMER">Farmers</option>
               </select>
             </div>
          </div>
        </div>

        {/* DATA TABLE */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                <th className="p-5 pl-6 border-b border-slate-100">User Details</th>
                <th className="p-5 border-b border-slate-100">Contact Info</th>
                <th className="p-5 border-b border-slate-100">Role</th>
                <th className="p-5 border-b border-slate-100">Date Joined</th>
                <th className="p-5 border-b border-slate-100">Status</th>
                <th className="p-5 pr-6 border-b border-slate-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              {isLoading ? (
                [1,2,3,4,5].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-5 pl-6"><div className="h-10 bg-slate-200 rounded-2xl w-40"></div></td>
                    <td className="p-5"><div className="h-5 bg-slate-200 rounded-md w-32"></div></td>
                    <td className="p-5"><div className="h-6 bg-slate-200 rounded-md w-24"></div></td>
                    <td className="p-5"><div className="h-5 bg-slate-200 rounded-md w-20"></div></td>
                    <td className="p-5"><div className="h-6 bg-slate-200 rounded-full w-20"></div></td>
                    <td className="p-5 pr-6"><div className="h-5 bg-slate-200 rounded-md w-8 ml-auto"></div></td>
                  </tr>
                ))
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map(user => (
                  <tr key={user.id} className="hover:bg-brand-50/30 transition-colors group">
                    <td className="p-5 pl-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-center text-brand-600 font-bold group-hover:scale-105 transition-transform">
                          {user.name.charAt(0)}
                        </div>
                        <p className="font-bold text-slate-800 text-base">{user.name}</p>
                      </div>
                    </td>
                    <td className="p-5">
                      <div className="text-sm font-medium text-slate-600 space-y-1">
                        {user.email && <p>{user.email}</p>}
                        {user.phone && <p>{user.phone}</p>}
                      </div>
                    </td>
                    <td className="p-5">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="p-5 text-sm font-semibold text-slate-600">
                      {user.joined}
                    </td>
                    <td className="p-5">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold border shadow-sm
                        ${user.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : ''}
                        ${user.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : ''}
                      `}>
                        {user.status}
                      </span>
                    </td>
                    <td className="p-5 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 text-slate-400 hover:text-brand-600 hover:bg-white border border-transparent hover:border-slate-200 rounded-xl transition-all shadow-sm">
                          <Edit2 size={18} />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-slate-800 hover:bg-white border border-transparent hover:border-slate-200 rounded-xl transition-all shadow-sm">
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mb-4">
                        <UsersIcon size={32} className="text-slate-300" />
                      </div>
                      <p className="text-xl font-display font-bold text-slate-800 mb-1">No users found</p>
                      <p className="text-sm font-medium text-slate-500">Try adjusting your search or filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
