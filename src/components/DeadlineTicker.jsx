import React from 'react';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';

const deadlines = [
  { text: 'GSTR-1 (April) - Due in 3 days', type: 'urgent', date: 'May 11' },
  { text: 'GSTR-3B (April) - Coming up next week', type: 'warning', date: 'May 20' },
  { text: 'TDS Payment - 2 days remaining', type: 'urgent', date: 'May 07' },
  { text: 'CMP-08 (Q4) - Successfully Filed', type: 'success', date: 'Apr 18' },
  { text: 'Annual Return GSTR-9 - Extended', type: 'info', date: 'June 30' },
];

const DeadlineTicker = () => {
  return (
    <div className="w-full bg-[#0A0F1E]/40 border-b border-white/5 relative z-[110] overflow-hidden backdrop-blur-md h-12 flex items-center" style={{ perspective: '1000px' }}>
      {/* 3D Ribbon Container */}
      <div 
        className="flex whitespace-nowrap animate-ticker group"
        style={{ 
          transformStyle: 'preserve-3d',
          transform: 'rotateX(2deg)',
        }}
      >
        {/* Duplicate list for seamless loop */}
        {[...deadlines, ...deadlines, ...deadlines].map((item, i) => (
          <div 
            key={i}
            className={`inline-flex items-center gap-3 px-6 h-10 mx-2 rounded-lg border-l-[3px] transition-all duration-700
              ${item.type === 'urgent' ? 'bg-red-500/10 border-red-500 text-red-200 shadow-[0_0_15px_rgba(255,0,0,0.2)]' : 
                item.type === 'success' ? 'bg-green-500/10 border-green-500 text-green-200 shadow-[0_0_15px_rgba(0,255,0,0.15)]' : 
                'bg-white/5 border-orange-500/50 text-slate-300'}
              backdrop-blur-xl border border-white/5 hover:scale-105 cursor-default relative overflow-hidden group/item
            `}
            style={{ 
              transformStyle: 'preserve-3d',
              boxShadow: item.type === 'urgent' ? '0 0 20px rgba(255,0,0,0.25)' : 
                         item.type === 'success' ? '0 0 20px rgba(0,255,0,0.15)' : 'none'
            }}
          >
            {item.type === 'urgent' && <AlertCircle size={14} className="text-red-500 animate-pulse" />}
            {item.type === 'success' && <CheckCircle2 size={14} className="text-green-500" />}
            {item.type !== 'urgent' && item.type !== 'success' && <Clock size={14} className="text-orange-500" />}
            
            <span className="text-[11px] font-black uppercase tracking-wider">{item.text}</span>
            <span className="text-[10px] opacity-40 font-mono ml-2">[{item.date}]</span>
            
            {/* Reflection Effect */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity" />
          </div>
        ))}
      </div>

      {/* Gradient Masks for Fade In/Out */}
      <div className="absolute inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-[#0A0F1E] to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-[#0A0F1E] to-transparent z-10 pointer-events-none" />

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes ticker {
          0% { transform: rotateX(2deg) translateX(0); }
          100% { transform: rotateX(2deg) translateX(-33.33%); }
        }
        .animate-ticker {
          animation: ticker 40s linear infinite;
        }
        .animate-ticker:hover {
          animation-play-state: paused;
        }
        
        /* Entrance/Exit Scaling Logic (Approximate via container movement) */
        @keyframes itemScale {
          0%, 100% { transform: scale(0.8); opacity: 0; }
          10%, 90% { transform: scale(1); opacity: 1; }
        }
      `}} />
    </div>
  );
};

export default DeadlineTicker;
