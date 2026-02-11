
import React, { useState } from 'react';
import { User, UserTier, UserRole } from '../types';
import { LOGO_SVG, MASTER_ACCESS_CODE } from '../constants';

interface LoginProps {
  onLogin: (u: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateCode = (code: string, userEmail: string): { tier: UserTier, role: UserRole, isAdmin: boolean } | null => {
    const cleanCode = code.trim().toUpperCase();
    const cleanEmail = userEmail.trim().toLowerCase();
    const admins = ['kizzy.alaoui@gmail.com', 'hello@coachkayelevates.org'];

    // ADMIN MASTER BYPASS - LEAD ARCHITECT STATUS
    if (admins.includes(cleanEmail) && cleanCode === 'FOCUS') {
      return { tier: UserTier.WHITE_LABEL, role: UserRole.ADMIN, isAdmin: true };
    }

    // Standard Access Logic - SUMMIT TIER ONLY
    if (cleanCode === 'SUMMIT' || cleanCode === 'FFE-697') {
      return { tier: UserTier.SUMMIT, role: UserRole.OPERATOR, isAdmin: false };
    }
    if (cleanCode === MASTER_ACCESS_CODE) {
      return { tier: UserTier.WHITE_LABEL, role: UserRole.PARTNER_ADMIN, isAdmin: false };
    }

    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    const auth = validateCode(accessCode, email);
    if (!auth) {
      setError("Authorization Fault. Please verify your access code or contact support.");
      return;
    }

    setIsVerifying(true);
    
    setTimeout(() => {
      const userData: User = {
        id: Math.random().toString(36).substr(2, 9),
        email: email.trim(),
        name: name.trim(),
        tier: auth.tier,
        role: auth.role,
        isAdmin: auth.isAdmin,
        isAuthorized: true 
      };

      if (auth.tier === UserTier.WHITE_LABEL || auth.isAdmin) {
        userData.brandConfig = {
          appName: auth.isAdmin ? "Coach Kay" : name,
          primaryColor: "#C9A55C"
        };
      }
      
      onLogin(userData);
    }, 1200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#0A0E27] relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-[#C9A55C] rounded-full blur-[250px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[800px] h-[800px] bg-[#1A2642] rounded-full blur-[250px]"></div>
      </div>

      <div className="max-w-md w-full relative z-10 animate-fade-in">
        <div className="text-center mb-12 flex flex-col items-center">
          <div className="mb-6 animate-float transition-all hover:scale-110 duration-700">
             {LOGO_SVG}
          </div>
          <h1 className="text-6xl font-brand font-bold gold-text mb-4 tracking-tighter uppercase">Coach Kay</h1>
          <p className="text-[#FAF7F2]/40 uppercase tracking-[0.5em] text-[10px] font-black">Focus Flow Elevation Hub</p>
        </div>

        <div className="premium-card p-12 rounded-[3.5rem] shadow-[0_60px_120px_rgba(0,0,0,0.8)] border-2 border-[#C9A55C]/30 bg-[#0A0E27]/90 backdrop-blur-3xl">
          {isVerifying ? (
            <div className="py-20 text-center space-y-8">
              <div className="w-24 h-24 border-4 border-[#C9A55C] border-t-transparent rounded-full animate-spin mx-auto"></div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2 uppercase tracking-tighter">Identity Authorized.</h3>
                <p className="text-[10px] gold-text font-black uppercase tracking-widest animate-pulse">Establishing Secure Neural Uplink</p>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-10 text-center">
                <h2 className="text-2xl font-bold text-[#F7F4ED] tracking-tight uppercase">Hub Authorization</h2>
                <p className="text-[#FAF7F2]/30 text-[10px] uppercase font-bold tracking-widest mt-3">Enter Master Credentials</p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl text-red-400 text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                    {error}
                  </div>
                )}
                
                <div>
                  <label className="block text-[10px] font-black text-[#FAF7F2]/40 uppercase tracking-[0.4em] mb-2 ml-1">Identity Name</label>
                  <input 
                    type="text" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="ENTER NAME"
                    className="w-full bg-[#0A0E27] border-2 border-white/5 rounded-2xl px-6 py-4 text-[#F7F4ED] text-xs focus:outline-none focus:border-[#C9A55C] transition-all font-bold uppercase tracking-widest"
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] font-black text-[#FAF7F2]/40 uppercase tracking-[0.4em] mb-2 ml-1">Identity Email</label>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="OPERATOR@EMAIL.COM"
                    className="w-full bg-[#0A0E27] border-2 border-white/5 rounded-2xl px-6 py-4 text-[#F7F4ED] text-xs focus:outline-none focus:border-[#C9A55C] transition-all font-bold tracking-widest uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-[#FAF7F2]/40 uppercase tracking-[0.4em] mb-2 ml-1">Access Code</label>
                  <input 
                    type="password" 
                    required
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    placeholder="ENTER CODE"
                    className="w-full bg-[#0A0E27] border-2 border-[#C9A55C]/40 rounded-2xl px-6 py-4 text-gold-text text-xs focus:outline-none focus:border-[#C9A55C] transition-all font-bold tracking-widest uppercase"
                  />
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full py-6 gold-gradient text-[#0A0E27] font-black uppercase tracking-[0.4em] text-xs rounded-[2rem] hover:scale-[1.05] shadow-[0_20px_50px_rgba(201,165,92,0.3)] transition-all"
                  >
                    Authorize Session
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
