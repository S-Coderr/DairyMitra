import React from 'react';
import Modal from './Modal';

export default function PriceInfoModal({ isOpen, onClose, priceDetails }) {
  if (!priceDetails) return null;

  return (
    <Modal isOpen={isOpen} onRequestClose={onClose} title="Price Information">
      <div className="space-y-4">
        <p className="text-gray-600 bg-blue-50 p-3 rounded text-sm border border-blue-100">
          This amount was calculated using the following price:
        </p>
        
        <table className="w-full text-left border-collapse border rounded shadow-sm">
          <tbody>
            <tr className="border-b">
              <th className="p-2 bg-gray-50 text-gray-700 font-medium">Cattle Type</th>
              <td className="p-2">{priceDetails.cattleType || 'N/A'}</td>
            </tr>
            <tr className="border-b">
              <th className="p-2 bg-gray-50 text-gray-700 font-medium">Fat Price/kg</th>
              <td className="p-2">Rs. {priceDetails.fatPrice || 'N/A'}</td>
            </tr>
            <tr className="border-b">
              <th className="p-2 bg-gray-50 text-gray-700 font-medium">SNF Price/kg</th>
              <td className="p-2">Rs. {priceDetails.snfPrice || 'N/A'}</td>
            </tr>
            <tr className="border-b">
              <th className="p-2 bg-gray-50 text-gray-700 font-medium">Price Valid From</th>
              <td className="p-2 text-sm text-gray-600">{priceDetails.effectiveFrom || 'N/A'}</td>
            </tr>
            <tr>
              <th className="p-2 bg-gray-50 text-gray-700 font-medium">Price Valid To</th>
              <td className="p-2 text-sm text-gray-600">{priceDetails.effectiveTo || 'Present'}</td>
            </tr>
          </tbody>
        </table>
        
        <div className="pt-4 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
