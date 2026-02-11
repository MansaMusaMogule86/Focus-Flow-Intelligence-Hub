
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LOGO_SVG, CALENDLY_URL, SUMMIT_PRICE } from '../constants';

const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0A0E27] text-[#F7F4ED] overflow-x-hidden">
      {/* PERFORMANCE OPTIMIZED HERO SECTION: MOGUL-NEIL CONVERSION FRAMEWORK */}
      <section className="relative min-h-screen flex items-center justify-center px-6 py-24 md:py-40 overflow-hidden">
        {/* Optimized Atmospheric Gradients */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-[#C9A55C] rounded-full blur-[180px] opacity-10 animate-subtle-pulse"></div>
          <div className="absolute bottom-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-[#1A2642] rounded-full blur-[200px] opacity-30"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col-reverse lg:grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* CONTENT COLUMN: CONVERSION ENGINE */}
          <div className="space-y-10 text-center lg:text-left animate-fade-in">
            <div className="inline-flex items-center gap-4 px-6 py-2 bg-[#C9A55C]/10 border border-[#C9A55C]/30 rounded-full mb-4">
              <div className="w-2 h-2 bg-[#C9A55C] rounded-full animate-pulse"></div>
              <span className="text-[10px] gold-text font-black uppercase tracking-[0.4em]">Implementation Active • Next Summit Loading</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-8xl font-brand font-bold leading-[1] lg:leading-[0.9] tracking-tighter">
              Build Your $100K <br /> 
              <span className="gold-text italic">Legacy Asset</span> <br /> 
              In 48 Hours.
            </h1>
            
            <p className="text-base sm:text-lg md:text-2xl text-[#FAF7F2]/60 font-light max-w-2xl leading-relaxed mx-auto lg:mx-0">
              Most founders are one funnel away from their legacy. We bridge the "Implementation Gap" by architecting your high-ticket VSL, Funnel, and Social Machine <span className="text-white font-bold">live with Coach Kay.</span>
            </p>

            {/* AUTHORITY BAR */}
            <div className="flex flex-wrap justify-center lg:justify-start items-center gap-8 md:gap-12 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-1000">
               <div className="flex items-center gap-2">
                 <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-2.21 5.39-7.84 5.39-4.84 0-8.79-4.01-8.79-8.92s3.95-8.92 8.79-8.92c2.76 0 4.61 1.15 5.67 2.18l2.6-2.5c-1.67-1.56-3.82-2.5-8.27-2.5C5.38 1 0 6.38 0 13s5.38 12 12.48 12c7.41 0 12.33-5.21 12.33-12.55 0-.84-.09-1.48-.21-2.11l-12.12-.02z"/></svg>
                 <span className="text-[10px] font-black uppercase tracking-widest">Search Authority</span>
               </div>
               <div className="flex items-center gap-2">
                 <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505a3.017 3.017 0 0 0-2.122 2.136C0 8.055 0 12 0 12s0 3.945.501 5.814a3.017 3.017 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.945 24 12 24 12s0-3.945-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                 <span className="text-[10px] font-black uppercase tracking-widest">VSL Dominance</span>
               </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6 pt-6">
              <button 
                onClick={() => navigate('/login')} 
                className="w-full sm:w-auto px-16 py-7 gold-gradient gold-shimmer text-[#0A0E27] text-sm font-black uppercase tracking-[0.4em] rounded-[2rem] shadow-[0_20px_60px_rgba(201,165,92,0.3)] hover:scale-105 active:scale-95 transition-all"
              >
                Secure Summit Seat
              </button>
              <button 
                onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })} 
                className="w-full sm:w-auto px-16 py-7 border-2 border-[#C9A55C]/20 text-gold-text text-sm font-black uppercase tracking-[0.4em] rounded-[2rem] hover:bg-[#C9A55C]/10 hover:border-[#C9A55C] transition-all"
              >
                Review Protocols
              </button>
            </div>
          </div>

          {/* VISUAL COLUMN: NEURAL ARCHITECT (ORDERED TOP ON MOBILE) */}
          <div className="flex justify-center items-center relative group lg:mt-0 mt-12 scale-90 lg:scale-100">
            <div className="absolute inset-0 gold-gradient opacity-10 blur-[120px] rounded-full animate-pulse pointer-events-none"></div>
            <div className="relative z-10 transition-all duration-1000 group-hover:scale-110 group-hover:rotate-2">
              <div className="absolute -inset-24 border-[1px] border-[#C9A55C]/10 rounded-full animate-spin-slow pointer-events-none"></div>
              <div className="absolute -inset-12 border-[1px] border-[#C9A55C]/20 rounded-full animate-reverse-spin pointer-events-none"></div>
              
              <div className="drop-shadow-[0_0_50px_rgba(201,165,92,0.3)]">
                {LOGO_SVG}
              </div>
              
              {/* Technical HUD Proof Tags */}
              <div className="absolute top-0 -left-12 sm:-left-20 px-4 py-2 bg-[#0B162C]/80 border border-white/10 rounded-xl backdrop-blur-md animate-hud-drift shadow-2xl">
                <span className="text-[9px] font-mono text-[#C9A55C] font-bold tracking-tighter"># Neural_Asset_Built</span>
              </div>
              <div className="absolute bottom-20 -right-12 sm:-right-24 px-4 py-2 bg-[#0B162C]/80 border border-white/10 rounded-xl backdrop-blur-md animate-hud-drift shadow-2xl" style={{ animationDelay: '-4s' }}>
                <span className="text-[9px] font-mono text-green-400 font-bold tracking-tighter"># Implementation_Sync_100%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING SECTION: REDESIGNED FOR MAX AUTHORITY */}
      <section id="pricing" className="py-40 md:py-60 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-32 animate-fade-in">
          <span className="text-[12px] gold-text font-black uppercase tracking-[1em] mb-6 block">Tier Authorization</span>
          <h2 className="text-5xl md:text-7xl font-brand font-bold uppercase tracking-tighter">Choose Your Seat</h2>
          <p className="text-[#FAF7F2]/30 mt-6 text-lg font-light italic">Access levels for elite operators and legacy founders.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 max-w-6xl mx-auto items-stretch">
          {/* $697 - SUMMIT ARCHITECT (THE HERO OFFER) */}
          <div className="premium-card p-10 md:p-14 rounded-[3.5rem] border-4 border-[#C9A55C]/40 bg-[#C9A55C]/5 flex flex-col z-10 shadow-[0_40px_120px_rgba(201,165,92,0.15)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 gold-gradient px-12 py-3 text-[9px] font-black text-black uppercase tracking-widest rotate-45 translate-x-10 translate-y-6 shadow-2xl">Hero Offer</div>
            
            <p className="text-[11px] gold-text font-black uppercase tracking-widest mb-4 opacity-60">Implementation Seat</p>
            <h4 className="text-4xl font-brand font-bold mb-2 uppercase tracking-tighter">Summit Architect</h4>
            <div className="flex items-baseline gap-2 mb-10">
              <span className="text-6xl font-bold tracking-tighter">${SUMMIT_PRICE}</span>
            </div>

            <div className="mb-10 p-7 bg-[#C9A55C]/10 border border-[#C9A55C]/30 rounded-[2rem] text-[10px] font-bold gold-text uppercase tracking-[0.2em] leading-relaxed min-h-[100px] flex items-center justify-center text-center italic">
              FOR THE OPERATOR WHO NEEDS TO STOP STALLING AND START BUILDING.
            </div>

            <ul className="space-y-6 text-xs font-bold text-[#FAF7F2]/80 uppercase tracking-widest mb-16 flex-1">
              <li className="flex items-start gap-4"><span className="gold-text font-black">✓</span> Full Strategic Intelligence Suite</li>
              <li className="flex items-start gap-4"><span className="gold-text font-black">✓</span> 2-Day Live Implementation Summit</li>
              <li className="flex items-start gap-4"><span className="gold-text font-black">✓</span> Automated Asset Construction</li>
              <li className="flex items-start gap-4"><span className="gold-text font-black">✓</span> Priority "War Room" Voice Access</li>
            </ul>

            <button 
              onClick={() => navigate('/login')} 
              className="w-full py-6 gold-gradient gold-shimmer text-black rounded-[1.5rem] font-black uppercase tracking-[0.4em] shadow-2xl hover:scale-[1.03] transition-all"
            >
              Claim Hero Seat
            </button>
          </div>

          {/* CUSTOM - LEGACY PARTNER (WHITE LABEL) */}
          <div className="premium-card p-10 md:p-14 rounded-[3.5rem] border-2 border-white/5 bg-white/[0.02] flex flex-col relative overflow-hidden group hover:border-white/20 transition-all duration-1000">
            <div className="absolute top-0 right-0 bg-white/10 border-b border-l border-white/10 px-12 py-3 text-[9px] font-black text-white uppercase tracking-widest rotate-45 translate-x-10 translate-y-6 shadow-2xl">Executive Choice</div>

            <p className="text-[11px] text-white/40 font-black uppercase tracking-widest mb-4">Authority Seat</p>
            <h4 className="text-4xl font-brand font-bold mb-2 uppercase tracking-tighter text-white/80">Legacy Partner</h4>
            <div className="flex items-baseline gap-2 mb-10">
              <span className="text-6xl font-bold tracking-tighter italic text-white/60">Custom</span>
            </div>

            <div className="mb-10 p-7 bg-white/5 border border-white/5 rounded-[2rem] text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] leading-relaxed min-h-[100px] flex items-center justify-center text-center italic">
              FOR THE LEADER WHO WANTS TO OWN THE ECOSYSTEM AND SCALE OTHERS.
            </div>

            <ul className="space-y-6 text-xs font-bold text-[#FAF7F2]/40 uppercase tracking-widest mb-16 flex-1">
              <li className="flex items-start gap-4"><span className="text-white/40 font-black">✓</span> Full White-Label Brand Licensing</li>
              <li className="flex items-start gap-4"><span className="text-white/40 font-black">✓</span> Your Own Branded AI Hub Domain</li>
              <li className="flex items-start gap-4"><span className="text-white/40 font-black">✓</span> 1:1 Executive Architecting Sessions</li>
              <li className="flex items-start gap-4"><span className="text-white/40 font-black">✓</span> Lead Architect Partner Designation</li>
            </ul>

            <a 
              href={CALENDLY_URL} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-full py-6 bg-white/5 border-2 border-white/10 text-white/40 text-center rounded-[1.5rem] font-black uppercase tracking-[0.4em] hover:bg-white/10 hover:text-white hover:border-white/30 transition-all shadow-xl backdrop-blur-md"
            >
              Book Partner Call
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER: PREMIUM BRANDING */}
      <footer className="py-40 text-center border-t border-white/5 bg-black/20">
        <div className="flex justify-center mb-10 opacity-20 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-1000 cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
           {LOGO_SVG}
        </div>
        <p className="text-[10px] uppercase tracking-[1em] text-[#FAF7F2]/10 font-black mb-4">Coach Kay • FFE Hub Proprietary Systems</p>
        <p className="text-[8px] uppercase tracking-[0.5em] text-[#FAF7F2]/5 font-bold">Authorized Strategic Access Only • Legacy Implementation Hub v3.0</p>
      </footer>

      <style>{`
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes reverse-spin { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        .animate-spin-slow { animation: spin-slow 30s linear infinite; }
        .animate-reverse-spin { animation: reverse-spin 20s linear infinite; }
      `}</style>
    </div>
  );
};

export default Landing;
