
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/dbService';
import { User, SavedReport } from '../types';

interface VaultAsset {
  type: 'image' | 'video';
  url: string;
  mimeType?: string;
  reportId: string;
  reportTitle: string;
  timestamp: number;
}

const AssetVault: React.FC<{ user: User }> = ({ user }) => {
  const [assets, setAssets] = useState<VaultAsset[]>([]);
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState<VaultAsset | null>(null);

  useEffect(() => {
    const loadAssets = async () => {
      setLoading(true);
      try {
        const reports = await dbService.getReportsByUser(user.id);
        const aggregated: VaultAsset[] = [];
        
        reports.forEach(report => {
          if (report.media && report.media.length > 0) {
            report.media.forEach(m => {
              aggregated.push({
                ...m,
                reportId: report.id,
                reportTitle: report.title,
                timestamp: report.timestamp
              });
            });
          }
        });
        
        // Sort by most recent
        setAssets(aggregated.sort((a, b) => b.timestamp - a.timestamp));
      } catch (err) {
        console.error("Vault aggregation fault:", err);
      } finally {
        setLoading(false);
      }
    };
    loadAssets();
  }, [user.id]);

  const filtered = assets.filter(a => filter === 'all' || a.type === filter);

  if (loading) {
    return (
      <div className="py-20 text-center gold-text animate-pulse font-black uppercase tracking-[0.5em] text-[10px]">
        Accessing Strategic Asset Vault...
      </div>
    );
  }

  return (
    <section className="space-y-10 animate-fade-in">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h3 className="text-[10px] font-black gold-text uppercase tracking-[0.4em] mb-2">Strategic Asset Vault</h3>
          <p className="text-[#FAF7F2]/40 text-sm font-light">Centralized repository for all generated brand intelligence.</p>
        </div>
        
        <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1 p-1">
          {(['all', 'image', 'video'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                filter === f ? 'gold-gradient text-black shadow-lg' : 'text-white/40 hover:text-white'
              }`}
            >
              {f === 'all' ? 'All Assets' : f === 'image' ? 'Imagery' : 'Cinematics'}
            </button>
          ))}
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="premium-card p-20 text-center rounded-[3rem] border-dashed border-white/10">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 text-white/20">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Vault is currently empty.</p>
          <p className="text-white/20 text-xs mt-2">Commit assets from your Strategic Briefings to populate this gallery.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((asset, idx) => (
            <div 
              key={idx} 
              onClick={() => setSelectedAsset(asset)}
              className="premium-card rounded-[2.5rem] overflow-hidden group cursor-pointer border-white/5 hover:border-[#C9A55C]/40 transition-all shadow-2xl"
            >
              <div className="aspect-video bg-black flex items-center justify-center relative">
                {asset.type === 'image' ? (
                  <img src={asset.url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={asset.reportTitle} />
                ) : (
                  <div className="w-full h-full bg-black flex items-center justify-center">
                    <video src={asset.url} className="w-full h-full object-cover opacity-60" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full bg-[#C9A55C]/20 backdrop-blur-md flex items-center justify-center border border-[#C9A55C]/40 group-hover:scale-110 transition-all">
                        <svg className="w-8 h-8 gold-text" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                      </div>
                    </div>
                  </div>
                )}
                <div className="absolute top-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-[8px] font-black gold-text uppercase tracking-widest">
                  {asset.type}
                </div>
              </div>
              <div className="p-6 space-y-2">
                <h4 className="text-sm font-bold text-white group-hover:gold-text transition-colors truncate">{asset.reportTitle}</h4>
                <p className="text-[9px] text-white/30 uppercase tracking-widest font-black">
                  {new Date(asset.timestamp).toLocaleDateString()} • Authorized Lead
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedAsset && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-6 md:p-20"
          onClick={() => setSelectedAsset(null)}
        >
          <button 
            className="absolute top-10 right-10 text-white/40 hover:text-white transition-all z-10"
            onClick={() => setSelectedAsset(null)}
          >
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          <div className="max-w-7xl w-full h-full flex flex-col items-center justify-center gap-10" onClick={e => e.stopPropagation()}>
            <div className="w-full flex-1 rounded-[3rem] overflow-hidden border-2 border-white/5 shadow-[0_0_100px_rgba(201,165,92,0.15)] bg-black flex items-center justify-center">
              {selectedAsset.type === 'image' ? (
                <img src={selectedAsset.url} className="max-w-full max-h-full object-contain" alt="Asset" />
              ) : (
                <video src={selectedAsset.url} controls autoPlay className="max-w-full max-h-full object-contain" />
              )}
            </div>
            
            <div className="text-center space-y-4">
              <span className="text-[10px] gold-text font-black uppercase tracking-[0.5em]">Origin Source Uplink</span>
              <h2 className="text-3xl font-brand font-bold text-white">{selectedAsset.reportTitle}</h2>
              <div className="flex gap-4 justify-center">
                <button 
                  onClick={() => { navigator.clipboard.writeText(selectedAsset.url); alert("Asset URL Uplinked to Clipboard"); }}
                  className="px-8 py-3 gold-gradient text-black text-[9px] font-black uppercase tracking-widest rounded-xl hover:scale-105 transition-all"
                >
                  Copy Asset Link
                </button>
                <a 
                  href={selectedAsset.url} 
                  download={`FFE_ASSET_${selectedAsset.timestamp}`}
                  className="px-8 py-3 bg-white/5 border border-white/10 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-white/10 transition-all"
                >
                  Download Master File
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AssetVault;
