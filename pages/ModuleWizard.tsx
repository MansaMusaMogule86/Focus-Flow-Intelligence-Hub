
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MODULES, GOOGLE_LABS_URL, PROMPTS_UPLINK } from '../constants';
import { User, Message, Attachment, SavedReport } from '../types';
import { geminiService } from '../services/geminiService';
import { dbService } from '../services/dbService';
import ReportView from '../components/ReportView';

interface ModuleWizardProps {
  user: User;
}

const ModuleWizard: React.FC<ModuleWizardProps> = ({ user }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [module, setModule] = useState(MODULES.find(m => m.id === id));
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [finalReport, setFinalReport] = useState<SavedReport | null>(null);
  const [userMessageCount, setUserMessageCount] = useState(0);
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const MAX_MESSAGES = 8;

  useEffect(() => {
    const foundModule = MODULES.find(m => m.id === id);
    if (!foundModule) {
      navigate('/');
      return;
    }
    setModule(foundModule);

    const loadDraft = async () => {
      const draft = await dbService.getDraft(foundModule.id);
      if (draft) {
        setMessages(draft.messages);
        setAttachments(draft.attachments || []);
        setUserMessageCount(draft.messages.filter(m => m.role === 'user').length);
      } else {
        setMessages([{
          role: 'assistant',
          content: foundModule.initialQuestion,
          timestamp: Date.now()
        }]);
      }
      
      const savedNotes = localStorage.getItem(`ffe_notes_${foundModule.id}`);
      if (savedNotes) setNotes(savedNotes);
    };
    loadDraft();
  }, [id, navigate]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (module && messages.length > 1) {
      dbService.upsertDraft({
        moduleId: module.id,
        userId: user.id,
        messages,
        isUnlocked: false,
        attachments,
        timestamp: Date.now()
      });
    }
    const count = messages.filter(m => m.role === 'user').length;
    setUserMessageCount(count);
  }, [messages, attachments, module, user.id]);

  useEffect(() => {
    if (module) {
      localStorage.setItem(`ffe_notes_${module.id}`, notes);
    }
  }, [notes, module]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && attachments.length === 0) || isProcessing || !module || userMessageCount >= MAX_MESSAGES) return;

    setErrorMessage(null);
    const userMsg: Message = { role: 'user', content: input, attachments: [...attachments], timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    const currentAttachments = [...attachments];
    setAttachments([]);
    setIsProcessing(true);

    try {
      const response = await geminiService.generateResponse(
        module.systemPrompt,
        messages,
        userMsg.content,
        userMsg.attachments
      );
      setMessages(prev => [...prev, { role: 'assistant', content: response.text, timestamp: Date.now() }]);
    } catch (err: any) {
      console.error("Neural Link Fault:", err);
      setErrorMessage(err.message || "Uplink Error. Check Authorization.");
      // Rollback last user message if AI failed so it doesn't count against limit
      setMessages(prev => prev.slice(0, -1));
      setInput(userMsg.content);
      setAttachments(currentAttachments);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachments(prev => [...prev, {
          name: file.name,
          type: 'asset',
          data: event.target?.result as string,
          mimeType: file.type
        }]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleFinalize = async () => {
    if (!module || isProcessing) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const content = await geminiService.finalizeReport(module.systemPrompt, messages);
      const report: SavedReport = {
        id: Math.random().toString(36).substr(2, 9),
        userId: user.id,
        moduleId: module.id,
        moduleName: module.title,
        title: `${module.title} Strategic Briefing`,
        content,
        timestamp: Date.now(),
        media: []
      };
      await dbService.saveReport(report);
      await dbService.deleteDraft(module.id);
      setFinalReport(report);
    } catch (err: any) {
      console.error("Finalization Fault:", err);
      setErrorMessage(err.message || "Synthesis Error. Check Authorization.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (finalReport) {
    return <ReportView report={finalReport} userEmail={user.email} onReset={() => navigate('/history')} />;
  }

  if (!module) return null;

  return (
    <div className="flex h-screen bg-[#0A0E27] overflow-hidden">
      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col relative min-w-0">
        <header className="p-8 md:p-12 border-b border-[#C9A55C]/10 flex justify-between items-center bg-[#0A0E27]/80 backdrop-blur-xl z-20">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <span className="text-[10px] gold-text font-black uppercase tracking-[0.5em]">Day 0{module.summitDay} Classroom Step</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-brand font-bold text-white uppercase tracking-tight">{module.title}</h2>
            <div className="flex items-center gap-4 mt-2">
              <span className={`text-[10px] font-black uppercase tracking-widest ${userMessageCount >= MAX_MESSAGES ? 'text-red-500 animate-pulse' : 'gold-text opacity-40'}`}>
                Classroom Progress: {userMessageCount}/{MAX_MESSAGES}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {errorMessage && (
              <span className="text-[10px] text-red-500 font-bold uppercase tracking-widest animate-pulse px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-xl">
                Uplink Offline
              </span>
            )}
            <button 
              onClick={handleFinalize} 
              disabled={messages.length < 2 || isProcessing} 
              className="px-8 md:px-12 py-3 md:py-4 gold-gradient text-[#0A0E27] text-[10px] font-black uppercase tracking-widest rounded-xl hover:scale-105 transition-all disabled:opacity-20 shadow-xl"
            >
              {isProcessing ? 'Synthesizing...' : 'Finalize Asset'}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 md:p-16 space-y-12 w-full no-scrollbar">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              {m.role === 'user' ? (
                <div className="max-w-[85%] p-8 md:p-10 rounded-[2.5rem] bg-[#1A2642]/60 border-2 border-[#C9A55C]/40 text-white shadow-2xl">
                  <p className="text-xl leading-relaxed font-light">{m.content}</p>
                  {m.attachments?.map((att, ai) => (
                    <div key={ai} className="mt-6 p-5 bg-black/40 rounded-2xl border border-white/10 flex items-center gap-4">
                      <div className="w-8 h-8 gold-text opacity-40">
                         <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      </div>
                      <span className="text-[10px] text-white/40 uppercase tracking-widest font-black truncate">{att.name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="w-full max-w-5xl bg-[#1A2642]/20 border border-[#C9A55C]/30 rounded-[3rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.5)] backdrop-blur-3xl">
                  <div className="px-10 py-5 border-b border-[#C9A55C]/10 bg-[#C9A55C]/5 flex items-center gap-5">
                    <div className="w-8 h-8 rounded-full gold-gradient flex items-center justify-center text-black text-[10px] font-black">K</div>
                    <h4 className="text-[9px] gold-text font-black uppercase tracking-[0.5em]">Coach Kay Classroom Note</h4>
                  </div>
                  <div className="p-10 md:p-12">
                    <p className="text-xl leading-[1.6] font-light text-[#F7F4ED] whitespace-pre-wrap italic opacity-80 mb-8 pb-8 border-b border-white/5">{module.architectDefinition}</p>
                    <p className="text-2xl leading-[1.6] font-light text-[#F7F4ED] whitespace-pre-wrap">{m.content}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
          {isProcessing && (
             <div className="text-center py-10">
                <div className="gold-text text-[11px] font-black uppercase tracking-[1em] animate-pulse">Classroom Engine Processing Implementation...</div>
             </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <footer className="p-10 border-t border-[#C9A55C]/10 bg-[#0A0E27]/98 backdrop-blur-3xl">
          <div className="max-w-5xl mx-auto">
            {userMessageCount < MAX_MESSAGES ? (
              <form onSubmit={handleSend} className="relative flex items-center gap-6">
                <div className="flex flex-col gap-4">
                  <label className="p-6 bg-white/5 border-2 border-[#C9A55C]/40 rounded-[2rem] cursor-pointer hover:bg-[#C9A55C]/10 transition-all text-gold-text flex items-center justify-center shadow-xl">
                    <input type="file" multiple onChange={handleFileUpload} className="hidden" />
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" /></svg>
                  </label>
                  <div className="text-[8px] gold-text font-black uppercase tracking-widest text-center opacity-40">Upload</div>
                </div>

                <div className="flex-1 relative">
                  <div className="absolute left-6 top-4 text-[9px] gold-text font-black opacity-30 select-none uppercase tracking-widest">
                    Implementation Interaction {userMessageCount + 1}/{MAX_MESSAGES}
                  </div>
                  <textarea 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Provide implementation data for analysis..."
                    className="w-full bg-white/5 border-2 border-white/10 rounded-[2.5rem] pt-12 pb-8 px-8 text-white text-xl font-light focus:outline-none focus:border-[#C9A55C] transition-all resize-none h-32 no-scrollbar shadow-xl"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(e as any);
                      }
                    }}
                  />
                  {attachments.length > 0 && (
                    <div className="absolute right-32 bottom-6 flex gap-2">
                       {attachments.map((a, i) => (
                         <div key={i} className="px-3 py-1 bg-white/10 rounded-full text-[8px] gold-text border border-[#C9A55C]/20">{a.name.substring(0, 10)}...</div>
                       ))}
                    </div>
                  )}
                </div>
                <button 
                  type="submit" 
                  disabled={isProcessing || (!input.trim() && attachments.length === 0)} 
                  className="p-8 gold-gradient text-[#0A0E27] rounded-[2rem] shadow-2xl hover:scale-110 active:scale-95 transition-all disabled:opacity-20"
                >
                   <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
              </form>
            ) : (
              <button 
                onClick={handleFinalize}
                disabled={isProcessing}
                className="w-full py-10 gold-gradient text-[#0A0E27] font-black uppercase tracking-[0.8em] text-xl rounded-[3rem] shadow-[0_40px_100px_rgba(201,165,92,0.3)] hover:scale-[1.02] transition-all disabled:opacity-50"
              >
                {isProcessing ? 'Finalizing Legacy Asset...' : 'Secure Classroom Asset'}
              </button>
            )}
          </div>
        </footer>
      </div>

      {/* IMPLEMENTATION DOCK (PERSISTENT SIDEBAR) */}
      <aside className="w-96 bg-[#0B162C] border-l border-white/10 flex flex-col hidden xl:flex animate-fade-in">
        <div className="p-8 border-b border-white/10">
          <h3 className="text-[11px] gold-text font-black uppercase tracking-[0.4em] mb-8">Implementation Dock</h3>
          <div className="space-y-4">
            <a 
              href={GOOGLE_LABS_URL} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center justify-between w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl group hover:border-[#C9A55C]/40 transition-all"
            >
              <span className="text-[9px] text-white/40 font-black uppercase tracking-widest group-hover:text-white transition-colors">Google Labs (Gemini)</span>
              <svg className="w-4 h-4 gold-text opacity-30 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
            </a>
            <a 
              href={PROMPTS_UPLINK} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center justify-between w-full px-6 py-4 bg-[#C9A55C]/5 border border-[#C9A55C]/20 rounded-xl group hover:border-[#C9A55C] transition-all"
            >
              <span className="text-[9px] gold-text font-black uppercase tracking-widest">Coach Kay Prompts</span>
              <svg className="w-4 h-4 gold-text opacity-30 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
            </a>
          </div>
        </div>

        <div className="flex-1 flex flex-col p-8 space-y-6 overflow-hidden">
           <div className="flex items-center justify-between">
              <span className="text-[10px] text-white/20 font-black uppercase tracking-[0.2em]">Quick Classroom Notes</span>
              <button 
                onClick={() => setNotes('')}
                className="text-[8px] text-white/10 hover:text-red-500/40 uppercase font-black"
              >
                Clear Pad
              </button>
           </div>
           <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Document classroom breakthroughs here..."
            className="flex-1 w-full bg-[#0A0E27]/50 border border-white/5 rounded-2xl p-6 text-sm text-[#F7F4ED]/60 font-light italic focus:outline-none focus:border-[#C9A55C]/20 transition-all resize-none no-scrollbar leading-relaxed"
           />
        </div>

        <div className="p-10 border-t border-white/5 bg-[#0A0E27]/30 text-center">
           <p className="text-[8px] text-white/10 font-black uppercase tracking-[0.5em]">Authorized Frequency Active</p>
        </div>
      </aside>
    </div>
  );
};

export default ModuleWizard;
