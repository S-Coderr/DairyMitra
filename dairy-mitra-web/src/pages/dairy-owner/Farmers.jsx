import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { ownerApi } from '../../api/ownerApi';
import { 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  ExternalLink, 
  Trash2, 
  CheckCircle, 
  XCircle,
  UserPlus,
  Mail,
  Phone,
  MapPin,
  Calendar
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function FarmerList() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive

  const { data: farmers, isLoading } = useQuery(['ownerFarmers', statusFilter], async () => {
    const params = statusFilter === 'all' ? {} : { active: statusFilter === 'active' };
    const res = await ownerApi.getFarmers(params);
    return res.data?.data || [];
  });

  const deleteMutation = useMutation(
    (id) => ownerApi.deactivateFarmer(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('ownerFarmers');
        toast.success('Farmer deactivated successfully');
      },
      onError: (err) => {
        toast.error(err.response?.data?.message || 'Failed to deactivate farmer');
      }
    }
  );

  const filteredFarmers = (farmers || []).filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (f.farmerCode || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (f.phone || '').includes(searchTerm)
  );

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 bg-white rounded-xl border border-gray-100"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-48 bg-white rounded-2xl border border-gray-100"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Farmer Network</h2>
          <p className="text-gray-500 mt-1">Manage and monitor all registered farmers in your dairy</p>
        </div>
        <Link to="/owner/pending-farmers" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20">
          <UserPlus size={20} />
          Review Pending
        </Link>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by name, code or phone..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter size={18} className="text-gray-400 hidden md:block" />
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 md:w-40 py-2.5 px-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium text-gray-700"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* FARMER CARDS */}
      {filteredFarmers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFarmers.map((farmer) => (
            <div key={farmer.id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-indigo-100 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                  <MoreVertical size={20} />
                </button>
              </div>

              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                  {farmer.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{farmer.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-600 border border-indigo-100">
                      {farmer.farmerCode || 'NO CODE'}
                    </span>
                    <span className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-wider ${farmer.isActive ? 'text-green-500' : 'text-red-500'}`}>
                      {farmer.isActive ? <CheckCircle size={10} /> : <XCircle size={10} />}
                      {farmer.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Phone size={16} className="text-gray-400" />
                  <span>{farmer.phone || 'No phone'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Mail size={16} className="text-gray-400" />
                  <span className="truncate">{farmer.email || 'No email'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <MapPin size={16} className="text-gray-400" />
                  <span>{farmer.city || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Calendar size={16} className="text-gray-400" />
                  <span>Joined: {new Date(farmer.approvedAt || farmer.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-50">
                <Link 
                  to={`/owner/farmers/${farmer.id}`}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gray-50 hover:bg-indigo-50 text-gray-700 hover:text-indigo-600 font-bold rounded-xl transition-all"
                >
                  <ExternalLink size={16} />
                  Profile
                </Link>
                {farmer.isActive && (
                  <button 
                    onClick={() => {
                      if(window.confirm('Are you sure you want to deactivate this farmer?')) {
                        deleteMutation.mutate(farmer.id);
                      }
                    }}
                    className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-100"
                    title="Deactivate Farmer"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-dashed border-gray-300 p-20 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
            <Users size={48} className="text-gray-300" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">No Farmers Found</h3>
          <p className="text-gray-500 max-w-sm mb-8">
            We couldn't find any farmers matching your criteria. Try adjusting your filters or search term.
          </p>
          <button 
            onClick={() => {setSearchTerm(''); setStatusFilter('all');}}
            className="text-indigo-600 font-bold hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
