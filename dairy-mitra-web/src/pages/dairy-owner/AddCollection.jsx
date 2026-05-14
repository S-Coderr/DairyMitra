import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { ownerApi } from '../../api/ownerApi';
import { Search, Calculator, Droplet, Calendar, CheckCircle, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AddCollection() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFarmer, setSelectedFarmer] = useState(null);
  
  // Form State
  const [milkType, setMilkType] = useState('COW'); // COW or BUFFALO
  const [shift, setShift] = useState('MORNING'); // MORNING or EVENING
  const [quantity, setQuantity] = useState('');
  const [fat, setFat] = useState('');
  const [snf, setSnf] = useState('');
  const [calculatedAmount, setCalculatedAmount] = useState(0);

  // Real Farmers List
  const { data: farmersData } = useQuery('ownerFarmers', async () => {
    try {
      const res = await ownerApi.getFarmers();
      if (res.data?.data) {
        return res.data.data.map(f => ({
          id: f.id,
          name: f.name,
          phone: f.phone,
          code: f.farmerCode || 'N/A'
        }));
      }
      return [];
    } catch (err) {
      console.error(err);
      return [];
    }
  });

  const farmersList = farmersData || [];

  // Auto-complete suggestions
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    if (searchTerm.length > 0 && !selectedFarmer) {
      setSuggestions(farmersList.filter(f => 
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        f.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.phone.includes(searchTerm)
      ));
    } else {
      setSuggestions([]);
    }
  }, [searchTerm, selectedFarmer]);

  // Price Calculation Logic
  useEffect(() => {
    if (quantity && fat && snf) {
      // Mock calculation formula: Base rate * FAT + SNF factor
      const baseRate = milkType === 'COW' ? 30 : 45;
      const fatMultiplier = parseFloat(fat) * 1.5;
      const snfMultiplier = parseFloat(snf) * 0.5;
      const ratePerLiter = baseRate + fatMultiplier + snfMultiplier;
      setCalculatedAmount(parseFloat(quantity) * ratePerLiter);
    } else {
      setCalculatedAmount(0);
    }
  }, [quantity, fat, snf, milkType]);

  const selectFarmer = (farmer) => {
    setSelectedFarmer(farmer);
    setSearchTerm(`${farmer.name} (${farmer.code})`);
    setSuggestions([]);
  };

  const clearFarmer = () => {
    setSelectedFarmer(null);
    setSearchTerm('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFarmer) {
      toast.error('Please select a farmer first');
      return;
    }
    if (!quantity || !fat || !snf) {
      toast.error('Please fill all required metrics');
      return;
    }
    
    try {
      const payload = {
        farmerId: selectedFarmer.id,
        collectionDate: new Date().toLocaleDateString('sv-SE'), // Returns YYYY-MM-DD in local time
        session: shift.toLowerCase(),
        entries: [
          {
            cattleType: milkType.toLowerCase(),
            quantityLiters: parseFloat(quantity),
            fat: parseFloat(fat),
            snf: parseFloat(snf)
          }
        ]
      };
      
      const res = await ownerApi.addMilkCollection(payload);
      const totalAmount = res.data?.totalAmount || calculatedAmount;
      toast.success(`Entry Saved: ₹${totalAmount.toFixed(2)} for ${selectedFarmer.name}`);
      
      // Reset form for next entry
      clearFarmer();
      setQuantity('');
      setFat('');
      setSnf('');
      setCalculatedAmount(0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save collection entry');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 ">Milk Collection Entry</h2>
        <p className="text-gray-500  mt-1">Record daily milk deposits from farmers</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT FORM */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white  rounded-2xl shadow-sm border border-gray-100  overflow-hidden">
            <div className="p-6 border-b border-gray-100  bg-gray-50/50 ">
              <h3 className="text-lg font-bold text-gray-900  flex items-center gap-2">
                <Droplet className="text-blue-500" /> New Collection Record
              </h3>
            </div>
            
            <div className="p-6 space-y-6">
              
              {/* Farmer Search */}
              <div className="space-y-2 relative">
                <label className="text-sm font-semibold text-gray-700 ">Farmer Search <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search by Name, Code, or Phone number..." 
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      if (selectedFarmer) setSelectedFarmer(null);
                    }}
                    disabled={!!selectedFarmer}
                    className="w-full pl-10 pr-10 py-3 bg-gray-50  border border-gray-200  rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500  disabled:opacity-70 disabled:bg-gray-100 :bg-gray-800"
                  />
                  {selectedFarmer && (
                    <button type="button" onClick={clearFarmer} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 :text-gray-300">
                      <X size={18} />
                    </button>
                  )}
                </div>

                {/* Auto-complete Dropdown */}
                {suggestions.length > 0 && !selectedFarmer && (
                  <div className="absolute z-10 w-full mt-1 bg-white  border border-gray-200  rounded-xl shadow-lg max-h-60 overflow-auto">
                    {suggestions.map(farmer => (
                      <div 
                        key={farmer.id} 
                        onClick={() => selectFarmer(farmer)}
                        className="px-4 py-3 hover:bg-indigo-50 :bg-indigo-900/30 cursor-pointer flex justify-between items-center transition-colors border-b border-gray-100  last:border-0"
                      >
                        <div>
                          <p className="font-semibold text-gray-900 ">{farmer.name}</p>
                          <p className="text-xs text-gray-500">{farmer.phone}</p>
                        </div>
                        <span className="bg-indigo-100  text-indigo-700  text-xs font-bold px-2 py-1 rounded-md">
                          {farmer.code}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Milk Type & Shift */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 ">Milk Type</label>
                  <div className="flex bg-gray-100  p-1 rounded-xl">
                    <button type="button" onClick={() => setMilkType('COW')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${milkType === 'COW' ? 'bg-white  text-indigo-600  shadow-sm' : 'text-gray-500 hover:text-gray-700 :text-gray-300'}`}>
                      Cow
                    </button>
                    <button type="button" onClick={() => setMilkType('BUFFALO')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${milkType === 'BUFFALO' ? 'bg-white  text-indigo-600  shadow-sm' : 'text-gray-500 hover:text-gray-700 :text-gray-300'}`}>
                      Buffalo
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 ">Shift</label>
                  <div className="flex bg-gray-100  p-1 rounded-xl">
                    <button type="button" onClick={() => setShift('MORNING')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${shift === 'MORNING' ? 'bg-white  text-yellow-600  shadow-sm' : 'text-gray-500 hover:text-gray-700 :text-gray-300'}`}>
                      Morning
                    </button>
                    <button type="button" onClick={() => setShift('EVENING')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${shift === 'EVENING' ? 'bg-white  text-indigo-600  shadow-sm' : 'text-gray-500 hover:text-gray-700 :text-gray-300'}`}>
                      Evening
                    </button>
                  </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 ">Quantity (Liters) <span className="text-red-500">*</span></label>
                  <input type="number" step="0.1" required value={quantity} onChange={e => setQuantity(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50  border border-gray-200  rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500  font-mono text-lg" placeholder="0.0" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 ">FAT (%) <span className="text-red-500">*</span></label>
                  <input type="number" step="0.1" required value={fat} onChange={e => setFat(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50  border border-gray-200  rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500  font-mono text-lg" placeholder="0.0" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 ">SNF (%) <span className="text-red-500">*</span></label>
                  <input type="number" step="0.1" required value={snf} onChange={e => setSnf(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50  border border-gray-200  rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500  font-mono text-lg" placeholder="0.0" />
                </div>
              </div>

            </div>

            <div className="p-6 border-t border-gray-100  bg-gray-50  flex justify-between items-center">
              <button type="button" onClick={() => {clearFarmer(); setQuantity(''); setFat(''); setSnf('');}} className="px-6 py-2.5 text-gray-600  font-medium hover:bg-gray-200 :bg-gray-700 rounded-xl transition-colors">
                Clear Form
              </button>
              <button type="submit" disabled={!selectedFarmer || !quantity || !fat || !snf} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold transition-colors shadow-sm shadow-indigo-600/20 text-lg">
                <Save size={20} />
                Save Entry
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT PANEL: Calculation & Status */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-1/4 translate-y-1/4">
              <Calculator size={160} />
            </div>
            <div className="relative z-10">
              <h3 className="text-indigo-100 font-semibold mb-1 flex items-center gap-2">
                <Calculator size={18} /> Estimated Amount
              </h3>
              <p className="text-4xl font-extrabold mt-2">₹{calculatedAmount.toFixed(2)}</p>
              
              <div className="mt-8 space-y-3 border-t border-white/20 pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-indigo-100">Farmer:</span>
                  <span className="font-bold">{selectedFarmer ? selectedFarmer.name : '---'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-indigo-100">Quantity:</span>
                  <span className="font-bold">{quantity || '0'} L</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-indigo-100">Rate / Liter:</span>
                  <span className="font-bold">₹{quantity && fat && snf ? (calculatedAmount / parseFloat(quantity)).toFixed(2) : '0.00'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white  rounded-2xl shadow-sm border border-gray-100  p-6">
            <h3 className="text-lg font-bold text-gray-900  mb-4 flex items-center gap-2">
              <Calendar className="text-green-500" size={20}/> Session Summary
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50  rounded-xl">
                <div className="text-sm font-semibold text-gray-600 ">Total Entries</div>
                <div className="text-lg font-bold text-gray-900 ">12</div>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50  rounded-xl">
                <div className="text-sm font-semibold text-gray-600 ">Total Milk (L)</div>
                <div className="text-lg font-bold text-gray-900 ">145.5</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
