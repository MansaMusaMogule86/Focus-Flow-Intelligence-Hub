
import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { Message, User, Attachment } from '../types';

const GroundingSources: React.FC<{ chunks?: any[] }> = ({ chunks }) => {
  if (!chunks || chunks.length === 0) return null;
  const urls = chunks.filter(c => c.web).map(c => c.web);
  if (urls.length === 0) return null;

  return (
    <div className="mt-8 p-6 bg-[#C9A55C]/5 border border-[#C9A55C]/20 rounded-[2rem] animate-fade-in">
      <p className="text-[10px] gold-text font-black uppercase tracking-[0.4em] mb-4">Grounding Uplinks:</p>
      <div className="flex flex-wrap gap-4">
        {urls.map((u, i) => (
          <a key={i} href={u.uri} target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 bg-black/40 border border-[#C9A55C]/30 rounded-xl text-[10px] text-white hover:border-[#C9A55C] transition-all flex items-center gap-3">
            <svg className="w-3.5 h-3.5 gold-text" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
            {u.title || 'Source Uplink'}
          </a>
        ))}
      </div>
    </div>
  );
};

const GlobalChat: React.FC<{ user: User }> = ({ user }) => {
  const [messages, setMessages] = useState<(Message & { citations?: any[] })[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [tempUrl, setTempUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setIsProcessing(true);
          try {
            const transcription = await geminiService.transcribeAudio(base64Audio, 'audio/webm');
            setInput(prev => prev + (prev ? ' ' : '') + transcription);
          } catch (err) { console.error(err); } finally { setIsProcessing(false); }
        };
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (err) { console.error(err); }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
    mediaRecorderRef.current?.stream.getTracks().forEach(t => t.stop());
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachments(prev => [...prev, {
          name: file.name,
          type: 'asset',
          data: event.target?.result as string,
          mimeType: file.type || 'application/octet-stream'
        }]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleUrlUplink = () => {
    if (!tempUrl.trim()) return;
    setAttachments(prev => [...prev, {
      name: `External Uplink: ${tempUrl.substring(0, 30)}...`,
      type: 'url',
      data: tempUrl.trim(),
      mimeType: 'text/plain'
    }]);
    setTempUrl('');
    setShowUrlInput(false);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && attachments.length === 0) || isProcessing) return;

    setErrorMessage(null);
    const userMsg: Message = { role: 'user', content: input, attachments: [...attachments], timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setAttachments([]);
    setIsProcessing(true);

    const placeholderAssistant: Message & { citations?: any[] } = {
      role: 'assistant',
      content: '',
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, placeholderAssistant]);

    try {
      const stream = geminiService.generateResponseStream(
        "You are the Coach Kay Tactical Hub. Use deep reasoning and multimodal analysis to solve complex problems. Analyze links if provided.",
        messages,
        input,
        userMsg.attachments,
        true
      );
      
      let fullText = "";
      for await (const chunk of stream) {
        if (chunk.error) {
          setErrorMessage(chunk.error);
          setMessages(prev => prev.slice(0, -1)); // Remove the empty placeholder
          break;
        }

        fullText = chunk.text;
        setMessages(prev => {
          const updated = [...prev];
          const lastIndex = updated.length - 1;
          updated[lastIndex] = {
            ...updated[lastIndex],
            content: fullText,
            citations: chunk.groundingChunks || updated[lastIndex].citations
          };
          return updated;
        });
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Neural Link Disturbance. Re-authorizing frequency.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0A0E27]">
      {/* ERROR TOAST */}
      {errorMessage && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-[60] animate-fade-in">
          <div className="bg-red-500/20 border-2 border-red-500/50 backdrop-blur-2xl px-12 py-6 rounded-3xl flex items-center gap-6 shadow-2xl">
             <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
             <span className="text-[11px] font-black text-white uppercase tracking-[0.2em]">{errorMessage}</span>
             <button onClick={() => setErrorMessage(null)} className="text-white/40 hover:text-white ml-4">×</button>
          </div>
        </div>
      )}

      <header className="p-8 md:p-12 border-b border-[#C9A55C]/10 bg-[#0A0E27]/80 backdrop-blur-xl z-20 flex justify-between items-end">
        <div>
          <h2 className="text-3xl md:text-5xl font-brand font-bold text-[#F7F4ED] tracking-tighter uppercase">Tactical Hub</h2>
          <p className="text-[10px] md:text-xs gold-text uppercase tracking-[0.5em] font-black mt-3">Direct Neural Link Established</p>
        </div>
        <div className="hidden md:block">
           <div className="flex items-center gap-3 px-6 py-3 bg-[#C9A55C]/10 border border-[#C9A55C]/30 rounded-full">
              <div className="w-2 h-2 bg-[#C9A55C] rounded-full animate-pulse"></div>
              <span className="text-[9px] gold-text font-black uppercase tracking-widest">Protocol Sync Active</span>
           </div>
        </div>
      </header>
      
      <div className="flex-1 overflow-y-auto p-8 md:p-16 space-y-12 max-w-7xl mx-auto w-full no-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
            {m.role === 'user' ? (
              <div className="max-w-[85%] p-10 rounded-[3rem] bg-[#1A2642]/60 border-2 border-[#C9A55C]/40 text-white shadow-2xl">
                <span className="text-[10px] gold-text font-black uppercase tracking-widest block mb-4 opacity-60">Strategic Operator</span>
                <p className="text-xl leading-relaxed font-light">{m.content}</p>
              </div>
            ) : (
              m.content || isProcessing ? (
                <div className="w-full max-w-6xl bg-[#1A2642]/20 border border-[#C9A55C]/30 rounded-[3.5rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.5)] backdrop-blur-3xl transition-all hover:border-[#C9A55C]/60">
                  <div className="px-12 py-8 border-b border-[#C9A55C]/20 bg-[#C9A55C]/5 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-black text-[12px] font-black">K</div>
                        <h4 className="text-[11px] gold-text font-black uppercase tracking-[0.5em]">Coach Kay Intelligence Artifact</h4>
                    </div>
                  </div>
                  <div className="p-16">
                    <p className="text-2xl leading-[1.6] font-light text-[#F7F4ED] whitespace-pre-wrap selection:bg-[#C9A55C] selection:text-black min-h-[1.5em]">
                        {m.content}
                    </p>
                    <GroundingSources chunks={m.citations} />
                  </div>
                </div>
              ) : null
            )}
          </div>
        ))}
        {isProcessing && !messages[messages.length-1].content && (
          <div className="text-center py-10">
             <div className="gold-text text-[11px] font-black uppercase tracking-[1em] animate-pulse">Neural Engine Synthesizing Tactical Response...</div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-10 border-t border-[#C9A55C]/10 bg-[#0A0E27]/98 backdrop-blur-3xl">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center gap-4 mb-8">
            <button onClick={isRecording ? stopRecording : startRecording} className={`px-6 py-3 rounded-2xl border-2 transition-all flex items-center ${isRecording ? 'bg-red-600 border-red-400 text-white' : 'border-[#C9A55C]/30 text-[#FAF7F2]/50 hover:text-white hover:border-[#C9A55C]'}`}>
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-20a3 3 0 013 3v10a3 3 0 01-3 3 3 3 0 01-3-3V5a3 3 0 013-3z" /></svg>
              <span className="text-[10px] font-black uppercase tracking-widest">{isRecording ? 'Listening...' : 'Voice Command'}</span>
            </button>
            <label className="px-6 py-3 rounded-2xl border-2 border-[#C9A55C]/30 text-[#FAF7F2]/50 flex items-center cursor-pointer hover:border-[#C9A55C] hover:text-white transition-all">
              <input type="file" multiple onChange={handleFileUpload} className="hidden" />
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" /></svg>
              <span className="text-[10px] font-black uppercase tracking-widest">Inject Data</span>
            </label>
            <button onClick={() => setShowUrlInput(!showUrlInput)} className="px-6 py-3 rounded-2xl border-2 border-[#C9A55C]/30 text-[#FAF7F2]/50 flex items-center hover:border-[#C9A55C] hover:text-white transition-all">
               <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
               <span className="text-[10px] font-black uppercase tracking-widest">Uplink URL</span>
            </button>
          </div>

          <form onSubmit={handleSend} className="relative">
            <textarea
              value={input} onChange={(e) => setInput(e.target.value)}
              placeholder="Submit command to tactical engine..."
              className="w-full bg-[#0A0E27]/80 border-2 border-[#C9A55C]/20 rounded-[3.5rem] py-10 pl-14 pr-36 text-[#F7F4ED] focus:outline-none focus:border-[#C9A55C] transition-all resize-none min-h-[160px] shadow-2xl text-2xl font-light no-scrollbar"
            />
            <button type="submit" disabled={isProcessing} className="absolute right-10 bottom-10 gold-gradient text-[#0A0E27] p-7 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GlobalChat;
