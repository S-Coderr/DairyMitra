import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Building, MoreVertical, Search, Filter, Plus, Edit2, Trash2, X, AlertTriangle, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { superAdminApi } from '../../api/superAdminApi';

// Removed mock initial data

export default function Companies() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('ADD'); // ADD or EDIT
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({ name: '', code: '', region: '', admin: '', status: 'Active' });

  // ----------------------------------------------------
  // DATA FETCHING & MUTATIONS (API)
  // ----------------------------------------------------
  const { data: companies = [], isLoading, refetch } = useQuery('companiesList', async () => {
    try {
      const response = await superAdminApi.getCompanies();
      if (response.data && response.data.data) {
        return response.data.data.map(c => ({
          id: c.id,
          name: c.name,
          code: `CMP${c.id.toString().padStart(3, '0')}`,
          region: c.cities && c.cities.length > 0 ? c.cities[0].state : 'N/A',
          status: c.isActive ? 'Active' : 'Inactive',
          admin: c.createdBy ? c.createdBy.name : 'Super Admin',
          farmers: 0 // Feature not fully connected yet
        }));
      }
      return [];
    } catch (err) {
      console.error("Error fetching companies:", err);
      toast.error("Failed to load companies");
      return [];
    }
  });

  // ----------------------------------------------------
  // FILTERING & PAGINATION
  // ----------------------------------------------------
  const filteredCompanies = useMemo(() => {
    let result = companies;
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(c => c.name.toLowerCase().includes(lowerSearch) || c.code.toLowerCase().includes(lowerSearch) || c.region.toLowerCase().includes(lowerSearch));
    }
    if (filterStatus !== 'ALL') {
      result = result.filter(c => c.status === filterStatus);
    }
    return result;
  }, [companies, searchTerm, filterStatus]);

  const totalPages = Math.ceil(filteredCompanies.length / itemsPerPage);
  const paginatedCompanies = filteredCompanies.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  React.useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) setCurrentPage(1);
  }, [filteredCompanies.length, currentPage, totalPages]);

  // ----------------------------------------------------
  // HANDLERS
  // ----------------------------------------------------
  const openAddModal = () => {
    setModalMode('ADD');
    setFormData({ name: '', code: '', region: '', admin: '', status: 'Active' });
    setIsModalOpen(true);
  };

  const openEditModal = (company) => {
    setModalMode('EDIT');
    setSelectedCompany(company);
    setFormData({ name: company.name, code: company.code, region: company.region, admin: company.admin, status: company.status });
    setIsModalOpen(true);
  };

  const openDeleteModal = (company) => {
    setSelectedCompany(company);
    setIsDeleteModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        cities: formData.region ? [{ state: formData.region, city: formData.region }] : []
      };

      if (modalMode === 'ADD') {
        await superAdminApi.createCompany(payload);
        toast.success('Company added successfully');
      } else {
        await superAdminApi.updateCompany(selectedCompany.id, payload);
        toast.success('Company updated successfully');
      }
      refetch();
      setIsModalOpen(false);
    } catch (error) {
      console.error("Create company error:", error, error.response?.data);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to save company';
      toast.error(errorMsg);
    }
  };

  const handleDelete = async () => {
    try {
      await superAdminApi.deleteCompany(selectedCompany.id);
      toast.success('Company deleted successfully');
      refetch();
      setIsDeleteModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete company');
    }
  };

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700 relative z-10">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/70 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-lg shadow-slate-200/50">
        <div>
          <h2 className="text-3xl font-display font-extrabold text-slate-800 tracking-tight drop-shadow-sm">Dairy Companies</h2>
          <p className="text-slate-600 font-medium mt-1">Manage registered dairy companies across all regions</p>
        </div>
        <button onClick={openAddModal} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-500/30 hover:shadow-xl hover:-translate-y-0.5">
          <Plus size={20} />
          Add Company
        </button>
      </div>

      {/* TABLE CONTAINER - PREMIUM SAAS */}
      <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-xl shadow-slate-200/40 border border-white overflow-hidden">
        
        {/* FILTER BAR */}
        <div className="p-6 border-b border-slate-100/50 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/30">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, code or region..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all text-slate-800 font-medium placeholder-slate-400"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
             <div className="relative flex items-center bg-white/50 border border-slate-200 rounded-2xl px-4 py-3 w-full sm:w-auto hover:border-brand-300 transition-all focus-within:ring-4 focus-within:ring-brand-500/10 focus-within:border-brand-500">
               <Filter size={16} className="text-slate-400 mr-2" />
               <select 
                 value={filterStatus}
                 onChange={(e) => setFilterStatus(e.target.value)}
                 className="bg-transparent text-sm font-bold text-slate-700 focus:outline-none w-full appearance-none pr-4 cursor-pointer"
               >
                 <option value="ALL">All Statuses</option>
                 <option value="Active">Active</option>
                 <option value="Pending">Pending</option>
                 <option value="Inactive">Inactive</option>
               </select>
             </div>
          </div>
        </div>

        {/* DATA TABLE */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                <th className="p-5 pl-6 border-b border-slate-100">Company Details</th>
                <th className="p-5 border-b border-slate-100">Region</th>
                <th className="p-5 border-b border-slate-100">Admin</th>
                <th className="p-5 border-b border-slate-100">Farmers</th>
                <th className="p-5 border-b border-slate-100">Status</th>
                <th className="p-5 pr-6 border-b border-slate-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              {isLoading ? (
                [1,2,3,4,5].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-5 pl-6"><div className="h-5 bg-slate-200 rounded-md w-32"></div></td>
                    <td className="p-5"><div className="h-5 bg-slate-200 rounded-md w-20"></div></td>
                    <td className="p-5"><div className="h-5 bg-slate-200 rounded-md w-24"></div></td>
                    <td className="p-5"><div className="h-5 bg-slate-200 rounded-md w-16"></div></td>
                    <td className="p-5"><div className="h-6 bg-slate-200 rounded-full w-20"></div></td>
                    <td className="p-5 pr-6"><div className="h-5 bg-slate-200 rounded-md w-10 ml-auto"></div></td>
                  </tr>
                ))
              ) : paginatedCompanies.length > 0 ? (
                paginatedCompanies.map(company => (
                  <tr key={company.id} className="hover:bg-brand-50/30 transition-colors group">
                    <td className="p-5 pl-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-center text-brand-600 group-hover:scale-105 transition-transform">
                          <Building2 size={22} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-base">{company.name}</p>
                          <p className="text-xs font-semibold text-slate-400 tracking-wide">{company.code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-5 text-sm text-slate-600 font-medium">{company.region}</td>
                    <td className="p-5 text-sm text-slate-600 font-medium">{company.admin}</td>
                    <td className="p-5 text-sm font-bold text-slate-700">{company.farmers.toLocaleString()}</td>
                    <td className="p-5">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold border shadow-sm
                        ${company.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : ''}
                        ${company.status === 'Inactive' ? 'bg-slate-100 text-slate-700 border-slate-200' : ''}
                        ${company.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : ''}
                      `}>
                        {company.status}
                      </span>
                    </td>
                    <td className="p-5 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEditModal(company)} className="p-2 text-slate-400 hover:text-brand-600 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 rounded-xl transition-all" title="Edit">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => openDeleteModal(company)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 rounded-xl transition-all" title="Delete">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                        <Building size={32} className="text-slate-300" />
                      </div>
                      <p className="text-lg font-bold text-slate-800 mb-1">No companies found</p>
                      <p className="text-sm font-medium text-slate-500">We couldn't find any companies matching your filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {filteredCompanies.length > 0 && (
          <div className="p-5 px-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm font-medium text-slate-500 bg-slate-50/50">
            <span>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredCompanies.length)} of {filteredCompanies.length} entries</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-sm"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button 
                  key={idx}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`px-4 py-2 border rounded-xl font-bold transition-all shadow-sm ${
                    currentPage === idx + 1 
                    ? 'border-brand-500 bg-brand-50 text-brand-700' 
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-sm"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL - GLASSMORPHISM */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white/90 backdrop-blur-2xl rounded-[2rem] w-full max-w-lg shadow-2xl border border-white overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center p-8 border-b border-slate-100">
              <h3 className="text-2xl font-display font-bold text-slate-800">
                {modalMode === 'ADD' ? 'Add New Company' : 'Edit Company'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center text-slate-500 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 ml-1">Company Name</label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
                    className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 font-medium text-slate-800 transition-all shadow-sm" placeholder="e.g. Milky Way" />
              </div>
              
              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-sm font-bold text-slate-700 ml-1">Region</label>
                  <input type="text" required value={formData.region} onChange={e => setFormData({...formData, region: e.target.value})} 
                    className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 font-medium text-slate-800 transition-all shadow-sm" placeholder="e.g. Maharashtra" />
                </div>
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-sm font-bold text-slate-700 ml-1">Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} 
                    className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 font-bold text-slate-800 transition-all shadow-sm appearance-none">
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-5 py-4 bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-100 transition-all shadow-sm">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-5 py-4 bg-brand-600 text-white rounded-2xl font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-500/30 hover:-translate-y-0.5">
                  {modalMode === 'ADD' ? 'Create Company' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white/90 backdrop-blur-2xl rounded-[2rem] w-full max-w-sm shadow-2xl border border-white p-8 text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-red-50 border border-red-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <AlertTriangle size={36} className="text-red-500" />
            </div>
            <h3 className="text-2xl font-display font-bold text-slate-800 mb-2">Delete Company?</h3>
            <p className="text-slate-500 font-medium text-sm mb-8 leading-relaxed">
              Are you sure you want to delete <span className="font-bold text-slate-800">{selectedCompany?.name}</span>? This action cannot be undone and will remove all associated data.
            </p>
            <div className="flex gap-4">
              <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 px-4 py-3.5 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-100 transition-all shadow-sm">
                Cancel
              </button>
              <button onClick={handleDelete} className="flex-1 px-4 py-3.5 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-500/30 hover:-translate-y-0.5">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
