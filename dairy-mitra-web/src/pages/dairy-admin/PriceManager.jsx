import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { adminApi } from '../../api/adminApi';
import toast from 'react-hot-toast';
import Modal from '../../components/common/Modal';

export default function PriceManager() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    cattleType: 'cow',
    fatPrice: '',
    snfPrice: ''
  });

  const { data, isLoading } = useQuery('adminPrices', () => adminApi.getPrices().then(res => res.data));

  const addPriceMutation = useMutation((newPrice) => adminApi.setPrice(newPrice), {
    onSuccess: () => {
      queryClient.invalidateQueries('adminPrices');
      toast.success('Price updated successfully');
      setIsModalOpen(false);
      setFormData({ cattleType: 'cow', fatPrice: '', snfPrice: '' });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to set price');
      setIsModalOpen(false);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.fatPrice || !formData.snfPrice) {
      toast.error('Please enter all prices');
      return;
    }
    setIsModalOpen(true); // Open confirmation modal instead of submitting directly
  };

  const confirmSubmit = () => {
    addPriceMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Price Management</h2>
      </div>

      <div className="bg-white p-6 rounded shadow max-w-2xl">
        <h3 className="text-lg font-semibold mb-4 border-b pb-2">Set New Price</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Cattle Type</label>
              <select 
                value={formData.cattleType}
                onChange={e => setFormData({...formData, cattleType: e.target.value})}
                className="w-full border border-gray-300 rounded p-2"
              >
                <option value="cow">Cow</option>
                <option value="buffalo">Buffalo</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Fat Price/kg (Rs)</label>
              <input 
                type="number" step="0.01" min="0" required
                value={formData.fatPrice}
                onChange={e => setFormData({...formData, fatPrice: e.target.value})}
                className="w-full border border-gray-300 rounded p-2"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">SNF Price/kg (Rs)</label>
              <input 
                type="number" step="0.01" min="0" required
                value={formData.snfPrice}
                onChange={e => setFormData({...formData, snfPrice: e.target.value})}
                className="w-full border border-gray-300 rounded p-2"
              />
            </div>
          </div>
          <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700">
            Save New Price
          </button>
        </form>
      </div>

      <div className="bg-white rounded shadow overflow-hidden">
        <h3 className="text-lg font-semibold p-4 border-b">Price History</h3>
        {isLoading ? (
          <div className="p-4 text-gray-500">Loading history...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-700 border-b">
                  <th className="p-3">Cattle Type</th>
                  <th className="p-3">Fat Price</th>
                  <th className="p-3">SNF Price</th>
                  <th className="p-3">Valid From</th>
                  <th className="p-3">Valid To</th>
                </tr>
              </thead>
              <tbody>
                {data?.data?.map((price, idx) => (
                  <tr key={idx} className="border-b hover:bg-gray-50">
                    <td className="p-3">{price.cattleType}</td>
                    <td className="p-3">Rs. {price.fatPricePerKg}</td>
                    <td className="p-3">Rs. {price.snfPricePerKg}</td>
                    <td className="p-3">{price.effectiveFrom}</td>
                    <td className="p-3 text-gray-500">{price.effectiveTo || 'Present'}</td>
                  </tr>
                ))}
                {(!data?.data || data.data.length === 0) && (
                  <tr>
                    <td colSpan="5" className="p-4 text-center text-gray-500">No price history available</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onRequestClose={() => setIsModalOpen(false)} title="Confirm Price Change">
        <div className="space-y-4 text-gray-700">
          <p className="bg-yellow-50 text-yellow-800 p-3 rounded border border-yellow-200">
            <strong>Warning:</strong> Once saved, this price cannot be edited. Current price will be replaced from now.
          </p>
          <ul className="list-disc pl-5">
            <li><strong>Cattle:</strong> {formData.cattleType}</li>
            <li><strong>Fat Price:</strong> Rs. {formData.fatPrice}</li>
            <li><strong>SNF Price:</strong> Rs. {formData.snfPrice}</li>
          </ul>
          <div className="flex gap-3 justify-end pt-4 border-t">
            <button 
              onClick={() => setIsModalOpen(false)} 
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
            <button 
              onClick={confirmSubmit}
              disabled={addPriceMutation.isLoading}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              {addPriceMutation.isLoading ? 'Saving...' : 'Confirm'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
