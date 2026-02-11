
import React from 'react';
import { Link } from 'react-router-dom';
import { SKOOL_URL, SUMMIT_PRICE } from '../constants';

const FAQ: React.FC = () => {
  const faqs = [
    {
      q: "What is the Focus Flow Elevation (FFE) Intelligence Hub?",
      a: "FFE Hub is the elite operational ecosystem designed by Coach Kay to collapse the time between strategy and revenue. It treats your business as a high-performance system that outputs massive-value Legacy Assets."
    },
    {
      q: "What are the access tiers?",
      a: `The $${SUMMIT_PRICE} Summit Architect seat grants full annual access to the Hub's strategic implementation modules and access to the live 2-Day Virtual Implementation Summit. White-label licensing is reserved for Legacy Partners.`
    },
    {
      q: "Does the access include a license to resell?",
      a: "No. The Summit Architect seat is for personal business growth. White-label licensing is reserved for Legacy Partners. Contact us for partnership inquiries."
    },
    {
      q: "What happens during the 2-Day Summit?",
      a: "It is a live implementation intensive where Coach Kay helps you build your high-ticket funnel, VSL script, and distribution machine inside the Hub in real-time."
    },
    {
      q: "Is there a limit to how many assets I can create?",
      a: "Access is designed for a single high-ticket business operation. For enterprise-level distribution or agency use, you must upgrade to a Legacy Partner license."
    }
  ];

  return (
    <div className="min-h-screen bg-[#0A0E27] p-8 md:p-20">
      <div className="max-w-4xl mx-auto space-y-20">
        <header className="text-center">
          <span className="text-[14px] gold-text font-black uppercase tracking-[1em] mb-8 block">Operational Clarity</span>
          <h1 className="text-6xl font-brand font-bold text-white tracking-tighter mb-8">Intelligence FAQ</h1>
          <p className="text-[#FAF7F2]/40 text-xl font-light max-w-2xl mx-auto">Ensuring you have the right access level for your legacy goals.</p>
        </header>

        <div className="space-y-8">
          {faqs.map((faq, idx) => (
            <div key={idx} className="premium-card p-10 rounded-[2.5rem] border border-[#C9A55C]/10">
              <h4 className="text-xl font-bold text-white mb-6 flex items-start">
                <span className="gold-text mr-4 font-brand">Q.</span> {faq.q}
              </h4>
              <div className="text-[#FAF7F2]/60 leading-relaxed pl-8 border-l border-[#C9A55C]/20">
                <p>{faq.a}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center pt-12 flex flex-col items-center gap-8">
          <a href={SKOOL_URL} target="_blank" rel="noopener noreferrer" className="px-16 py-6 border-2 border-[#C9A55C] text-[#C9A55C] text-[10px] font-black uppercase tracking-[0.4em] rounded-2xl hover:bg-[#C9A55C]/10 transition-all">
             Join Skool Community
          </a>
          <Link to="/" className="text-[#FAF7F2]/40 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all">
            Return to Command Hub
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
