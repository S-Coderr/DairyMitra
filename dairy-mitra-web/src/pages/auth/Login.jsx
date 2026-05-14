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
    <div className="min-h-screen flex font-body relative overflow-hidden bg-slate-900">
      
      {/* PREMIUM 3D BACKGROUND IMAGE */}
      <div className="fixed inset-0 z-0">
        <img 
          src="/dairy_farm_bg_v2.png" 
          alt="Dairy Farm" 
          className="w-full h-full object-cover opacity-60 scale-105 animate-slow-float"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-transparent to-teal-900/40 backdrop-blur-[2px]"></div>
      </div>

      {/* ANIMATED MILK WAVES BACKGROUND */}
      <div className="absolute bottom-0 left-0 w-full h-[30vh] z-10 overflow-hidden pointer-events-none">
        <svg className="absolute bottom-0 w-[200%] h-full animate-wave-slow opacity-30" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path fill="#e0f2fe" fillOpacity="1" d="M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,144C672,139,768,181,864,197.3C960,213,1056,203,1152,170.7C1248,139,1344,85,1392,58.7L1440,32L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
        </svg>
      </div>

      {/* LEFT PANEL - ILLUSTRATION & BRANDING */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 relative z-10">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-md">
              <Droplet className="text-brand-600" size={24} />
            </div>
            <h1 className="text-2xl font-display font-bold text-white tracking-tight">DairyMitra</h1>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center animate-in slide-in-from-left-8 duration-700 fade-in">
          <div className="max-w-md">
            <h2 className="text-5xl font-display font-extrabold text-white leading-[1.1] mb-6 drop-shadow-md">
              Smart dairy <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">management.</span>
            </h2>
            <p className="text-lg text-slate-100 leading-relaxed font-medium drop-shadow-sm">
              Empowering farmers and dairy companies with transparent, real-time analytics and seamless payout processing.
            </p>
          </div>

          {/* Floating UI Elements Illustration */}
          <div className="mt-8 relative w-full h-80 flex items-center justify-center">
            <img 
              src="/dairy_3d_illustration_v7.png" 
              alt="Dairy 3D Illustration" 
              className="w-full h-full object-contain animate-float mix-blend-screen"
            />
          </div>
        </div>
      </div>

      {/* RIGHT PANEL - LOGIN FORM */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative z-10">
        <div className="w-full max-w-md animate-in slide-in-from-bottom-8 lg:slide-in-from-right-8 duration-700 fade-in">

          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 justify-center mb-10">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg p-2">
              <img src="/dairy_logo.png" alt="DairyMitra Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-3xl font-display font-bold text-slate-800 tracking-tight">DairyMitra</h1>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-[2rem] p-8 sm:p-10 shadow-2xl shadow-blue-500/10 border border-white">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-display font-bold text-slate-900 mb-2">Welcome Back</h2>
              <p className="text-slate-500 font-medium">Log in to access your dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">Email or Phone</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    type="text"
                    name="emailOrPhone"
                    value={formData.emailOrPhone}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                    placeholder="Enter your email or phone"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-sm font-semibold text-slate-700">Password</label>
                  <Link to="/forgot-password" className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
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
                    className="block w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-4 px-4 border border-transparent rounded-2xl shadow-lg shadow-blue-500/30 text-base font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:opacity-70 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm font-medium text-slate-500">
                New to DairyMitra?{' '}
                <Link to="/register" className="font-bold text-brand-600 hover:text-brand-800 transition-colors">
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
