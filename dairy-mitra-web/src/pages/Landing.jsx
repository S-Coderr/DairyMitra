import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Droplet, 
  Users, 
  BarChart3, 
  Building2, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Banknote,
  Leaf
} from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-brand-50 font-body text-slate-800 overflow-x-hidden selection:bg-brand-200">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-white/70 backdrop-blur-lg border-b border-white/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-200">
                <Droplet className="text-white w-6 h-6" />
              </div>
              <span className="font-display font-bold text-2xl text-slate-900 tracking-tight">
                Dairy<span className="text-brand-600">Mitra</span>
              </span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Features</a>
              <a href="#ecosystem" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Ecosystem</a>
              <a href="#testimonials" className="text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">Testimonials</a>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-semibold text-brand-600 hover:text-brand-700 px-4 py-2 transition-colors">
                Login
              </Link>
              <Link to="/register" className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-brand-200 transition-all hover:-translate-y-0.5">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[800px] overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-brand-300/30 rounded-full blur-3xl mix-blend-multiply animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-forest-300/20 rounded-full blur-3xl mix-blend-multiply animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-[600px] h-[600px] bg-brand-200/40 rounded-full blur-3xl mix-blend-multiply animate-blob animation-delay-4000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            
            {/* Hero Text */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-100 text-brand-700 font-medium text-sm mb-8 border border-brand-200">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
                </span>
                The Modern Dairy Ecosystem
              </div>
              <h1 className="text-5xl lg:text-7xl font-display font-bold text-slate-900 leading-[1.1] mb-6">
                Smart Dairy <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-forest-500">
                  Management 
                </span>
                <br /> Platform
              </h1>
              <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto lg:mx-0 font-light leading-relaxed">
                Connect farmers, collection centers, and dairy companies in one seamless, automated ecosystem. Track production, manage payments, and scale your dairy business.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <Link to="/register" className="w-full sm:w-auto px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-semibold text-lg shadow-xl shadow-brand-200/50 transition-all hover:-translate-y-1 flex items-center justify-center gap-2">
                  Start for free <ArrowRight className="w-5 h-5" />
                </Link>
                <a href="#features" className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-brand-50 text-slate-700 rounded-2xl font-semibold text-lg shadow-sm border border-slate-200 transition-all flex items-center justify-center">
                  Explore Platform
                </a>
              </div>
            </motion.div>

            {/* Hero Visuals */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-[2rem] bg-white/40 backdrop-blur-2xl border border-white/60 p-4 shadow-2xl">
                <img 
                  src="/dairy_3d_illustration.png" 
                  alt="Dairy Farm Dashboard" 
                  className="rounded-xl object-contain w-full h-[400px] shadow-sm drop-shadow-2xl bg-brand-50/50"
                />
                
                {/* Floating Widgets */}
                <motion.div 
                  animate={{ y: [-10, 10, -10] }}
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  className="absolute -top-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-4"
                >
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                    <Droplet className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Milk Collected</p>
                    <p className="text-xl font-bold text-slate-900">4,250 L</p>
                  </div>
                </motion.div>

                <motion.div 
                  animate={{ y: [10, -10, 10] }}
                  transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
                  className="absolute -bottom-8 -right-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-4"
                >
                  <div className="w-12 h-12 bg-brand-100 rounded-full flex items-center justify-center text-brand-600">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Active Farmers</p>
                    <p className="text-xl font-bold text-slate-900">1,402</p>
                  </div>
                </motion.div>

              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-16 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Total Milk', value: '500K+', suffix: 'L' },
              { label: 'Active Farmers', value: '10K+', suffix: '' },
              { label: 'Dairy Centers', value: '250+', suffix: '' },
              { label: 'Daily Revenue', value: '₹1M+', suffix: '' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-4xl font-display font-bold text-slate-900 mb-2">
                  {stat.value}<span className="text-brand-500 text-2xl">{stat.suffix}</span>
                </p>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="py-24 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">Enterprise Features for Modern Dairy</h2>
            <p className="text-lg text-slate-600 font-light">Everything you need to run your dairy operations smoothly, transparently, and profitably.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Droplet, title: 'Milk Collection', desc: 'Automate daily entry with FAT/SNF recording and instant price calculation.', color: 'bg-blue-100 text-blue-600' },
              { icon: Users, title: 'Farmer Management', desc: 'Maintain digital profiles, cattle count, and historical production data.', color: 'bg-green-100 text-green-600' },
              { icon: BarChart3, title: 'Real-time Analytics', desc: 'Visualize production trends, revenue, and collection metrics instantly.', color: 'bg-purple-100 text-purple-600' },
              { icon: Banknote, title: 'Smart Payments', desc: 'Automate billing cycles and generate clear payment slips for farmers.', color: 'bg-yellow-100 text-yellow-600' },
              { icon: ShieldCheck, title: 'Role-based Access', desc: 'Secure platform with distinct portals for Admins, Owners, and Farmers.', color: 'bg-rose-100 text-rose-600' },
              { icon: Building2, title: 'Inventory tracking', desc: 'Manage cattle feed, equipment, and dairy supplies efficiently.', color: 'bg-teal-100 text-teal-600' },
            ].map((feat, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 group">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${feat.color}`}>
                  <feat.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feat.title}</h3>
                <p className="text-slate-600 font-light leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ecosystem Workflow */}
      <div id="ecosystem" className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-6">Connected Dairy Ecosystem</h2>
              <p className="text-lg text-slate-600 font-light mb-8">From farm to factory, DairyMitra ensures complete transparency and efficiency at every step of the supply chain.</p>
              
              <div className="space-y-6">
                {[
                  { title: '1. Farmers', desc: 'Submit milk, track daily FAT/SNF, and receive transparent payments.' },
                  { title: '2. Collection Centers', desc: 'Aggregate milk, manage local farmers, and distribute cattle feed.' },
                  { title: '3. Dairy Companies', desc: 'Monitor supply, approve centers, and analyze regional production.' }
                ].map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold">
                      {i + 1}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-900 mb-1">{step.title}</h4>
                      <p className="text-slate-600 font-light">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-brand-100 to-forest-50 rounded-[3rem] transform rotate-3"></div>
              <img 
                src="/dairy_farm_bg.png" 
                alt="Dairy Cows" 
                className="relative rounded-[3rem] object-cover w-full h-[500px] shadow-2xl transform -rotate-3 transition-transform hover:rotate-0 duration-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-brand-900"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">Ready to Digitize Your Dairy?</h2>
          <p className="text-xl text-brand-100 mb-10 font-light">Join thousands of farmers and companies modernizing their operations with DairyMitra.</p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-brand-900 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-brand-50 transition-colors shadow-xl">
            Create Free Account <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <Droplet className="text-brand-500 w-6 h-6" />
              <span className="font-display font-bold text-xl text-white">Dairy<span className="text-brand-500">Mitra</span></span>
            </div>
            <p className="text-slate-400 text-sm">© {new Date().getFullYear()} DairyMitra. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="text-slate-400 hover:text-white transition-colors">Privacy</a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
