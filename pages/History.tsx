
import React, { useState, useEffect } from 'react';
import { SavedReport, User } from '../types';
import { dbService } from '../services/dbService';
import ReportView from '../components/ReportView';

const History: React.FC<{ user: User }> = ({ user }) => {
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<SavedReport | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      setLoading(true);
      try {
        // GO-4: Trigger migration check
        await dbService.migrateFromLocalStorage(user.id);
        
        // Fetch from IndexedDB
        const results = await dbService.getReportsByUser(user.id);
        setReports(results);
      } catch (err) {
        console.error("Archive Load Error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadReports();
  }, [user.id]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm("Permanent erasure of this strategic asset?")) return;
    try {
      await dbService.deleteReport(id);
      setReports(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error("Delete Error:", err);
    }
  };

  const filteredReports = reports.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase()) || 
    r.moduleName.toLowerCase().includes(search.toLowerCase())
  );

  if (selectedReport) {
    return (
      <ReportView 
        report={selectedReport} 
        userEmail={user.email} 
        onReset={() => setSelectedReport(null)} 
      />
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-brand font-bold text-white uppercase tracking-tight">Strategy Archive</h2>
          <p className="text-gray-400 mt-1">Authorized intelligence repository.</p>
        </div>
        
        <div className="relative">
          <input 
            type="text" 
            placeholder="Search reports..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#d4af37] w-full md:w-64"
          />
        </div>
      </header>

      {loading ? (
        <div className="py-20 text-center gold-text animate-pulse font-black uppercase tracking-widest text-[10px]">Accessing Secure Archives...</div>
      ) : filteredReports.length === 0 ? (
        <div className="premium-card p-12 text-center rounded-3xl">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-500">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
          </div>
          <p className="text-gray-400 font-medium uppercase tracking-widest text-xs">No reports found yet.</p>
          <p className="text-gray-600 text-sm mt-1">Complete your first assessment to start building your legacy archive.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => (
            <div 
              key={report.id}
              onClick={() => setSelectedReport(report)}
              className="premium-card p-6 rounded-2xl flex items-center justify-between group cursor-pointer hover:bg-white/5 transition-all"
            >
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-lg bg-[#d4af37]/10 flex items-center justify-center gold-text mr-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                </div>
                <div>
                  <h4 className="font-bold text-white group-hover:text-[#d4af37] transition-colors">{report.title}</h4>
                  <div className="flex items-center text-[10px] text-gray-500 mt-1 uppercase tracking-widest font-bold">
                    <span>{report.moduleName}</span>
                    <span className="mx-2">•</span>
                    <span>{new Date(report.timestamp).toLocaleDateString()}</span>
                    {report.media && report.media.length > 0 && (
                      <>
                        <span className="mx-2">•</span>
                        <span className="text-gold-text">[{report.media.length} Assets]</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <button onClick={(e) => handleDelete(e, report.id)} className="p-2 text-gray-700 hover:text-red-500 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
                <div className="text-gray-600 group-hover:text-[#d4af37] transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
