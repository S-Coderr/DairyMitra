import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { ownerApi } from '../../api/ownerApi';
import toast from 'react-hot-toast';
import { IndianRupee, Upload, Image as ImageIcon, Calendar, User } from 'lucide-react';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Payment Form State
  const [farmerId, setFarmerId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [proofFile, setProofFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch Farmers
  const { data: farmersData } = useQuery('ownerFarmers', async () => {
    try {
      const res = await ownerApi.getFarmers();
      return res.data?.data || [];
    } catch (err) {
      return [];
    }
  });

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await ownerApi.getFarmerPayments();
      setPayments(res.data?.data || []);
    } catch (err) {
      toast.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 5 * 1024 * 1024) {
      toast.error('File size should be less than 5MB');
      return;
    }
    setProofFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!farmerId || !amount) {
      toast.error('Please fill required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('farmerId', farmerId);
      formData.append('paymentDate', new Date().toISOString().split('T')[0]);
      formData.append('amount', amount);
      formData.append('paymentMode', paymentMode);
      if (proofFile) {
        formData.append('proof', proofFile);
      }

      await ownerApi.addFarmerPayment(formData);
      toast.success('Payment recorded successfully');
      
      // Reset form
      setFarmerId('');
      setAmount('');
      setPaymentMode('cash');
      setProofFile(null);
      document.getElementById('proof-upload').value = '';
      
      // Refresh list
      fetchPayments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Farmer Payments</h1>
        <p className="text-slate-500 mt-1">Record and manage payments made to your farmers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Record Payment Form */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white p-6 shadow-sm h-fit">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <IndianRupee size={20} className="text-brand-500" /> Record New Payment
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <User size={16} className="text-slate-400" /> Select Farmer <span className="text-red-500">*</span>
              </label>
              <select 
                value={farmerId} 
                onChange={e => setFarmerId(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              >
                <option value="">Select a farmer...</option>
                {farmersData?.map(f => (
                  <option key={f.id} value={f.id}>{f.name} ({f.farmerCode})</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <IndianRupee size={16} className="text-slate-400" /> Amount (₹) <span className="text-red-500">*</span>
              </label>
              <input 
                type="number" 
                min="1"
                step="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
                placeholder="Enter amount"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                Mode of Payment <span className="text-red-500">*</span>
              </label>
              <select 
                value={paymentMode} 
                onChange={e => setPaymentMode(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <ImageIcon size={16} className="text-slate-400" /> Payment Proof (Optional)
              </label>
              <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-4 hover:bg-slate-50 transition-colors text-center cursor-pointer">
                <input 
                  type="file" 
                  id="proof-upload"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center gap-2">
                  <Upload size={24} className="text-slate-400" />
                  <span className="text-sm text-slate-600">
                    {proofFile ? proofFile.name : 'Click to upload screenshot/receipt'}
                  </span>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting || !farmerId || !amount}
              className="w-full mt-4 py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-bold rounded-2xl shadow-lg shadow-brand-500/30 transition-all flex justify-center items-center gap-2"
            >
              {isSubmitting ? 'Recording...' : 'Record Payment'}
            </button>
          </form>
        </div>

        {/* Payments List */}
        <div className="lg:col-span-2 bg-white/80 backdrop-blur-xl rounded-3xl border border-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Calendar size={20} className="text-slate-400" /> Payment History
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-3 px-4 font-semibold text-slate-600">Date</th>
                  <th className="py-3 px-4 font-semibold text-slate-600">Farmer</th>
                  <th className="py-3 px-4 font-semibold text-slate-600">Mode</th>
                  <th className="py-3 px-4 font-semibold text-slate-600 text-right">Amount</th>
                  <th className="py-3 px-4 font-semibold text-slate-600 text-center">Proof</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5" className="py-8 text-center text-slate-500">Loading payments...</td></tr>
                ) : payments.length === 0 ? (
                  <tr><td colSpan="5" className="py-8 text-center text-slate-500">No payments recorded yet.</td></tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4 text-slate-700">{new Date(payment.paymentDate).toLocaleDateString()}</td>
                      <td className="py-3 px-4 font-medium text-slate-800">{payment.farmer?.name}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold uppercase tracking-wider">
                          {payment.paymentMode.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-600">₹{payment.amount.toFixed(2)}</td>
                      <td className="py-3 px-4 text-center">
                        {payment.proofUrl ? (
                          <a href={`http://localhost:8080/uploads/${payment.proofUrl}`} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline text-sm font-medium">View</a>
                        ) : (
                          <span className="text-slate-400 text-sm">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
