import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

export default function FarmerSearch({ onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (query.length < 1) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      api.get(`/owner/farmers/search?q=${query}`).then(r => setResults(r.data.farmers || []));
    }, 400); // 400ms debounce
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="relative">
      <input 
        className="w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-indigo-500"
        placeholder="Search farmer by name or code..."
        value={query} 
        onChange={e => setQuery(e.target.value)} 
      />
      {results.length > 0 && (
        <div className="absolute z-10 w-full bg-white border border-gray-200 mt-1 rounded shadow-lg max-h-60 overflow-y-auto">
          {results.map(f => (
            <div 
              key={f.id}
              className="p-2 hover:bg-indigo-50 cursor-pointer border-b last:border-b-0"
              onClick={() => {
                onSelect(f);
                setQuery('');
                setResults([]);
              }}
            >
              <div className="font-semibold text-gray-800">{f.name}</div>
              <div className="text-xs text-gray-500">Code: {f.farmerCode}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
