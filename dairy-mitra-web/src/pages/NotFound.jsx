import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, ArrowLeft, Droplet } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGoHome = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    // Redirect based on role
    switch(user.role) {
      case 'SUPER_ADMIN': navigate('/super-admin'); break;
      case 'DAIRY_COMPANY_ADMIN': navigate('/admin'); break;
      case 'DAIRY_OWNER': navigate('/owner'); break;
      case 'FARMER': navigate('/farmer'); break;
      default: navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50  flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-md animate-in zoom-in-95 duration-500 fade-in">
        
        {/* Brand Icon */}
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30 transform -rotate-6 hover:rotate-0 transition-transform duration-300">
            <Droplet size={40} className="text-white" />
          </div>
        </div>

        {/* 404 Text */}
        <h1 className="text-9xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500 mb-4 drop-shadow-sm">
          404
        </h1>
        
        <h2 className="text-2xl font-bold text-gray-900  mb-2">
          Page Not Found
        </h2>
        
        <p className="text-gray-500  mb-8 leading-relaxed">
          The page you are looking for doesn't exist, has been moved, or you don't have permission to view it.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-white  border border-gray-200  text-gray-700  rounded-xl font-medium hover:bg-gray-50 :bg-gray-700 transition-colors shadow-sm"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
          
          <button 
            onClick={handleGoHome}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
          >
            <Home size={18} />
            Back to Dashboard
          </button>
        </div>
        
      </div>
      
      {/* Decorative background elements */}
      <div className="fixed top-[-10%] left-[-10%] w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
    </div>
  );
}
