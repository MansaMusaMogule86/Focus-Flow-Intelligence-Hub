
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MODULES, ICONS } from '../constants';
import { dbService } from '../services/dbService';

const MasterGuide: React.FC = () => {
  const navigate = useNavigate();
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    const checkProgress = async () => {
      const reports = await dbService.getReportsByUser('all');
      setCompletedIds(reports.map(r => r.moduleId));
    };
    checkProgress();
  }, []);

  const day1Modules = MODULES.filter(m => m.summitDay === 1);
  const day2Modules = MODULES.filter(m => m.summitDay === 2);

  const ModuleCard = ({ moduleId, index, day }: { moduleId: string, index: number, day: number }) => {
    const module = MODULES.find(m => m.id === moduleId);
    if (!module) return null;
    const isCompleted = completedIds.includes(moduleId);

    return (
      <div key={module.id} className={`premium-card p-12 rounded-[3rem] border transition-all duration-700 group ${isCompleted ? 'border-green-500/20 bg-green-500/[0.02]' : 'border-[#C9A55C]/10 hover:border-[#C9A55C]/40'}`}>
        <div className="flex flex-col lg:flex-row gap-10 items-start lg:items-center">
          <div className={`w-24 h-24 rounded-[1.5rem] flex items-center justify-center border group-hover:scale-105 transition-transform shrink-0 relative ${isCompleted ? 'bg-green-500/5 text-green-500 border-green-500/20' : 'bg-[#C9A55C]/5 gold-text border-[#C9A55C]/20'}`}>
            <div className="absolute -top-2 -left-2 w-7 h-7 bg-[#0A0E27] border border-[#C9A55C]/40 rounded-full flex items-center justify-center text-[8px] font-black gold-text shadow-xl">
              {index + 1 < 10 ? `0${index + 1}` : index + 1}
            </div>
            <div className="w-12 h-12 opacity-60 group-hover:opacity-100 transition-opacity">{(ICONS as any)[module.icon]}</div>
          </div>
          <div className="flex-1 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h3 className="text-3xl font-brand font-bold text-white group-hover:gold-text transition-colors duration-700 tracking-tight">{module.title}</h3>
              {isCompleted ? (
                <span className="px-5 py-2 bg-green-500/10 border border-green-500/20 rounded-full text-green-500 text-[9px] font-black uppercase tracking-widest w-fit">
                  Asset Secured
                </span>
              ) : (
                <span className="px-5 py-2 bg-[#C9A55C]/10 border border-[#C9A55C]/20 rounded-full gold-text text-[9px] font-black uppercase tracking-widest w-fit opacity-60">
                   Awaiting Implementation
                </span>
              )}
            </div>
            <p className="text-lg text-[#FAF7F2]/40 font-light leading-relaxed italic">{module.description}</p>
          </div>
          <button 
            onClick={() => navigate(`/module/${module.id}`)}
            className={`px-12 py-5 border ${isCompleted ? 'border-white/10 text-white/30' : 'border-[#C9A55C]/40 text-[#C9A55C]'} text-[10px] font-black uppercase tracking-[0.4em] rounded-xl hover:bg-[#C9A55C] hover:text-[#0A0E27] transition-all whitespace-nowrap`}
          >
            {isCompleted ? 'Audit Result' : 'Initiate'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0A0E27] p-8 md:p-32">
      <div className="max-w-6xl mx-auto space-y-40">
        
        <header className="text-center relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[#C9A55C]/5 blur-[300px] -z-10"></div>
          <span className="text-[12px] gold-text font-black uppercase tracking-[1.2em] mb-8 block opacity-40">The Implementation Spine</span>
          <h1 className="text-5xl md:text-[7rem] font-brand font-bold text-white tracking-tighter leading-[0.9] uppercase max-w-5xl mx-auto mb-10">Summit <br /> <span className="gold-text font-light italic text-4xl md:text-6xl tracking-widest">Blueprint.</span></h1>
          <p className="text-[#FAF7F2]/40 text-2xl font-light max-w-4xl mx-auto leading-relaxed italic">Transforming from Operator to Architect in 48 hours. A linear progression through Legacy Asset construction.</p>
        </header>

        {/* DAY 1: THE NEURAL FOUNDATION */}
        <section className="space-y-24">
          <div className="flex flex-col items-center gap-6">
             <div className="px-10 py-3 bg-[#C9A55C]/10 border border-[#C9A55C]/40 rounded-full">
                <span className="text-[12px] gold-text font-black uppercase tracking-[0.8em]">Day 01: Diagnostics & Logic</span>
             </div>
             <p className="text-white/20 text-[10px] uppercase font-bold tracking-[0.5em]">Focus: Identifying Bottlenecks & Strategic Priority</p>
          </div>
          <div className="space-y-10">
            {day1Modules.map((mod, i) => (
              <ModuleCard key={mod.id} moduleId={mod.id} index={i} day={1} />
            ))}
          </div>
        </section>

        {/* DAY 2: THE ASSET FOUNDRY */}
        <section className="space-y-24">
          <div className="flex flex-col items-center gap-6">
             <div className="px-10 py-3 bg-[#C9A55C]/10 border border-[#C9A55C]/40 rounded-full">
                <span className="text-[12px] gold-text font-black uppercase tracking-[0.8em]">Day 02: Construction & Dominance</span>
             </div>
             <p className="text-white/20 text-[10px] uppercase font-bold tracking-[0.5em]">Focus: Building the Revenue Engine & Market Reach</p>
          </div>
          <div className="space-y-10">
            {day2Modules.map((mod, i) => (
              <ModuleCard key={mod.id} moduleId={mod.id} index={i} day={2} />
            ))}
          </div>
        </section>

        <footer className="text-center py-24 flex flex-col items-center gap-10 border-t border-white/5 pt-32">
           <div className="w-16 h-16 opacity-20">{ICONS.Legacy}</div>
           <button onClick={() => navigate('/')} className="text-[11px] text-[#FAF7F2]/20 font-black uppercase tracking-[1em] transition-all hover:text-[#C9A55C]">Finalize Blueprint</button>
        </footer>
      </div>
    </div>
  );
};

export default MasterGuide;
