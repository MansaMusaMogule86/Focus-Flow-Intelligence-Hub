
import React, { useState, useRef } from 'react';
import { User, UserRole } from '../types';
import AssetVault from '../components/AssetVault';

interface ProfileProps {
  user: User;
  onUpdateUser: (u: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState<'identity' | 'vault'>('identity');
  const [copiedTags, setCopiedTags] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const seoTags = `
<!-- Focus Flow Elevation (FFE) Intelligence Hub Generated Meta Tags -->
<title>${user.name} | Legacy Blueprint Portfolio</title>
<meta name="description" content="Strategic legacy assets powered by Coach Kay's FFE Intelligence Hub ecosystem.">
<meta name="keywords" content="Coach Kay, FFE Hub, Focus Flow Elevation, Legacy Blueprint, Revenue Engine, High-Ticket Funnel">
<meta name="author" content="${user.name}">
<meta name="robots" content="index, follow">
<meta property="og:title" content="${user.name} | Strategic Hub">
<meta property="og:description" content="Authorized strategic assets by Coach Kay.">
  `.trim();

  const handleDownloadTags = () => {
    const blob = new Blob([seoTags], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SEO_TAGS_${user.name.toUpperCase().replace(/\s+/g, '_')}.html`;
    a.click();
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const updatedUser = { ...user, avatar: base64String };
      onUpdateUser(updatedUser);
      localStorage.setItem('coach_kay_user', JSON.stringify(updatedUser));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto pb-32">
      <header className="mb-16 flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
        <div>
          <span className="text-[10px] gold-text font-bold uppercase tracking-[0.5em] mb-3 block">FFE Hub Command Control</span>
          <h2 className="text-5xl font-brand font-bold text-[#F7F4ED] tracking-tighter">Command Profile</h2>
          <p className="text-[#FAF7F2]/40 mt-2 text-lg font-light">Manage your executive focus and strategic intelligence credentials.</p>
        </div>
        
        <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1.5 self-start md:self-auto">
          <button 
            onClick={() => setActiveTab('identity')}
            className={`px-10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeTab === 'identity' ? 'gold-gradient text-black shadow-xl' : 'text-white/40 hover:text-white'
            }`}
          >
            Identity Matrix
          </button>
          <button 
            onClick={() => setActiveTab('vault')}
            className={`px-10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeTab === 'vault' ? 'gold-gradient text-black shadow-xl' : 'text-white/40 hover:text-white'
            }`}
          >
            Asset Vault
          </button>
        </div>
      </header>

      {activeTab === 'identity' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-fade-in">
          <div className="lg:col-span-2 space-y-10">
            <section className="premium-card p-10 rounded-[3rem]">
              <h3 className="text-[10px] font-black gold-text uppercase tracking-[0.4em] mb-10">Operator Identity</h3>
              
              <div className="flex flex-col md:flex-row gap-10 items-center mb-10 pb-10 border-b border-white/5">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-[2.5rem] border-2 border-[#C9A55C]/30 overflow-hidden shadow-2xl transition-all group-hover:border-[#C9A55C]">
                    <img 
                      src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} 
                      alt="avatar" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-2 -right-2 bg-[#C9A55C] text-[#0A0E27] p-2.5 rounded-xl shadow-xl hover:scale-110 transition-all border border-white/20"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleAvatarUpload} 
                  />
                </div>
                <div className="text-center md:text-left">
                  <p className="text-[10px] gold-text font-black uppercase tracking-[0.3em] mb-1">Authorization Tier</p>
                  <h4 className="text-3xl font-brand font-bold text-white mb-2">{user.role === UserRole.ADMIN ? 'Lead Architect' : 'Strategic Operator'}</h4>
                  <p className="text-[#FAF7F2]/30 text-xs font-bold uppercase tracking-widest">{user.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[9px] font-bold text-[#FAF7F2]/20 uppercase tracking-widest">Operator Name</label>
                  <div className="bg-[#0A0E27]/50 border border-white/5 rounded-2xl px-6 py-4 text-[#F7F4ED] font-bold uppercase tracking-widest text-xs">{user.name}</div>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-bold text-[#FAF7F2]/20 uppercase tracking-widest">Access Status</label>
                  <div className="bg-[#0A0E27]/50 border border-white/5 rounded-2xl px-6 py-4 text-[#C9A55C] font-bold text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#C9A55C] rounded-full animate-pulse"></div>
                    Authorized Sync Active
                  </div>
                </div>
              </div>
            </section>

            {user.role === UserRole.ADMIN && (
              <section className="premium-card p-10 rounded-[3rem] border-2 border-[#C9A55C]/40 bg-[#C9A55C]/5">
                 <div className="flex items-center gap-4 mb-8">
                   <div className="p-3 bg-[#C9A55C] text-[#0A0E27] rounded-2xl shadow-lg">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                   </div>
                   <div>
                      <h3 className="text-[10px] font-black gold-text uppercase tracking-[0.4em]">Proprietary Admin Tool</h3>
                      <h4 className="text-2xl font-brand font-bold text-white tracking-tight">FFE Hub SEO Exporter</h4>
                   </div>
                 </div>
                 <p className="text-sm text-[#FAF7F2]/60 mb-10 leading-relaxed">
                   Export custom-branded SEO meta-tags for high-authority funnels. Restricted to Lead Architects.
                 </p>
                 <div className="bg-black/50 p-6 rounded-2xl font-mono text-[10px] text-[#C9A55C]/60 overflow-hidden mb-8 max-h-32 border border-white/5">
                    {seoTags}
                 </div>
                 <div className="flex gap-4">
                   <button onClick={handleDownloadTags} className="flex-1 py-4 gold-gradient text-[#0A0E27] font-black uppercase text-[9px] tracking-[0.3em] rounded-xl hover:scale-105 transition-all">Download Tags</button>
                   <button onClick={() => { navigator.clipboard.writeText(seoTags); setCopiedTags(true); setTimeout(() => setCopiedTags(false), 2000); }} className="flex-1 py-4 border border-[#C9A55C]/30 gold-text font-black uppercase text-[9px] tracking-[0.3em] rounded-xl hover:bg-[#C9A55C]/10">
                      {copiedTags ? 'Copied' : 'Copy to Clipboard'}
                   </button>
                 </div>
              </section>
            )}
          </div>

          <div className="space-y-10">
             <div className="premium-card p-10 rounded-[3rem] border-2 border-[#C9A55C]/30 text-center">
                <div className="w-20 h-20 gold-gradient rounded-full mx-auto flex items-center justify-center text-[#0A0E27] mb-8 shadow-2xl">
                   <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>
                </div>
                <h4 className="text-2xl font-bold text-white mb-2">Focus Velocity</h4>
                <p className="text-[10px] gold-text uppercase tracking-widest font-black mb-10">Status: Elite Operator</p>
                
                <div className="space-y-4 text-left">
                   {[
                      { label: 'Strategic Runs', val: '14' },
                      { label: 'Legacy Briefs', val: '8' },
                      { label: 'Asset Blocks', val: '3' }
                   ].map((s, i) => (
                      <div key={i} className="flex justify-between border-b border-white/5 pb-3">
                         <span className="text-[10px] text-[#FAF7F2]/40 uppercase font-bold tracking-widest">{s.label}</span>
                         <span className="text-[10px] gold-text font-black">{s.val}</span>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      ) : (
        <AssetVault user={user} />
      )}
    </div>
  );
};

export default Profile;
