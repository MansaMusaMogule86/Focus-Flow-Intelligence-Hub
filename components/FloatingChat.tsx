
import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { Message, User } from '../types';
import { SUPPORT_EMAIL } from '../constants';

interface FloatingChatProps {
  user: User;
}

const FloatingChat: React.FC<FloatingChatProps> = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    const userMsg: Message = { role: 'user', content: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsProcessing(true);

    try {
      const response = await geminiService.generateResponse(
        `You are Coach Kay's Instant Uplink Assistant. Use MAXIMUM INTELLIGENCE REASONING. If you cannot solve a technical issue or if the user is stuck, direct them to ${SUPPORT_EMAIL} immediately. Be concise, executive, and decisive.`,
        messages,
        input,
        [],
        false
      );
      setMessages(prev => [...prev, { role: 'assistant', content: response.text, timestamp: Date.now() }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: `Neural link interrupted. For immediate assistance, please email our executive support team at ${SUPPORT_EMAIL}.`, timestamp: Date.now() }]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={`fixed bottom-4 md:bottom-10 right-4 md:right-10 z-[60] flex flex-col items-end transition-all ${isOpen ? 'w-[calc(100vw-2rem)] md:w-[400px]' : 'w-auto'}`}>
      {isOpen && (
        <div className="mb-4 md:mb-6 w-full h-[70vh] md:h-[550px] premium-card rounded-[2rem] md:rounded-[2.5rem] flex flex-col overflow-hidden animate-fade-in shadow-[0_40px_100px_rgba(0,0,0,0.5)] border-2 border-[#C9A55C]/40">
          <header className="p-4 md:p-6 gold-gradient flex justify-between items-center">
            <div>
              <h3 className="text-[#0A0E27] font-black text-[10px] md:text-xs uppercase tracking-widest">Instant Uplink</h3>
              <p className="text-[#0A0E27]/60 text-[7px] md:text-[8px] font-bold uppercase tracking-widest mt-0.5 md:mt-1">Coach Kay Intelligence</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-[#0A0E27] hover:scale-110 transition-all">
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-[#0A0E27]/90">
            {messages.length === 0 && (
              <div className="text-center py-10 md:py-16 opacity-20">
                <p className="text-[9px] md:text-xs font-bold uppercase tracking-widest">Awaiting Strategic Query...</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 md:p-4 rounded-xl md:rounded-2xl text-[10px] md:text-xs leading-relaxed ${m.role === 'user' ? 'bg-[#C9A55C]/10 border border-[#C9A55C]/30 text-white' : 'bg-white/5 border border-white/5 text-[#FAF7F2]/70'}`}>
                  {m.content}
                </div>
              </div>
            ))}
            {isProcessing && <div className="text-[7px] md:text-[8px] gold-text animate-pulse font-black uppercase tracking-widest">Deep Reasoning...</div>}
          </div>

          <form onSubmit={handleSend} className="p-4 md:p-6 bg-[#0A0E27] border-t border-white/5">
            <div className="relative">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type command..."
                className="w-full bg-white/5 border-2 border-[#C9A55C]/10 rounded-full py-2.5 md:py-3 px-5 md:px-6 text-[10px] md:text-xs text-white focus:outline-none focus:border-[#C9A55C] transition-all"
              />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 gold-text">
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
              </button>
            </div>
          </form>
        </div>
      )}

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 md:w-20 md:h-20 rounded-full gold-gradient shadow-[0_20px_50px_rgba(201,165,92,0.4)] flex items-center justify-center text-[#0A0E27] hover:scale-110 active:scale-95 transition-all relative z-50 ${isOpen ? 'rotate-90' : 'rotate-0'}`}
      >
        <svg className="w-6 h-6 md:w-10 md:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        {!isOpen && <span className="absolute -top-0.5 -right-0.5 md:-top-1 md:-right-1 w-4 h-4 md:w-6 md:h-6 bg-red-500 rounded-full border-2 md:border-4 border-[#0A0E27] animate-pulse"></span>}
      </button>
    </div>
  );
};

export default FloatingChat;
