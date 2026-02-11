
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { geminiService } from '../services/geminiService';

const Blog: React.FC = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);
      const news = await geminiService.fetchAINews();
      setPosts(news);
      setLoading(false);
    };
    loadNews();
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0E27] p-8 md:p-20">
      <div className="max-w-6xl mx-auto space-y-24">
        <header className="text-center">
          <span className="text-[14px] gold-text font-black uppercase tracking-[1em] mb-8 block">The Legacy Journal</span>
          <h1 className="text-6xl md:text-[8rem] font-brand font-bold text-white tracking-tighter leading-tight">Intelligence <br /> Pulse.</h1>
          <p className="text-[#FAF7F2]/40 mt-8 text-xl font-light">Real-time Google AI updates and strategic breakthroughs curated for elite operators.</p>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 space-y-6">
            <div className="w-16 h-16 border-4 border-[#C9A55C] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] gold-text font-black uppercase tracking-widest animate-pulse">Scanning Global Neural Feeds...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {posts.length > 0 ? posts.map((post, idx) => (
              <a 
                key={idx} 
                href={post.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="premium-card p-10 rounded-[3rem] group hover:cursor-pointer transition-all border border-white/5 flex flex-col"
              >
                <span className="text-[10px] gold-text font-black uppercase tracking-widest mb-6 block">{post.category} • RECENT UPDATE</span>
                <h3 className="text-2xl font-brand font-bold text-white mb-6 group-hover:gold-text transition-all leading-tight">
                  {post.title}
                </h3>
                <p className="text-[#FAF7F2]/40 text-sm leading-relaxed mb-10 flex-1">
                  {post.summary}
                </p>
                <div className="text-[10px] font-black uppercase tracking-widest text-[#F7F4ED] border-b border-[#C9A55C]/40 pb-2 group-hover:border-[#C9A55C] transition-all inline-block w-fit">
                  Review Intelligence Briefing
                </div>
              </a>
            )) : (
              <div className="col-span-full text-center py-20 bg-white/5 rounded-3xl">
                <p className="text-white/40 uppercase tracking-widest text-xs">Uplink unstable. Please try refreshing the feed.</p>
              </div>
            )}
          </div>
        )}

        <div className="bg-[#1A2642]/40 p-16 rounded-[4rem] border-2 border-[#C9A55C]/20 text-center">
           <h4 className="text-4xl font-brand font-bold text-white mb-6">Stay Ahead of the Curve</h4>
           <p className="text-[#FAF7F2]/40 mb-10 text-lg">Our intelligence pulse is updated daily with the latest breakthroughs in focus-asset automation.</p>
           <button onClick={() => window.location.reload()} className="px-16 py-6 gold-gradient text-[#0A0E27] text-[10px] font-black uppercase tracking-[0.4em] rounded-2xl">Refresh Neural Feed</button>
        </div>
      </div>
    </div>
  );
};

export default Blog;
