
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SUMMIT_PRICE } from '../constants';

const SalesPage: React.FC = () => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const salesCopy = `
# THE FOCUS FLOW ELEVATION (FFE) HERO OFFER
## LIVE 2-DAY SUMMIT & INTELLIGENCE HUB ACCESS

**STATUS:** AUTHORIZED OPERATORS ONLY
**HERO OFFER:** $${SUMMIT_PRICE} (Summit Architect)

---

### THE HEADLINE:
"Collapse 6 Months of Asset Building into 48 Hours. Build Your Legacy Assets Live with Coach Kay."

### THE HOOK:
You are a high-ticket operator. Your problem isn't lack of talent; it's the "implementation leak." You know what to do, but the technical fog of funnels, VSLs, and distribution copy keeps you playing small. Coach Kay’s FFE Hub isn't just a dashboard—it's a Neural Ecosystem that builds your legacy *with* you.

### WHAT YOU GET (THE STACK):
1. **The FFE Intelligence Hub (Annual Access):** 11 Proprietary AI modules designed to scan for leaks, prioritize decisions, and generate high-converting assets using Gemini 3 & Veo 3.1 technology.
2. **The 2-Day Virtual Summit Intensive:** Live, hand-held implementation with Coach Kay. We open the Hub and build your actual Funnel, your VSL script, and your Content Pillar in real-time.
3. **The Executive Prompt Library:** Direct uplink to the exact prompt architecture Coach Kay uses to dominate distribution across all channels.
4. **War Room Voice Access:** Real-time strategic frequency sessions with the Hub’s native audio engine for rapid-fire decision making.

### THE PHASES:
- **Phase 1: Neural Diagnostics.** Identify the exact $100K+ bottleneck in your current operation. We find the leak and fix it.
- **Phase 2: Asset Architecture.** Construct the high-converting VSL, Funnel, and Distribution Machine that pre-sells your offer while you sleep.

### THE CALL TO ACTION:
"Secure Your Summit Seat for $${SUMMIT_PRICE}. Collapse the implementation gap. Build your legacy assets live in the next Strategic Summit."

---
[CLAIM SUMMIT SEAT - $${SUMMIT_PRICE}]
  `.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(salesCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0A0E27] p-8 md:p-20">
      <div className="max-w-4xl mx-auto space-y-16">
        <header className="text-center">
          <button onClick={() => navigate('/')} className="text-[10px] gold-text font-black uppercase tracking-widest mb-10 hover:underline">← Return to Hub</button>
          <h1 className="text-5xl font-brand font-bold text-white mb-4 uppercase tracking-tighter">Strategic Sales Copy</h1>
          <p className="text-[#FAF7F2]/40 text-lg font-light italic">Validated $${SUMMIT_PRICE} Hero Offer Structure for Lovable Uplink</p>
        </header>

        <div className="premium-card p-10 rounded-[3rem] border border-[#C9A55C]/30 bg-black/40 relative group">
          <div className="absolute inset-0 bg-gold-gradient opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none"></div>
          <button 
            onClick={handleCopy}
            className="absolute top-6 right-6 px-6 py-2 gold-gradient text-[#0A0E27] text-[10px] font-black uppercase tracking-widest rounded-xl hover:scale-105 transition-all shadow-lg z-10"
          >
            {copied ? 'Copied to Clipboard' : 'Copy Full Copy'}
          </button>
          <pre className="whitespace-pre-wrap font-mono text-sm text-[#FAF7F2]/80 leading-relaxed overflow-x-auto relative">
            {salesCopy}
          </pre>
        </div>

        <div className="text-center pt-10">
           <p className="text-[10px] text-[#FAF7F2]/20 font-black uppercase tracking-[0.5em]">Coach Kay Proprietary Marketing Protocol • Authorization Level: Hero</p>
        </div>
      </div>
    </div>
  );
};

export default SalesPage;
