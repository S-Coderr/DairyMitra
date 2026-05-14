import React, { useState } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

export default function ExportButton({ endpoint, activeFilters, fileName = 'report.csv' }) {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const response = await api.get(endpoint, { 
        params: activeFilters, 
        responseType: 'blob' 
      });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a'); 
      a.href = url; 
      a.download = fileName; 
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Export successful');
    } catch (err) {
      console.error('Export failed', err);
      toast.error('Export failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleExport}
      disabled={loading}
      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
    >
      {loading ? 'Exporting...' : 'Export CSV'}
    </button>
  );
}
