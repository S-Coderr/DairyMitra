import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { UserCheck, Search, CheckCircle, XCircle, MapPin, Phone, Mail, Building, X, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { superAdminApi } from '../../api/superAdminApi';

export default function PendingAdmins() {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [admins, setAdmins] = useState([]);

  // API call
  const { data: adminsResponse, isLoading, refetch } = useQuery('pendingAdmins', async () => {
    try {
      const res = await superAdminApi.getPendingAdmins();
      if (res.data && res.data.data) {
        return res.data.data.map(admin => ({
          id: admin.id,
          name: admin.name,
          companyName: admin.company ? admin.company.name : admin.dairyName || 'Unknown',
          email: admin.email || 'N/A',
          phone: admin.phone || 'N/A',
          location: admin.state && admin.city ? `${admin.city}, ${admin.state}` : (admin.state || admin.city || 'N/A'),
          appliedOn: admin.registeredAt ? new Date(admin.registeredAt).toLocaleDateString() : 'Unknown'
        }));
      }
      return [];
    } catch (err) {
      console.error(err);
      toast.error('Failed to load pending admins');
      return [];
    }
  });

  React.useEffect(() => {
    if (adminsResponse) {
      setAdmins(adminsResponse);
    }
  }, [adminsResponse]);

  const handleApprove = async (id) => {
    try {
      await superAdminApi.approveAdmin(id, {});
      toast.success('Admin request approved successfully!');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve admin');
    }
  };

  const openRejectModal = (admin) => {
    setSelectedAdmin(admin);
    setRejectReason('');
    setIsRejectModalOpen(true);
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection.');
      return;
    }
    try {
      await superAdminApi.rejectAdmin(selectedAdmin.id, { reason: rejectReason });
      toast.success(`Admin request rejected. Reason: ${rejectReason}`);
      setIsRejectModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject admin');
    }
  };
  
  const filteredAdmins = admins.filter(admin => 
    admin.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    admin.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700 relative z-10">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/70 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-lg shadow-slate-200/50">
        <div>
          <h2 className="text-3xl font-display font-extrabold text-slate-800 tracking-tight drop-shadow-sm">Pending Approvals</h2>
          <p className="text-slate-600 font-medium mt-1">Review and approve new Dairy Company Admin registrations</p>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-xl shadow-slate-200/40 border border-white overflow-hidden">
        
        {/* FILTER BAR */}
        <div className="p-6 border-b border-slate-100/50 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/30">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by admin or company name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all text-slate-800 font-medium placeholder-slate-400"
            />
          </div>
        </div>

        {/* DATA CONTAINER */}
        <div className="p-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1,2,3].map(i => (
                <div key={i} className="animate-pulse bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
                  <div className="flex gap-4">
                    <div className="w-14 h-14 bg-slate-200 rounded-2xl shrink-0"></div>
                    <div className="flex-1 space-y-3 py-1">
                      <div className="h-5 bg-slate-200 rounded-md w-3/4"></div>
                      <div className="h-4 bg-slate-200 rounded-md w-1/2"></div>
                      <div className="h-10 bg-slate-200 rounded-xl w-full mt-6"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredAdmins.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredAdmins.map(admin => (
                <div key={admin.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-brand-500/10 hover:border-brand-200 transition-all duration-300 group overflow-hidden flex flex-col">
                  
                  <div className="p-6 flex-1">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600 text-xl font-bold border border-brand-100 shadow-sm group-hover:scale-105 transition-transform">
                          {admin.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-slate-800 group-hover:text-brand-600 transition-colors leading-tight">{admin.name}</h3>
                          <p className="text-sm font-semibold text-slate-500 flex items-center gap-1 mt-1">
                            <Building size={14} className="text-slate-400" /> {admin.companyName}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3 bg-slate-50/50 rounded-2xl p-4 border border-slate-50">
                      <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0 border border-slate-100"><Mail size={14} className="text-brand-500" /></div>
                        <span className="truncate">{admin.email}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0 border border-slate-100"><Phone size={14} className="text-brand-500" /></div>
                        <span>{admin.phone}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0 border border-slate-100"><MapPin size={14} className="text-brand-500" /></div>
                        <span>{admin.location}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="border-t border-slate-100 p-4 flex gap-3 bg-slate-50/30">
                    <button 
                      onClick={() => openRejectModal(admin)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 px-4 border-2 border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all"
                    >
                      <XCircle size={18} />
                      Reject
                    </button>
                    <button 
                      onClick={() => handleApprove(admin.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 px-4 border-2 border-transparent rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 hover:-translate-y-0.5 transition-all"
                    >
                      <CheckCircle size={18} />
                      Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-emerald-50 rounded-[2rem] flex items-center justify-center mb-6 border border-emerald-100 shadow-inner">
                <CheckCircle size={48} className="text-emerald-500" />
              </div>
              <h3 className="text-2xl font-display font-bold text-slate-800 mb-2">All Caught Up!</h3>
              <p className="text-slate-500 font-medium max-w-sm">
                There are no pending admin approvals at the moment. You've reviewed all requests.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* REJECTION MODAL */}
      {isRejectModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white/90 backdrop-blur-2xl rounded-[2rem] w-full max-w-md shadow-2xl overflow-hidden border border-white animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center p-8 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-50 border border-red-100 rounded-2xl flex items-center justify-center shadow-sm">
                  <AlertTriangle size={24} className="text-red-500" />
                </div>
                <h3 className="text-2xl font-display font-bold text-slate-800">Reject Admin</h3>
              </div>
              <button onClick={() => setIsRejectModalOpen(false)} className="w-10 h-10 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center text-slate-500 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleReject} className="p-8 space-y-6">
              <p className="text-sm font-medium text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                You are about to reject the application for <span className="font-bold text-slate-800">{selectedAdmin?.name}</span> ({selectedAdmin?.companyName}). This action will immediately notify the user.
              </p>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 ml-1">Reason for Rejection <span className="text-red-500">*</span></label>
                <textarea 
                  required
                  rows="4"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="E.g., Missing valid company registration documents..."
                  className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-red-500/10 focus:border-red-500 text-slate-800 font-medium resize-none shadow-sm transition-all"
                />
              </div>

              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setIsRejectModalOpen(false)} className="flex-1 px-5 py-4 bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-100 transition-all shadow-sm">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-5 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-500/30 hover:-translate-y-0.5">
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
