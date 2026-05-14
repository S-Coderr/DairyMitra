import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/authApi';
import toast from 'react-hot-toast';
import { Mail, Lock, Loader2, ArrowRight, Droplet } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login, user } = useAuth();

  const [formData, setFormData] = useState({ emailOrPhone: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);

  // Auto-redirect if already logged in
  React.useEffect(() => {
    if (user) {
      switch (user.role) {
        case 'SUPER_ADMIN': navigate('/super-admin', { replace: true }); break;
        case 'DAIRY_COMPANY_ADMIN': navigate('/admin', { replace: true }); break;
        case 'DAIRY_OWNER': navigate('/owner', { replace: true }); break;
        case 'FARMER': navigate('/farmer', { replace: true }); break;
        default: break;
      }
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.emailOrPhone || !formData.password) {
      toast.error('Please enter both email/phone and password');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authApi.login({
        emailOrPhone: formData.emailOrPhone,
        password: formData.password
      });

      const responseData = response.data.data || response.data;

      const token = responseData.token;
      const userData = {
        token: token,
        role: responseData.role,
        id: responseData.userId,
        name: responseData.name,
        companyId: responseData.companyId,
        profileComplete: responseData.profileComplete
      };

      login(userData);
      toast.success(`Welcome back, ${userData.name}!`);

    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen font-body relative overflow-hidden flex items-center px-6 sm:px-12 lg:px-24 bg-white">
      
      {/* 1. CLEAN WHITE MINIMALIST BACKGROUND */}
      <div className="fixed inset-0 z-0">
        <img 
          src="/dairy_farm_bg_v6.png" 
          alt="Dairy Background" 
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-white via-white/70 to-transparent"></div>
      </div>

      {/* 2. LEFT CONTENT - DARK TEXT & SMALLER 3D BOTTLE */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center relative z-10 py-12 animate-in slide-in-from-left-8 duration-1000">
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-xl p-2 border border-slate-100">
              <img src="/dairy_logo.png" alt="DairyMitra Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">DairyMitra</h1>
          </div>

          <div className="max-w-md">
            <h2 className="text-5xl font-display font-extrabold text-slate-900 leading-[1.1] mb-6">
              Smart dairy <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">management.</span>
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed font-medium max-w-sm">
              Empowering farmers and dairy companies with transparent, real-time analytics and seamless payout processing.
            </p>
          </div>
        </div>

        {/* SMALLER NATURAL 3D BOTTLE */}
        <div className="relative w-full h-[350px] flex items-center justify-start -ml-12">
          <img 
            src="/dairy_3d_illustration_v10.png" 
            alt="3D Illustration" 
            className="h-full object-contain animate-slow-float mix-blend-multiply scale-100"
          />
        </div>
      </div>

      {/* 3. RIGHT CONTENT - CENTERED-RIGHT LOGIN CARD */}
      <div className="w-full lg:w-1/2 flex items-center justify-center lg:justify-start relative z-20">
        <div className="w-full max-w-md lg:ml-12 animate-in slide-in-from-right-12 duration-1000 ease-out">
          
          <div className="bg-white/90 backdrop-blur-3xl rounded-[2.5rem] p-8 sm:p-10 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] border border-slate-100">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-display font-bold text-slate-900 mb-2">Welcome Back</h2>
              <p className="text-slate-500 font-medium">Log in to your account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 ml-1">Email or Phone</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    type="text"
                    name="emailOrPhone"
                    value={formData.emailOrPhone}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200/60 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-semibold"
                    placeholder="Enter your email or phone"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-sm font-bold text-slate-700">Password</label>
                  <Link to="/forgot-password" hidden className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200/60 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-semibold"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-4 px-4 border border-transparent rounded-2xl shadow-xl shadow-blue-500/20 text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:opacity-70 disabled:cursor-not-allowed transition-all hover:translate-y-[-2px] active:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5" />
                    Connecting...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-10 text-center">
              <p className="text-sm font-bold text-slate-500">
                New to DairyMitra?{' '}
                <Link to="/register" className="font-bold text-blue-600 hover:text-blue-800 transition-colors">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
