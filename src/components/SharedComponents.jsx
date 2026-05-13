import React, { useState } from 'react';
import { Upload } from 'lucide-react';

export const StackedInvoiceUpload = ({ onUpload, id = "invoice-upload-3d" }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFlying, setIsFlying] = useState(false);

  const handleFileChange = (e) => {
    setIsFlying(true);
    setTimeout(() => {
      setIsFlying(false);
      onUpload(e);
    }, 800);
  };

  return (
    <div 
      className="relative py-12 flex items-center justify-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <input 
        type="file" 
        id={id} 
        className="hidden" 
        onChange={handleFileChange}
        accept=".pdf,.png,.jpg,.jpeg,.csv"
      />
      
      <div 
        className="relative w-48 h-64 transition-all duration-700 cursor-pointer"
        style={{ 
          perspective: '800px',
          transformStyle: 'preserve-3d'
        }}
        onClick={() => document.getElementById(id).click()}
      >
        <div className={`absolute inset-0 bg-white border border-slate-200 rounded-xl shadow-2xl z-[50] transition-all duration-700 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] ${
          isFlying ? 'translate-y-0 opacity-100 rotate-0 scale-100' : '-translate-y-[200%] opacity-0 -rotate-12 scale-50'
        }`}>
          <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <div className="w-8 h-2 bg-slate-100 rounded" />
            <div className="w-2 h-2 rounded-full bg-blue-500" />
          </div>
          <div className="p-4 space-y-2">
            <div className="w-full h-2 bg-slate-50 rounded" />
            <div className="w-2/3 h-2 bg-slate-50 rounded" />
            <div className="w-full h-8 bg-slate-50 rounded mt-4" />
          </div>
        </div>

        {[...Array(5)].map((_, i) => (
          <div 
            key={i}
            className="absolute inset-0 bg-white border border-slate-200 rounded-xl shadow-xl transition-all duration-500 flex flex-col"
            style={{ 
              transform: `
                rotateX(20deg) rotateY(-15deg) 
                translateZ(${-i * 15}px) 
                translateX(${isHovered ? (i - 2) * 50 : i * 8}px) 
                translateY(${isHovered ? (i - 2) * 10 : i * 8}px)
                scale(${1 - (i * 0.05)})
              `,
              opacity: 1 - (i * 0.15),
              zIndex: 10 - i
            }}
          >
            <div className="p-3 border-b border-slate-50 flex justify-between items-center">
              <div className="w-6 h-1.5 bg-slate-100 rounded" />
              <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
            </div>
            <div className="p-3 flex-1 flex flex-col justify-center gap-2">
              <div className="w-full h-1 bg-slate-50 rounded" />
              <div className="w-3/4 h-1 bg-slate-50 rounded" />
              {i === 0 && (
                <div className="mt-4 flex flex-col items-center gap-2">
                  <Upload size={24} className="text-[#F97316] animate-bounce" />
                  <span className="text-[10px] font-bold text-slate-400">UPLOAD INVOICE</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
