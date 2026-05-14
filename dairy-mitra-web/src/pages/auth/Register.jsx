import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, MapPin, Building, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '../../api/authApi';


export default function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState('DAIRY_OWNER'); // Default to Owner registration
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    companyId: '',
    adminId: '',
    ownerId: '',
    city: '',
    state: '',
    securityQuestion: '',
    securityAnswer: '',
  });

  const [companies, setCompanies] = useState([]);
  const [cities, setCities] = useState([]);
  const [dairies, setDairies] = useState([]);

  // Fetch Companies on Mount
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await authApi.getCompanies();
        setCompanies(res.data.data || []);
      } catch (err) {
        console.error('Failed to fetch companies', err);
      }
    };
    fetchCompanies();
  }, []);

  // Fetch Cities when Company changes
  useEffect(() => {
    if (formData.companyId) {
      const fetchCities = async () => {
        try {
          const res = await authApi.getCities(formData.companyId);
          // Backend returns plain array as per user requirement
          setCities(res.data.data || []);
          // Reset dependent fields
          setFormData(prev => ({ ...prev, city: '', ownerId: '' }));
          setDairies([]);
        } catch (err) {
          console.error('Failed to fetch cities', err);
          toast.error('Failed to load cities');
        }
      };
      fetchCities();
    } else {
      setCities([]);
    }
  }, [formData.companyId]);

  // Fetch Dairies when Company and City changes (for Farmer)
  useEffect(() => {
    if (role === 'FARMER' && formData.companyId && formData.city) {
      const fetchDairies = async () => {
        try {
          const res = await authApi.getDairies(formData.companyId, formData.city);
          // Backend returns plain array as per user requirement
          setDairies(res.data.data || []);
          setFormData(prev => ({ ...prev, ownerId: '' }));
        } catch (err) {
          console.error('Failed to fetch dairies', err);
          toast.error('Failed to load dairy owners');
        }
      };
      fetchDairies();
    } else if (role !== 'FARMER' || !formData.city) {
      setDairies([]);
    }
  }, [formData.companyId, formData.city, role]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      let payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        city: formData.city,
        securityQuestion: formData.securityQuestion,
        securityAnswer: formData.securityAnswer
      };

      if (role === 'FARMER') {
        payload = {
          ...payload,
          userType: "farmer",
          companyId: formData.companyId ? parseInt(formData.companyId) : null,
          adminId: formData.adminId ? parseInt(formData.adminId) : null,
          ownerId: formData.ownerId ? parseInt(formData.ownerId) : null
        };
      } else if (role === 'DAIRY_OWNER') {
        payload = {
          ...payload,
          userType: "dairy_owner",
          companyId: formData.companyId ? parseInt(formData.companyId) : null,
          adminId: formData.adminId ? parseInt(formData.adminId) : null
        };
      } else if (role === 'DAIRY_COMPANY_ADMIN') {
        payload = {
          ...payload,
          state: formData.state,
          userType: "dairy_company_admin",
          companyId: formData.companyId ? parseInt(formData.companyId) : null
        };
      }

      await authApi.register(payload);

      toast.success('Registration successful!');
      navigate('/login');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-body relative overflow-hidden bg-slate-900">

      {/* PREMIUM 3D BACKGROUND IMAGE */}
      <div className="fixed inset-0 z-0">
        <img
          src="/dairy_farm_bg.png"
          alt="Dairy Farm"
          className="w-full h-full object-cover opacity-50 scale-105 animate-slow-float"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/60 via-slate-900/40 to-purple-900/60 backdrop-blur-[2px]"></div>
      </div>

      {/* Left Side Visuals */}
      <div className="hidden md:flex md:w-5/12 text-white flex-col justify-between items-start p-12 relative z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-1/4 -right-24 w-96 h-96 rounded-full bg-brand-400 opacity-20 blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-1/4 -left-24 w-80 h-80 rounded-full bg-indigo-500 opacity-20 blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="relative z-10 w-full max-w-sm">
          <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/20 shadow-xl">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <img src="/dairy_logo.png" alt="Logo" className="w-6 h-6 object-contain" />
            </div>
          </div>
          <h1 className="text-5xl font-display font-extrabold mb-6 leading-tight tracking-tight drop-shadow-lg">
            Join the <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Network</span>
          </h1>
          <p className="text-indigo-50 font-medium text-lg mb-8 drop-shadow-md">
            Create your account to start managing your dairy business with real-time analytics and transparent payouts.
          </p>
        </div>
      </div>

      {/* Right Side Form */}
      <div className="w-full md:w-7/12 flex flex-col justify-center p-6 lg:p-12 bg-white overflow-y-auto max-h-screen relative">
        <div className="w-full max-w-xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
            <p className="text-gray-500">Sign up to get started.</p>
          </div>

          <div className="flex gap-2 mb-8 bg-gray-100 p-1 rounded-xl">
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${role === 'DAIRY_OWNER' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setRole('DAIRY_OWNER')}
            >
              Dairy Owner
            </button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${role === 'FARMER' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setRole('FARMER')}
            >
              Farmer
            </button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${role === 'DAIRY_COMPANY_ADMIN' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setRole('DAIRY_COMPANY_ADMIN')}
            >
              Company Admin
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 block">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                    <User className="h-5 w-5" />
                  </div>
                  <input type="text" name="name" required placeholder="John Doe" value={formData.name} onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 block">Phone Number</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                    <Phone className="h-5 w-5" />
                  </div>
                  <input type="tel" name="phone" required placeholder="9876543210" value={formData.phone} onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700 block">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                  <Mail className="h-5 w-5" />
                </div>
                <input type="email" name="email" required placeholder="name@example.com" value={formData.email} onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
              </div>
            </div>

            {role === 'DAIRY_COMPANY_ADMIN' && (
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 block">State</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <input type="text" name="state" required placeholder="Maharashtra" value={formData.state} onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 block">Select Company</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                    <Building className="h-5 w-5" />
                  </div>
                  <select
                    name="companyId"
                    required
                    value={formData.companyId}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none"
                  >
                    <option value="">Choose Company</option>
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {role === 'DAIRY_OWNER' && (
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700 block">Admin ID</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                      <User className="h-5 w-5" />
                    </div>
                    <input type="number" name="adminId" required placeholder="e.g. 1" value={formData.adminId} onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                  </div>
                </div>
              )}

              {(role === 'FARMER' || role === 'DAIRY_OWNER') && (
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700 block">Select City</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <select
                      name="city"
                      required
                      value={formData.city}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none"
                    >
                      <option value="">Choose City</option>
                      {cities.map((c, i) => (
                        <option key={i} value={c.city}>{c.city}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {role === 'FARMER' && (
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 block">Select Dairy (Owner)</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                    <User className="h-5 w-5" />
                  </div>
                  <select
                    name="ownerId"
                    required
                    value={formData.ownerId}
                    onChange={(e) => {
                      const val = e.target.value;
                      const selectedDairy = dairies.find(d => d.id === parseInt(val));
                      setFormData(prev => ({
                        ...prev,
                        ownerId: val,
                        adminId: selectedDairy ? selectedDairy.adminId : ''
                      }));
                    }}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none"
                  >
                    <option value="">Choose Dairy</option>
                    {dairies.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 block">Security Question</label>
                <div className="relative group">
                  <input type="text" name="securityQuestion" required placeholder="Your pet's name?" value={formData.securityQuestion} onChange={handleChange}
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 block">Security Answer</label>
                <div className="relative group">
                  <input type="text" name="securityAnswer" required placeholder="Answer" value={formData.securityAnswer} onChange={handleChange}
                    className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                </div>
              </div>
            </div>

            {role === 'DAIRY_COMPANY_ADMIN' && (
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 block">City</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <input type="text" name="city" required placeholder="Pune" value={formData.city} onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 block">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input type="password" name="password" required placeholder="••••••••" value={formData.password} onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700 block">Confirm Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-500">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input type="password" name="confirmPassword" required placeholder="••••••••" value={formData.confirmPassword} onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed mt-4 shadow-lg shadow-indigo-600/30 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative flex items-center gap-2">
                {isLoading ? <><Loader2 className="animate-spin h-5 w-5" /> Creating Account...</> : <>Create Account <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" /></>}
              </span>
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500 hover:underline">
              Log in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
