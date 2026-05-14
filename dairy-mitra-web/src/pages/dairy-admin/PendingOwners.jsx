import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { adminApi } from '../../api/adminApi';
import { UserCheck, Search, CheckCircle, XCircle, MapPin, Phone, Mail, FileText, X, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PendingOwners() {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [owners, setOwners] = useState([]);

  // API call
  const { data: pendingResponse, isLoading, refetch } = useQuery('pendingOwners', async () => {
    try {
      const res = await adminApi.getPendingOwners();
      if (res.data && res.data.data) {
        return res.data.data.map(owner => ({
          id: owner.id,
          name: owner.name,
          email: owner.email,
          phone: owner.phone,
          location: owner.city && owner.state ? `${owner.city}, ${owner.state}` : (owner.city || owner.state || 'N/A'),
          collectionCenter: owner.company ? owner.company.name : 'Unknown',
          appliedOn: owner.registeredAt ? new Date(owner.registeredAt).toLocaleDateString() : 'N/A'
        }));
      }
      return [];
    } catch (err) {
      console.error(err);
      toast.error('Failed to load pending owners');
      return [];
    }
  });

  React.useEffect(() => {
    if (pendingResponse) {
      setOwners(pendingResponse);
    }
  }, [pendingResponse]);

  const handleApprove = async (id) => {
    try {
      await adminApi.approveOwner(id, {});
      toast.success('Dairy Owner approved successfully!');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve owner');
    }
  };

  const openRejectModal = (owner) => {
    setSelectedOwner(owner);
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
      await adminApi.rejectOwner(selectedOwner.id, { reason: rejectReason });
      toast.success(`Owner request rejected. Reason: ${rejectReason}`);
      setIsRejectModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject owner');
    }
  };
  
  const filteredOwners = owners.filter(owner => 
    owner.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    owner.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 ">Pending Dairy Owners</h2>
          <p className="text-gray-500  mt-1">Review and approve new Dairy Owners for your company</p>
        </div>
      </div>

      <div className="bg-white  rounded-2xl shadow-sm border border-gray-100  overflow-hidden">
        <div className="p-4 border-b border-gray-100  bg-gray-50/50 ">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by owner name or location..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white  border border-gray-200  rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-900 "
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1,2].map(i => (
              <div key={i} className="animate-pulse flex border border-gray-100  rounded-xl p-4 gap-4">
                <div className="w-12 h-12 bg-gray-200  rounded-full shrink-0"></div>
                <div className="flex-1 space-y-3 py-1">
                  <div className="h-4 bg-gray-200  rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200  rounded w-1/2"></div>
                  <div className="h-8 bg-gray-200  rounded w-full mt-4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredOwners.length > 0 ? (
          <div className="p-6 grid grid-cols-1 xl:grid-cols-2 gap-6 bg-gray-50/30 ">
            {filteredOwners.map(owner => (
              <div key={owner.id} className="bg-white  rounded-xl border border-gray-200  shadow-sm hover:border-indigo-300 :border-indigo-700 transition-all group overflow-hidden">
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-indigo-50  flex items-center justify-center text-indigo-600  border border-indigo-100  text-xl font-bold">
                        {owner.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900  group-hover:text-indigo-600 :text-indigo-400 transition-colors">{owner.name}</h3>
                        <p className="text-sm font-medium text-gray-500  flex items-center gap-1 mt-0.5">
                          <FileText size={14} /> Center: {owner.collectionCenter}
                        </p>
                      </div>
                    </div>
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2.5 py-1 rounded-full border border-yellow-200">
                      Pending Approval
                    </span>
                  </div>
                  
                  <div className="mt-5 grid grid-cols-2 gap-y-3 gap-x-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 ">
                      <Mail size={16} className="text-gray-400" />
                      <span className="truncate">{owner.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 ">
                      <Phone size={16} className="text-gray-400" />
                      <span>{owner.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 ">
                      <MapPin size={16} className="text-gray-400" />
                      <span>{owner.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 ">
                      <UserCheck size={16} className="text-gray-400" />
                      <span>Applied: {owner.appliedOn}</span>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-gray-100  bg-gray-50  p-4 flex gap-3">
                  <button 
                    onClick={() => openRejectModal(owner)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-4 border border-gray-200  rounded-lg text-sm font-semibold text-gray-700  bg-white  hover:bg-red-50 hover:text-red-600 hover:border-red-200 :bg-red-900/20 :text-red-400 :border-red-800 transition-colors"
                  >
                    <XCircle size={18} />
                    Reject
                  </button>
                  <button 
                    onClick={() => handleApprove(owner.id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-4 border border-transparent rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
                  >
                    <CheckCircle size={18} />
                    Approve Owner
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-green-50  rounded-full flex items-center justify-center mb-4">
              <CheckCircle size={40} className="text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900  mb-2">All Caught Up!</h3>
            <p className="text-gray-500  max-w-sm">
              There are no pending owner approvals at the moment.
            </p>
          </div>
        )}
      </div>

      {/* REJECTION MODAL */}
      {isRejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white  rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 ">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100  rounded-full flex items-center justify-center">
                  <AlertTriangle size={20} className="text-red-600 " />
                </div>
                <h3 className="text-xl font-bold text-gray-900 ">Reject Owner</h3>
              </div>
              <button onClick={() => setIsRejectModalOpen(false)} className="text-gray-400 hover:text-gray-500 :text-gray-300">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleReject} className="p-6 space-y-4">
              <p className="text-sm text-gray-600 ">
                You are about to reject the application for <span className="font-bold text-gray-900 ">{selectedOwner?.name}</span>. This action will notify the user.
              </p>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 ">Reason for Rejection <span className="text-red-500">*</span></label>
                <textarea 
                  required
                  rows="4"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="E.g., Missing valid location proof or identity documents..."
                  className="w-full px-4 py-3 bg-gray-50  border border-gray-200  rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500  resize-none"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setIsRejectModalOpen(false)} className="flex-1 px-4 py-2.5 border border-gray-200  text-gray-700  rounded-xl font-medium hover:bg-gray-50 :bg-gray-800 transition-colors">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors shadow-sm">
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
