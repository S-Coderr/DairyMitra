import React, { useState } from 'react';
import FarmerSearch from './FarmerSearch';

export default function FilterBar({ config, onFilterChange }) {
  const [filters, setFilters] = useState({});

  const handleChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    // If empty value, remove key
    if (value === '' || value === null || value === undefined) {
      delete newFilters[key];
    }
    setFilters(newFilters);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilterChange(filters);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow-sm border mb-4 flex flex-wrap items-end gap-4">
      {config.map((field) => (
        <div key={field.key} className="flex flex-col flex-1 min-w-[200px]">
          <label className="text-sm font-medium text-gray-700 mb-1">{field.label}</label>
          
          {field.type === 'select' && (
            <select
              className="border border-gray-300 rounded p-2 focus:outline-none focus:border-indigo-500"
              value={filters[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
            >
              <option value="">Select...</option>
              {field.options.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          )}

          {(field.type === 'date' || field.type === 'month') && (
            <input
              type={field.type}
              className="border border-gray-300 rounded p-2 focus:outline-none focus:border-indigo-500"
              value={filters[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
            />
          )}

          {field.type === 'search' && field.key === 'farmerId' && (
            <FarmerSearch onSelect={(farmer) => handleChange(field.key, farmer.id)} />
          )}
        </div>
      ))}
      <button 
        type="submit"
        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 h-10"
      >
        Apply Filters
      </button>
      <button 
        type="button"
        className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300 h-10"
        onClick={() => { setFilters({}); onFilterChange({}); }}
      >
        Clear
      </button>
    </form>
  );
}
