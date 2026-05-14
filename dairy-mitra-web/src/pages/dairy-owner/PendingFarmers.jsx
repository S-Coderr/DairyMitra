import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { ownerApi } from '../../api/ownerApi';
import { UserCheck, Search, CheckCircle, XCircle, MapPin, Phone, User, Tractor, X, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PendingFarmers() {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [selectedFarmer, setSelectedFarmer] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [farmers, setFarmers] = useState([]);

  // API call
  const { data: pendingResponse, isLoading, refetch } = useQuery('pendingFarmers', async () => {
    try {
      const res = await ownerApi.getPendingFarmers();
      if (res.data && res.data.data) {
        return res.data.data.map(farmer => ({
          id: farmer.id,
          name: farmer.name,
          phone: farmer.phone,
          location: farmer.city && farmer.state ? `${farmer.city}, ${farmer.state}` : (farmer.city || farmer.state || 'N/A'),
          cattleType: 'Pending info', // Not currently captured in registration, can be added later
          appliedOn: farmer.registeredAt ? new Date(farmer.registeredAt).toLocaleDateString() : 'N/A'
        }));
      }
      return [];
    } catch (err) {
      console.error(err);
      toast.error('Failed to load pending farmers');
      return [];
    }
  });

  React.useEffect(() => {
    if (pendingResponse) {
      setFarmers(pendingResponse);
    }
  }, [pendingResponse]);

  const handleApprove = async (id) => {
    try {
      await ownerApi.approveFarmer(id, {});
      toast.success('Farmer approved successfully!');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve farmer');
    }
  };

  const openRejectModal = (farmer) => {
    setSelectedFarmer(farmer);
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
      await ownerApi.rejectFarmer(selectedFarmer.id, { reason: rejectReason });
      toast.success(`Farmer request rejected. Reason: ${rejectReason}`);
      setIsRejectModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject farmer');
    }
  };
  
  const filteredFarmers = farmers.filter(farmer => 
    farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    farmer.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 ">Pending Farmers</h2>
          <p className="text-gray-500  mt-1">Review and approve new Farmers for your center</p>
        </div>
      </div>

      <div className="bg-white  rounded-2xl shadow-sm border border-gray-100  overflow-hidden">
        <div className="p-4 border-b border-gray-100  bg-gray-50/50 ">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by farmer name or village..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white  border border-gray-200  rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-900 "
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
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
        ) : filteredFarmers.length > 0 ? (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 bg-gray-50/30 ">
            {filteredFarmers.map(farmer => (
              <div key={farmer.id} className="bg-white  rounded-xl border border-gray-200  shadow-sm hover:border-indigo-300 :border-indigo-700 transition-all group overflow-hidden flex flex-col">
                <div className="p-5 flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-indigo-50  flex items-center justify-center text-indigo-600  border border-indigo-100 ">
                        <User size={24} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900  group-hover:text-indigo-600 :text-indigo-400 transition-colors leading-tight">{farmer.name}</h3>
                        <span className="inline-block mt-1 bg-yellow-100 text-yellow-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-yellow-200 uppercase tracking-wider">
                          Pending
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-gray-600 ">
                      <Phone size={16} className="text-gray-400 shrink-0" />
                      <span>{farmer.phone}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-600 ">
                      <MapPin size={16} className="text-gray-400 shrink-0" />
                      <span>{farmer.location}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-600 ">
                      <Tractor size={16} className="text-gray-400 shrink-0" />
                      <span>{farmer.cattleType}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-600 ">
                      <UserCheck size={16} className="text-gray-400 shrink-0" />
                      <span>Applied: {farmer.appliedOn}</span>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-gray-100  bg-gray-50  p-4 flex gap-2">
                  <button 
                    onClick={() => openRejectModal(farmer)}
                    className="flex-1 flex items-center justify-center py-2 px-2 border border-gray-200  rounded-lg text-sm font-semibold text-gray-700  bg-white  hover:bg-red-50 hover:text-red-600 hover:border-red-200 :bg-red-900/20 :text-red-400 :border-red-800 transition-colors"
                  >
                    Reject
                  </button>
                  <button 
                    onClick={() => handleApprove(farmer.id)}
                    className="flex-1 flex items-center justify-center py-2 px-2 border border-transparent rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
                  >
                    Approve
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
            <h3 className="text-xl font-bold text-gray-900  mb-2">No Pending Farmers</h3>
            <p className="text-gray-500  max-w-sm">
              All farmer applications have been reviewed. Good job!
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
                <h3 className="text-xl font-bold text-gray-900 ">Reject Farmer</h3>
              </div>
              <button onClick={() => setIsRejectModalOpen(false)} className="text-gray-400 hover:text-gray-500 :text-gray-300">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleReject} className="p-6 space-y-4">
              <p className="text-sm text-gray-600 ">
                You are about to reject the application for <span className="font-bold text-gray-900 ">{selectedFarmer?.name}</span>. This action will notify the user via SMS.
              </p>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 ">Reason for Rejection <span className="text-red-500">*</span></label>
                <textarea 
                  required
                  rows="4"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="E.g., Bank details incorrect, not from our collection zone..."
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
