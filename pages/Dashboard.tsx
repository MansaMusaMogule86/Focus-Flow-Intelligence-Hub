
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MODULES, ICONS, PROMPTS_UPLINK, ASSET_FOUNDRY_NAME, GOOGLE_LABS_URL, LOGO_SVG, SUPPORT_EMAIL, SUMMIT_PRICE } from '../constants';
import { User } from '../types';
import { dbService } from '../services/dbService';
import { geminiService } from '../services/geminiService';
import WarRoom from './WarRoom';

interface DashboardProps { user: User; }

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const navigate = useNavigate();
  const [showWarRoom, setShowWarRoom] = useState(false);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [nextStep, setNextStep] = useState<{ id: string, title: string } | null>(null);
  const [news, setNews] = useState<any[]>([]);
  const [loadingNews, setLoadingNews] = useState(false);
  const [isNewsExpanded, setIsNewsExpanded] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);

  // GLOBAL AUTHORIZATION CHECK
  useEffect(() => {
    const checkKeyStatus = async () => {
      if (typeof (window as any).aistudio?.hasSelectedApiKey === 'function') {
        const has = await (window as any).aistudio.hasSelectedApiKey();
        setHasApiKey(has);
      } else {
        setHasApiKey(!!process.env.API_KEY);
      }
    };
    checkKeyStatus();
    const interval = setInterval(checkKeyStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const calculateProgress = async () => {
      const reports = await dbService.getReportsByUser(user.id);
      const cIds = reports.map(r => r.moduleId);
      setCompletedIds(cIds);
      
      const coreIds = MODULES.filter(m => m.tier === 'SUMMIT').map(m => m.id);
      const nextId = coreIds.find(id => !cIds.includes(id));
      if (nextId) {
        const mod = MODULES.find(m => m.id === nextId);
        if (mod) setNextStep({ id: mod.id, title: mod.title });
      }
    };
    calculateProgress();
  }, [user.id]);

  useEffect(() => {
    const fetchNews = async () => {
      if (isNewsExpanded && hasApiKey && news.length === 0) {
        setLoadingNews(true);
        const results = await geminiService.fetchAINews();
        setNews(results);
        setLoadingNews(false);
      }
    };
    fetchNews();
  }, [isNewsExpanded, hasApiKey, news.length]);

  const handleAuthorize = async () => {
    if (typeof (window as any).aistudio?.openSelectKey === 'function') {
      await (window as any).aistudio.openSelectKey();
      setHasApiKey(true);
      // News fetch will re-trigger via the effect
    }
  };

  const day1Modules = MODULES.filter(m => m.summitDay === 1 && m.tier === 'SUMMIT');
  const day2Modules = MODULES.filter(m => m.summitDay === 2 && m.tier === 'SUMMIT');
  const executiveModules = MODULES.filter(m => m.tier === 'WHITE_LABEL');

  const StepCard = ({ module, index }: { module: any, index: number }) => {
    const isCompleted = completedIds.includes(module.id);
    return (
      <div 
        onClick={() => navigate(`/module/${module.id}`)}
        className={`premium-card p-8 rounded-[2.5rem] border transition-all duration-700 group hover:cursor-pointer flex items-center gap-8 ${isCompleted ? 'border-green-500/20 bg-green-500/[0.02]' : 'border-[#C9A55C]/10 hover:border-[#C9A55C]/40'}`}
      >
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border group-hover:scale-105 transition-transform ${isCompleted ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-white/5 gold-text border-white/5'}`}>
          <div className="w-8 h-8 opacity-40 group-hover:opacity-100">{(ICONS as any)[module.icon]}</div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-4 mb-2">
            <span className="text-[10px] font-black gold-text opacity-30 uppercase tracking-widest">Step {index + 1 < 10 ? `0${index + 1}` : index + 1}</span>
            {isCompleted && (
              <span className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-green-500 text-[8px] font-black uppercase tracking-widest">Asset Secured</span>
            )}
          </div>
          <h4 className="text-xl font-brand font-bold text-white group-hover:gold-text transition-colors truncate">{module.title}</h4>
          <p className="text-white/30 text-xs font-light italic truncate">{module.description}</p>
        </div>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${isCompleted ? 'border-green-500/40 text-green-500' : 'border-white/10 text-white/10 group-hover:border-[#C9A55C]/40 group-hover:text-[#C9A55C]'}`}>
           {isCompleted ? (
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
           ) : (
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
           )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0A0E27]">
      {showWarRoom && <WarRoom user={user} onClose={() => setShowWarRoom(false)} />}

      <header className="relative pt-32 pb-20 px-6 text-center overflow-hidden border-b border-[#C9A55C]/10">
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[800px] bg-[#C9A55C] rounded-full blur-[300px]"></div>
        </div>
        <div className="relative z-10 animate-fade-in max-w-4xl mx-auto">
          {/* API STATUS BAR */}
          <div className="flex justify-center mb-8">
            <div className={`px-6 py-2 rounded-full border flex items-center gap-3 transition-all ${hasApiKey ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400 cursor-pointer hover:bg-red-500/20'}`} onClick={!hasApiKey ? handleAuthorize : undefined}>
              <div className={`w-2 h-2 rounded-full ${hasApiKey ? 'bg-green-500 animate-pulse' : 'bg-red-500 animate-bounce'}`}></div>
              <span className="text-[9px] font-black uppercase tracking-[0.3em]">{hasApiKey ? 'Neural Uplink Encrypted' : 'Neural Uplink Required - Click to Authorize'}</span>
            </div>
          </div>

          <div className="flex justify-center mb-10 scale-75 opacity-60">{LOGO_SVG}</div>
          <span className="text-[12px] gold-text font-black uppercase tracking-[1em] mb-6 block opacity-40 tracking-[1.2em]">The Classroom Hub</span>
          <h1 className="text-5xl md:text-8xl font-brand font-bold text-white tracking-tighter leading-[0.9] uppercase mb-12">
            Summit <br /> <span className="gold-text font-light italic">Classroom.</span>
          </h1>
          <p className="text-[#FAF7F2]/40 text-xl font-light italic max-w-2xl mx-auto mb-16">
            A linear progression through the 2-day FFE Summit Curriculum. Follow the steps live with Coach Kay.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-8">
            <button 
              onClick={() => nextStep && navigate(`/module/${nextStep.id}`)}
              className="px-16 py-6 gold-gradient text-[#0A0E27] text-[10px] font-black uppercase tracking-[0.5em] rounded-2xl shadow-2xl hover:scale-105 transition-all"
            >
              {nextStep ? `Resume: ${nextStep.title}` : 'Curriculum Complete'}
            </button>
            <button onClick={() => setShowWarRoom(true)} className="px-12 py-6 bg-white/5 border border-white/10 text-white/40 text-[10px] font-black uppercase tracking-[0.5em] rounded-2xl hover:bg-white/10 hover:text-white transition-all">War Room</button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto py-32 px-6 space-y-40">
        
        {/* DAY 1 SECTION */}
        <section className="space-y-16">
           <div className="flex flex-col items-center gap-6">
              <div className="px-10 py-3 bg-[#C9A55C]/10 border border-[#C9A55C]/40 rounded-full">
                 <span className="text-[12px] gold-text font-black uppercase tracking-[0.8em]">Day 01: The Blueprint</span>
              </div>
              <p className="text-white/20 text-[10px] uppercase font-bold tracking-[0.5em]">2-Hour Introduction: Diagnostics & Logic</p>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {day1Modules.map((m, i) => (
                <StepCard key={m.id} module={m} index={i} />
              ))}
           </div>
        </section>

        {/* DAY 2 SECTION */}
        <section className="space-y-16">
           <div className="flex flex-col items-center gap-6">
              <div className="px-10 py-3 bg-[#C9A55C]/10 border border-[#C9A55C]/40 rounded-full">
                 <span className="text-[12px] gold-text font-black uppercase tracking-[0.8em]">Day 02: The Foundry</span>
              </div>
              <p className="text-white/20 text-[10px] uppercase font-bold tracking-[0.5em]">2-Hour Introduction: Construction & Dominance</p>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {day2Modules.map((m, i) => (
                <StepCard key={m.id} module={m} index={day1Modules.length + i} />
              ))}
           </div>
        </section>

        {/* EXECUTIVE ANNEX */}
        <section className="pt-20 border-t border-white/5 space-y-16">
           <div className="text-center">
              <h3 className="text-[10px] text-white/20 font-black uppercase tracking-[1.2em] mb-4">Executive Annex</h3>
              <h2 className="text-3xl font-brand font-bold text-white tracking-tighter uppercase">Partner Tools</h2>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {executiveModules.map((m) => (
                <div 
                  key={m.id}
                  onClick={() => navigate(`/module/${m.id}`)}
                  className="premium-card p-10 rounded-[2.5rem] border border-white/5 hover:border-white/20 transition-all group hover:cursor-pointer flex flex-col gap-6"
                >
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-white/20 group-hover:text-white/60">
                    <div className="w-6 h-6">{(ICONS as any)[m.icon]}</div>
                  </div>
                  <div>
                    <h5 className="text-lg font-brand font-bold text-white/80 group-hover:text-white transition-colors">{m.title}</h5>
                    <p className="text-[10px] text-white/20 uppercase font-black tracking-widest mt-2 italic">White Label Access</p>
                  </div>
                </div>
              ))}
           </div>
        </section>

        {/* REPAIRED SECTION: INTELLIGENCE PULSE FEED */}
        <section className="pt-20 border-t border-[#C9A55C]/10 space-y-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-[10px] gold-text font-black uppercase tracking-[0.6em] mb-2">Neural Market Feed</h3>
              <h2 className="text-3xl font-brand font-bold text-white uppercase tracking-tighter">Intelligence Pulse</h2>
            </div>
            <button 
              onClick={() => setIsNewsExpanded(!isNewsExpanded)}
              className="px-10 py-3 bg-white/5 border border-[#C9A55C]/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-gold-text hover:bg-[#C9A55C]/10 transition-all shadow-lg"
            >
              {isNewsExpanded ? 'Hide News Feed' : 'Launch Intelligence Feed'}
            </button>
          </div>

          {isNewsExpanded && (
            <div className="animate-fade-in space-y-12">
              {!hasApiKey ? (
                <div className="py-20 text-center bg-[#C9A55C]/5 rounded-[3rem] border border-dashed border-[#C9A55C]/20 flex flex-col items-center gap-8">
                  <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 animate-pulse">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  </div>
                  <div className="space-y-4 max-w-lg">
                    <p className="text-[10px] gold-text font-black uppercase tracking-widest leading-relaxed">Authorization Required: Strategic feeds involve specialized neural reasoning that requires an encrypted API session.</p>
                    <p className="text-white/40 text-xs italic">Please authorize your key to sync with global neural feeds.</p>
                  </div>
                  <button 
                    onClick={handleAuthorize}
                    className="px-12 py-5 gold-gradient text-black font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-2xl hover:scale-105 transition-all"
                  >
                    Authorize Strategic Feed
                  </button>
                </div>
              ) : loadingNews ? (
                <div className="py-20 text-center space-y-4">
                  <div className="w-12 h-12 border-2 border-[#C9A55C] border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-[10px] gold-text font-black uppercase tracking-widest animate-pulse">Syncing with Global Neural Feeds...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {news.map((item, idx) => (
                    <a 
                      key={idx} 
                      href={item.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="premium-card p-8 rounded-[2rem] border-white/5 group hover:border-[#C9A55C]/40 transition-all flex flex-col h-full bg-white/[0.02]"
                    >
                      <span className="text-[9px] gold-text font-black uppercase tracking-widest mb-4 opacity-40">{item.category}</span>
                      <h4 className="text-lg font-brand font-bold text-white mb-4 group-hover:gold-text transition-colors line-clamp-2">{item.title}</h4>
                      <p className="text-white/30 text-xs leading-relaxed mb-6 line-clamp-3 flex-1 italic">{item.summary}</p>
                      <div className="text-[8px] font-black uppercase tracking-widest gold-text opacity-30 group-hover:opacity-100 transition-opacity">Analyze Full Protocol →</div>
                    </a>
                  ))}
                  {news.length === 0 && !loadingNews && (
                    <div className="col-span-full text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10 flex flex-col items-center gap-6">
                      <p className="text-white/20 text-xs uppercase font-black tracking-widest">Feed synchronization delay. Re-initiating uplink...</p>
                      <button onClick={() => window.location.reload()} className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-all">Retry Link</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        <footer className="text-center py-40 border-t border-white/5 space-y-10">
           <div className="text-[10px] gold-text font-black uppercase tracking-[0.8em] opacity-30 tracking-[1em]">Summit Price Hardened: ${SUMMIT_PRICE}</div>
           <div className="flex justify-center gap-12 text-[9px] font-black uppercase tracking-[0.3em] text-white/20">
              <Link to="/faq" className="hover:text-white">Access Protocol</Link>
              <Link to="/history" className="hover:text-white">Strategic Archive</Link>
              <Link to="/profile" className="hover:text-white">Operator Hub</Link>
           </div>
        </footer>
      </div>
    </div>
  );
};

export default Dashboard;
