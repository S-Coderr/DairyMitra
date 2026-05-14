import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { adminApi } from '../../api/adminApi';
import { Users, ChevronDown, ChevronRight, User, Building, MapPin } from 'lucide-react';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function Network() {
  const [expandedOwnerId, setExpandedOwnerId] = useState(null);

  const { data, isLoading } = useQuery('ownersWithFarmers', () => 
    adminApi.getOwnersWithFarmers().then(res => res.data)
  );

  const toggleExpand = (ownerId) => {
    setExpandedOwnerId(expandedOwnerId === ownerId ? null : ownerId);
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-display font-bold text-slate-800">Operational Network</h1>
        <p className="text-slate-500">View all dairy owners and their connected farmers across your company.</p>
      </div>

      <div className="grid gap-4">
        {data?.data?.map((owner) => (
          <div key={owner.ownerId} className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
            <div 
              className="p-5 flex items-center justify-between cursor-pointer group"
              onClick={() => toggleExpand(owner.ownerId)}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600 border border-brand-100 group-hover:scale-105 transition-transform">
                  <Building size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">{owner.ownerName}</h3>
                  <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                    <span className="flex items-center gap-1"><span className="text-brand-500">CODE:</span> {owner.ownerCode}</span>
                    <span className="flex items-center gap-1"><span className="text-brand-500">DAIRY:</span> {owner.dairyName}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-slate-700">{owner.farmers?.length || 0} Farmers</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Active Supply</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-brand-50 group-hover:text-brand-600 transition-colors">
                  {expandedOwnerId === owner.ownerId ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                </div>
              </div>
            </div>

            {expandedOwnerId === owner.ownerId && (
              <div className="px-5 pb-6 pt-2 border-t border-slate-100 animate-in slide-in-from-top-2 duration-300">
                <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100">
                  <div className="flex items-center gap-2 mb-4 px-2">
                    <Users size={16} className="text-brand-600" />
                    <h4 className="text-sm font-bold text-slate-700">Associated Farmers</h4>
                  </div>
                  
                  {owner.farmers && owner.farmers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {owner.farmers.map((farmer) => (
                        <div key={farmer.farmerId} className="bg-white p-3 rounded-xl border border-slate-200 flex items-center gap-3 shadow-sm hover:border-brand-200 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 border border-teal-100">
                            <User size={16} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">{farmer.name}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{farmer.farmerCode}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 bg-white rounded-xl border border-dashed border-slate-200">
                      <p className="text-sm text-slate-400 italic">No farmers registered under this owner yet.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {(!data?.data || data.data.length === 0) && (
          <div className="text-center py-20 bg-white/50 backdrop-blur-md rounded-3xl border border-dashed border-slate-300">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto mb-4">
              <Users size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Operational Owners</h3>
            <p className="text-slate-500 max-w-xs mx-auto mt-1">Once owners are approved and operational, they will appear here along with their farmers.</p>
          </div>
        )}
      </div>
    </div>
  );
}
