import React, { useState } from 'react';
import { 
  AlertTriangle, Upload, RefreshCw, ArrowRight, ArrowLeft, 
  FileText, Clock, AlertCircle, CheckCircle2, ChevronLeft, 
  ChevronRight, Calendar, Info 
} from 'lucide-react';

const GSTModule = ({ showToast, onBack, setActiveSidebarItem }) => {
  return (
    <div className="bg-[#f4f5f7] min-h-full font-['Plus_Jakarta_Sans'] animate-fadeIn rounded-2xl p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        {onBack && (
          <button onClick={onBack} className="p-1.5 bg-white border border-[#d0d3db] rounded-lg text-[#1a1f2e] hover:bg-slate-50 transition-colors">
            <ArrowLeft size={18} />
          </button>
        )}
        <h1 className="text-[20px] font-black text-[#1a1f2e]">Smart GST Dashboard</h1>
      </div>

      {/* 1. HERO SECTION — Action Required */}
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="flex items-center gap-2 mb-4 relative z-10">
          <AlertTriangle className="text-red-600" size={24} />
          <h2 className="text-xl font-black text-red-700">Action Required</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 relative z-10">
          <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm flex flex-col justify-center">
            <div className="text-red-600 font-bold text-xs uppercase tracking-widest mb-1">GSTR-1 Upload Pending</div>
            <div className="text-lg font-black text-slate-800">142 invoices not uploaded</div>
            <div className="text-xs text-slate-500 mt-1 font-bold">For April 2026</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm flex flex-col justify-center">
            <div className="text-red-600 font-bold text-xs uppercase tracking-widest mb-1">GSTR-3B Tax Payable</div>
            <div className="text-lg font-black text-slate-800">₹38,940 due in 2 days</div>
            <div className="text-xs text-slate-500 mt-1 font-bold">Late fee starts 21 May</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm flex flex-col justify-center">
            <div className="text-red-600 font-bold text-xs uppercase tracking-widest mb-1">ITC Mismatch Alert</div>
            <div className="text-lg font-black text-slate-800">₹12,500 mismatch</div>
            <div className="text-xs text-slate-500 mt-1 font-bold">Books vs GSTR-2B</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 relative z-10">
          <button 
            onClick={() => setActiveSidebarItem && setActiveSidebarItem('Invoices')}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg font-bold shadow-md transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            <Upload size={18}/> Upload Invoices
          </button>
          <button 
            onClick={() => setActiveSidebarItem && setActiveSidebarItem('ITC Tracker')}
            className="flex items-center gap-2 bg-white border border-red-200 hover:bg-red-50 text-red-700 px-5 py-2.5 rounded-lg font-bold shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            <RefreshCw size={18}/> Reconcile ITC
          </button>
          <button 
            onClick={() => setActiveSidebarItem && setActiveSidebarItem('Filing Calendar')}
            className="flex items-center gap-2 bg-white border border-red-200 hover:bg-red-50 text-red-700 px-5 py-2.5 rounded-lg font-bold shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            <FileText size={18}/> File GSTR-3B
          </button>
        </div>
      </div>

      {/* 2. KPI CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[
          { title: 'Returns Filed', val: '18 / 24', color: 'text-green-600', link: 'Filing Calendar' },
          { title: 'Pending Filings', val: '2', sub: 'This month', color: 'text-amber-600', link: 'Filing Calendar' },
          { title: 'Tax Payable', val: '₹38,940', sub: 'This month', color: 'text-red-600', link: 'Filing Calendar' },
          { title: 'ITC Available', val: '₹1,24,500', color: 'text-blue-600', link: 'ITC Tracker' },
          { title: 'Pending Upload', val: '142', sub: 'Invoices', color: 'text-orange-600', link: 'Invoices' },
          { title: 'Mismatch Alerts', val: '3', color: 'text-red-600', link: 'Notices' },
        ].map((kpi, i) => (
          <div key={i} onClick={() => setActiveSidebarItem && setActiveSidebarItem(kpi.link)} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer hover:-translate-y-1 duration-200">
            <div className="text-[10px] text-slate-500 font-black uppercase tracking-wider mb-2">{kpi.title}</div>
            <div className={`text-xl font-black ${kpi.color}`}>{kpi.val}</div>
            {kpi.sub && <div className="text-[10px] text-slate-400 font-bold mt-1">{kpi.sub}</div>}
          </div>
        ))}
      </div>

      {/* 3. RETURN FILING STATUS & 4. UPCOMING DEADLINES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Main Section: Return Filing Status */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
          <h2 className="text-[16px] font-black text-[#1a1f2e] mb-4">Return Filing Status</h2>
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-3 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Return</th>
                <th className="py-3 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Period</th>
                <th className="py-3 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Due Date</th>
                <th className="py-3 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="py-3 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Impact</th>
                <th className="py-3 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {[
                { ret: 'GSTR-1', per: 'Apr 2026', due: '11 May', stat: 'Pending', statC: 'bg-amber-100 text-amber-700', imp: '142 invoices', btn: 'Upload Now', btnC: 'bg-orange-500 text-white hover:bg-orange-600 shadow-md shadow-orange-500/20', action: () => setActiveSidebarItem && setActiveSidebarItem('Invoices') },
                { ret: 'GSTR-3B', per: 'Apr 2026', due: '20 May', stat: 'Pending', statC: 'bg-amber-100 text-amber-700', imp: '₹38,940', btn: 'File Now', btnC: 'bg-orange-500 text-white hover:bg-orange-600 shadow-md shadow-orange-500/20', action: () => setActiveSidebarItem && setActiveSidebarItem('Filing Calendar') },
                { ret: 'GSTR-1', per: 'Mar 2026', due: 'Filed', stat: 'Filed', statC: 'bg-green-100 text-green-700', imp: '84 invoices', btn: 'View', btnC: 'bg-slate-100 text-slate-600 hover:bg-slate-200', action: () => showToast("Opening Summary...", "info") },
                { ret: 'GSTR-3B', per: 'Mar 2026', due: 'Filed', stat: 'Filed', statC: 'bg-green-100 text-green-700', imp: '₹1,12,000', btn: 'View', btnC: 'bg-slate-100 text-slate-600 hover:bg-slate-200', action: () => showToast("Opening Summary...", "info") },
                { ret: 'GSTR-9', per: 'FY', due: 'Not Started', stat: 'Annual', statC: 'bg-blue-100 text-blue-700', imp: '-', btn: 'Start', btnC: 'bg-blue-500 text-white hover:bg-blue-600 shadow-md shadow-blue-500/20', action: () => showToast("Starting GSTR-9 Preparation...", "info") }
              ].map((r, i) => (
                <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-2 font-black text-[#1a1f2e] text-sm">{r.ret}</td>
                  <td className="py-3 px-2 font-bold text-slate-600 text-sm">{r.per}</td>
                  <td className="py-3 px-2 font-bold text-slate-600 text-sm">{r.due}</td>
                  <td className="py-3 px-2">
                    <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider ${r.statC}`}>{r.stat}</span>
                  </td>
                  <td className="py-3 px-2 font-bold text-slate-600 text-sm">{r.imp}</td>
                  <td className="py-3 px-2 text-right">
                    <button onClick={r.action} className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all hover:-translate-y-0.5 active:translate-y-0 ${r.btnC}`}>{r.btn}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Smart Reminder Cards: Upcoming Deadlines */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-[16px] font-black text-[#1a1f2e] mb-4">Upcoming Deadlines</h2>
          <div className="space-y-4">
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
              <div className="flex items-center gap-2 text-red-600 font-black text-sm mb-1">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"/> GSTR-3B due in 2 days
              </div>
              <div className="text-red-800 text-xs font-bold mb-4">₹38,940 payable</div>
              <button onClick={() => setActiveSidebarItem && setActiveSidebarItem('Filing Calendar')} className="w-full py-2 bg-red-600 text-white text-xs font-black rounded-lg shadow-md hover:bg-red-700 transition-colors">File Now</button>
            </div>
            <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
              <div className="flex items-center gap-2 text-amber-600 font-black text-sm mb-1">
                <div className="w-2 h-2 rounded-full bg-amber-500"/> 142 invoices not uploaded
              </div>
              <div className="text-amber-800 text-xs font-bold mb-4">Impacting recipient's ITC</div>
              <button onClick={() => setActiveSidebarItem && setActiveSidebarItem('Invoices')} className="w-full py-2 bg-amber-500 text-white text-xs font-black rounded-lg shadow-md hover:bg-amber-600 transition-colors">Upload Now</button>
            </div>
          </div>
        </div>
      </div>

      {/* 5, 6, 7. NOTICES, ITC TRACKER, CALENDAR */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* 5. ACTIVE NOTICES */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-[16px] font-black text-[#1a1f2e]">Active Notices</h2>
            <span className="bg-red-100 text-red-600 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">1 Urgent</span>
          </div>
          <div className="p-4 border border-red-100 bg-red-50/50 rounded-xl">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18}/>
              <div>
                <div className="text-sm font-black text-slate-800 mb-1">ASMT-10 ITC Mismatch</div>
                <div className="text-xs font-bold text-slate-600 leading-relaxed">Reason: 12 invoices missing in GSTR-2B</div>
              </div>
            </div>
            <button onClick={() => setActiveSidebarItem && setActiveSidebarItem('Notices')} className="w-full py-2 bg-white border border-red-200 text-red-600 text-xs font-black rounded-lg shadow-sm hover:bg-red-50 transition-colors">Fix Now</button>
          </div>
        </div>

        {/* 6. ITC TRACKER */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col">
          <h2 className="text-[16px] font-black text-[#1a1f2e] mb-6">ITC Tracker</h2>
          <div className="space-y-5 flex-1">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5">
                <span>ITC as per Books</span>
                <span className="font-black text-slate-800">₹1,40,000</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5">
                <span>ITC as per GSTR-2B</span>
                <span className="font-black text-amber-600">₹1,27,500</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '91%' }} />
              </div>
            </div>
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex justify-between items-center text-red-700 text-xs font-black mt-2">
              <span>Difference</span>
              <span>₹12,500</span>
            </div>
          </div>
          <button onClick={() => setActiveSidebarItem && setActiveSidebarItem('ITC Tracker')} className="w-full mt-4 py-2 bg-[#1a1f2e] text-white text-xs font-black rounded-lg shadow-md hover:bg-[#0f1423] transition-colors">Reconcile Now</button>
        </div>

        {/* 7. FILING CALENDAR */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-[16px] font-black text-[#1a1f2e]">Filing Calendar</h2>
            <div className="text-xs font-black text-slate-500">May 2026</div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center flex-1">
            {['M','T','W','T','F','S','S'].map((d, i) => <div key={i} className="text-[10px] font-black text-slate-400 mb-2">{d}</div>)}
            {Array.from({length: 4}).map((_, i) => <div key={'b'+i} />)}
            {Array.from({length: 31}).map((_, i) => {
              const day = i + 1;
              let bg = 'transparent', color = '#444441', border = 'border border-transparent';
              
              if (day === 11 || day === 20) { 
                bg = '#fff3e0'; color = '#b45309'; border = 'border-orange-200 hover:border-orange-500'; 
              }
              if (day === 7) { 
                bg = '#eff6ff'; color = '#1d4ed8'; border = 'border-blue-200 hover:border-blue-500'; 
              }
              if (day === 5) { 
                bg = '#1a1f2e'; color = '#fff'; border = 'border-transparent';
              }
              
              return (
                <div 
                  key={day} 
                  onClick={() => {
                    showToast(`Opening schedule for May ${day}...`, "info");
                    setActiveSidebarItem && setActiveSidebarItem('Filing Calendar');
                  }}
                  className={`text-[11px] py-1.5 rounded-lg font-black cursor-pointer transition-colors ${border}`} 
                  style={{ backgroundColor: bg, color: color }}
                >
                  {day}
                </div>
              );
            })}
          </div>
          <div className="flex gap-4 mt-6 text-[10px] font-bold text-slate-500 justify-center">
             <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded bg-[#fff3e0] border border-orange-200"/> Due Date</div>
             <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded bg-[#eff6ff] border border-blue-200"/> Required Action</div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default GSTModule;
