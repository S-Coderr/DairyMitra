import React, { useState } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import FarmerSearch from './FarmerSearch';

export default function PaymentForm({ endpoint = '/owner/farmer-payments', onSuccess }) {
  const [selectedFarmer, setSelectedFarmer] = useState(null);
  const [date, setDate] = useState('');
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState('Cash');
  const [proofFile, setProofFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFarmer || !date || !amount) {
      toast.error('Please fill required fields');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('farmerId', selectedFarmer.id);
      formData.append('paymentDate', date);
      formData.append('amount', amount);
      formData.append('paymentMode', mode);
      if (proofFile) formData.append('proof', proofFile);

      await api.post(endpoint, formData, { 
        headers: { 'Content-Type': 'multipart/form-data' } 
      });
      
      toast.success('Payment recorded successfully');
      
      // Reset form
      setSelectedFarmer(null);
      setDate('');
      setAmount('');
      setMode('Cash');
      setProofFile(null);
      if (onSuccess) onSuccess();

    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow max-w-lg">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Record Payment</h2>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Farmer *</label>
        {selectedFarmer ? (
          <div className="flex justify-between items-center bg-gray-100 p-2 rounded border">
            <span>{selectedFarmer.name} ({selectedFarmer.farmerCode})</span>
            <button type="button" className="text-red-500 text-sm" onClick={() => setSelectedFarmer(null)}>Change</button>
          </div>
        ) : (
          <FarmerSearch onSelect={setSelectedFarmer} />
        )}
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date *</label>
        <input 
          type="date" 
          value={date} 
          onChange={e => setDate(e.target.value)} 
          className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-indigo-500" 
          required 
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Amount (Rs) *</label>
        <input 
          type="number" 
          min="1"
          value={amount} 
          onChange={e => setAmount(e.target.value)} 
          className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-indigo-500" 
          required 
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
        <select 
          value={mode} 
          onChange={e => setMode(e.target.value)} 
          className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-indigo-500"
        >
          <option value="Cash">Cash</option>
          <option value="Bank Transfer">Bank Transfer</option>
          <option value="UPI">UPI</option>
        </select>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">Payment Proof (Image)</label>
        <input 
          type="file" 
          accept="image/*"
          onChange={e => setProofFile(e.target.files[0])} 
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" 
        />
      </div>

      <button 
        type="submit" 
        disabled={loading}
        className="w-full bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? 'Submitting...' : 'Record Payment'}
      </button>
    </form>
  );
}
