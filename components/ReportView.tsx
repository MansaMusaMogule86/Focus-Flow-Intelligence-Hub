import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { dbService } from '../services/dbService';
import { SavedReport } from '../types';

interface ReportViewProps {
  report: SavedReport;
  userEmail: string;
  onReset: () => void;
}

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const ReportView: React.FC<ReportViewProps> = ({ report, userEmail, onReset }) => {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [genStage, setGenStage] = useState('');
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [generatedMedia, setGeneratedMedia] = useState<{type: 'image' | 'video', url: string, mimeType?: string}[]>(report.media || []);
  const [aspectRatio, setAspectRatio] = useState<string>("16:9");
  const [imageSize, setImageSize] = useState<string>("1K");
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleCopyRaw = () => {
    navigator.clipboard.writeText(report.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const checkApiKey = async () => {
    if (typeof (window as any).aistudio?.hasSelectedApiKey === 'function') {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) await (window as any).aistudio.openSelectKey?.();
    }
  };

  const handleGenerateImage = async () => {
    await checkApiKey();
    setLoading(true);
    setGenProgress(0);
    setGenStage("Neural Canvas Initialization...");
    const url = await geminiService.generateAdvancedImage(report.content.substring(0, 300), aspectRatio, imageSize);
    if (url) {
      const updatedMedia = [{ type: 'image' as const, url, mimeType: 'image/png' }, ...generatedMedia];
      setGeneratedMedia(updatedMedia);
      // Persist to DB immediately
      const existing = await dbService.getReport(report.id);
      if (existing) {
        existing.media = updatedMedia;
        await dbService.saveReport(existing);
      }
    }
    setLoading(false);
  };

  const handleGenerateCampaignVideo = async () => {
    await checkApiKey();
    setLoading(true);
    const url = await geminiService.generateStrategicVideo(
      report.content.substring(0, 300), 
      aspectRatio === '9:16' ? '9:16' : '16:9',
      (percent, stage) => {
        setGenProgress(percent);
        setGenStage(stage);
      }
    );
    if (url) {
      const updatedMedia = [{ type: 'video' as const, url }, ...generatedMedia];
      setGeneratedMedia(updatedMedia);
      const existing = await dbService.getReport(report.id);
      if (existing) {
        existing.media = updatedMedia;
        await dbService.saveReport(existing);
      }
    }
    setLoading(false);
  };

  const handleListenBoardBrief = async () => {
    setLoading(true);
    const base64 = await geminiService.generateBoardRoomBrief(report.content);
    if (base64) {
      if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
      const ctx = audioContextRef.current;
      const audioBuffer = await decodeAudioData(decodeBase64(base64), ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.start();
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-6 md:p-10 animate-fade-in pb-32">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="premium-card rounded-[3rem] overflow-hidden shadow-2xl border-[#d4af37]/20">
          <header className="p-10 border-b border-gray-800 bg-gradient-to-r from-gray-900 to-black flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <span className="text-[10px] gold-text font-bold uppercase tracking-[0.4em]">Proprietary Strategy Environment</span>
              <h2 className="text-4xl font-brand font-bold text-white mt-2">{report.moduleName}</h2>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={handleCopyRaw} 
                className="px-8 py-3 bg-[#C9A55C]/10 border border-[#C9A55C]/40 text-[#C9A55C] text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[#C9A55C] hover:text-black transition-all shadow-lg"
              >
                {copied ? 'Protocol Copied' : 'Copy for Gemini'}
              </button>
              <button onClick={handleListenBoardBrief} disabled={loading} className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white/60 text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/10 transition-all">
                {loading ? 'Processing...' : 'Neural Briefing'}
              </button>
              <button onClick={onReset} className="px-6 py-3 gold-gradient text-black text-[10px] font-bold uppercase tracking-widest rounded-xl hover:scale-105 transition-all">Close</button>
            </div>
          </header>

          <div className="p-10 bg-black/40 border-b border-gray-900">
            <h3 className="text-[10px] gold-text font-bold uppercase tracking-widest mb-6">Asset Campaign Foundry (Veo & Imagen 4)</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
              <div className="space-y-2">
                <label className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Target Aspect</label>
                <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="w-full bg-gray-900 border border-gray-800 text-xs p-3 rounded-lg text-white focus:border-[#C9A55C] outline-none">
                  {["1:1", "9:16", "16:9"].map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="md:col-span-3 flex items-end gap-4">
                <button onClick={handleGenerateImage} disabled={loading} className="flex-1 py-3 bg-[#d4af37]/10 text-[#d4af37] text-[10px] font-bold uppercase rounded-xl border border-[#d4af37]/20 transition-all hover:bg-[#d4af37]/20">
                   Generate Strategic Imagery
                </button>
                <button onClick={handleGenerateCampaignVideo} disabled={loading} className="flex-1 py-3 bg-[#C9A55C] text-black text-[10px] font-black uppercase rounded-xl hover:scale-105 transition-all">
                   Launch Veo Campaign Video
                </button>
              </div>
            </div>

            {loading && (
              <div className="py-10 space-y-4 animate-fade-in">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-[10px] gold-text font-black uppercase tracking-widest">{genStage}</span>
                  <span className="text-[14px] text-white font-black">{genProgress}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="h-full gold-gradient shadow-[0_0_20px_rgba(201,165,92,0.5)] transition-all duration-500 ease-out" 
                    style={{ width: `${genProgress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {generatedMedia.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {generatedMedia.map((m, i) => (
                  <div key={i} className="relative rounded-2xl overflow-hidden border border-[#d4af37]/30 shadow-2xl bg-black">
                    {m.type === 'image' ? <img src={m.url} className="w-full h-auto" /> : <video src={m.url} controls className="w-full h-auto" />}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-12 prose prose-invert prose-gold max-w-none text-gray-300">
            <div className="whitespace-pre-wrap font-sans text-lg border-l-4 border-[#d4af37]/30 pl-10">
              {report.content}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportView;