
import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { ICONS, LOGO_SVG } from '../constants';
import { UserTier, User } from '../types';
import WarRoom from '../pages/WarRoom';

interface SidebarProps {
  user: User;
  onLogout: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout, isOpen, onClose }) => {
  const [showPanic, setShowPanic] = useState(false);
  const brandName = "Coach Kay";

  return (
    <aside className={`fixed inset-y-0 left-0 z-[50] w-72 bg-[#0A0E27] border-r border-[#C9A55C]/10 transition-transform duration-700 transform ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
      {showPanic && <WarRoom user={user} onClose={() => setShowPanic(false)} />}
      
      <div className="flex flex-col h-full">
        <div className="p-12 text-center border-b border-white/5 bg-[#0A0E27]">
          <Link to="/" onClick={onClose} className="block group">
            <div className="flex justify-center mb-8 opacity-60 group-hover:opacity-100 transition-all scale-75 origin-center group-hover:scale-80 duration-700">{LOGO_SVG}</div>
            <h1 className="text-xl font-brand font-bold text-white tracking-tighter uppercase opacity-80">{brandName}</h1>
            <p className="text-[10px] text-gold-text mt-3 uppercase tracking-[0.8em] font-black opacity-40">FFE Hub</p>
          </Link>
        </div>

        <nav className="flex-1 px-8 space-y-4 mt-16">
          <NavLink 
            to="/" 
            onClick={onClose} 
            className={({ isActive }) => `flex items-center px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${isActive ? 'bg-[#C9A55C]/10 text-white shadow-lg border border-[#C9A55C]/20' : 'text-white/30 hover:bg-white/5 hover:text-white'}`}
          >
            <span className="mr-5 w-5 h-5 opacity-40 italic text-gold-text">01</span> Dashboard
          </NavLink>
          <NavLink 
            to="/guide" 
            onClick={onClose} 
            className={({ isActive }) => `flex items-center px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${isActive ? 'bg-[#C9A55C]/10 text-white shadow-lg border border-[#C9A55C]/20' : 'text-white/30 hover:bg-white/5 hover:text-white'}`}
          >
            <span className="mr-5 w-5 h-5 opacity-40 italic text-gold-text">02</span> Summit Blueprint
          </NavLink>
          <NavLink 
            to="/history" 
            onClick={onClose} 
            className={({ isActive }) => `flex items-center px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${isActive ? 'bg-[#C9A55C]/10 text-white shadow-lg border border-[#C9A55C]/20' : 'text-white/30 hover:bg-white/5 hover:text-white'}`}
          >
            <span className="mr-5 w-5 h-5 opacity-40 italic text-gold-text">03</span> Strategic Archive
          </NavLink>

          <div className="pt-12">
            <button 
              onClick={() => { setShowPanic(true); if(onClose) onClose(); }}
              className="w-full flex items-center justify-center gap-4 py-4 px-6 bg-transparent border border-red-600/20 rounded-xl group hover:bg-red-600/5 hover:border-red-600/60 transition-all duration-500"
            >
              <div className="w-2 h-2 bg-red-600 rounded-full opacity-40 group-hover:opacity-100 group-hover:animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.5)]"></div>
              <span className="text-[10px] font-black text-red-500/40 group-hover:text-red-500 uppercase tracking-[0.4em] transition-all">Panic Button</span>
            </button>
          </div>
        </nav>

        <div className="p-10 border-t border-white/5">
          <button onClick={onLogout} className="flex items-center w-full px-6 py-4 text-[10px] font-black text-white/20 hover:text-red-500/60 uppercase tracking-widest transition-all">
            Disconnect
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
