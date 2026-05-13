import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, 
  List, LayoutGrid, Filter, Plus, Search, 
  Download, Clock, AlertCircle, CheckCircle2,
  X, ArrowRight, Info, AlertTriangle, 
  MessageSquare, Mail, Share2, Printer, FileText,
  ChevronDown, Settings
} from 'lucide-react';

const FilingCalendar = ({ activeClientContext, clients, showToast, handleDownload }) => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 3, 30)); // April 30, 2026
  const [view, setView] = useState('Month'); // Month, Week, List
  const [moduleFilter, setModuleFilter] = useState('All');
  const [isAddFilingOpen, setIsAddFilingOpen] = useState(false);
  const [selectedFiling, setSelectedFiling] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Standard Filing Data Generator
  const generateFilings = (month, year) => {
    const filings = [];
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // GST Defaults
    filings.push({ id: 'gst-1', title: 'GSTR-1 (Monthly)', day: 11, module: 'GST', status: 'Completed', priority: 'High' });
    filings.push({ id: 'gst-2', title: 'GSTR-3B Filing', day: 20, module: 'GST', status: 'Due Today', priority: 'Critical' });
    filings.push({ id: 'gst-3', title: 'GSTR-2B Generated', day: 14, module: 'GST', status: 'System', priority: 'Low' });
    
    // TDS Defaults
    filings.push({ id: 'tds-1', title: 'TDS Challan ITNS 281', day: 7, module: 'TDS', status: 'Completed', priority: 'Medium' });
    if (month === 3) filings.push({ id: 'tds-2', title: 'TDS Challan (March)', day: 30, module: 'TDS', status: 'Due Today', priority: 'High' });

    // Income Tax
    if (month === 2) filings.push({ id: 'it-1', title: 'Advance Tax Inst 4', day: 15, module: 'Income Tax', status: 'Completed', priority: 'High' });

    // Custom
    filings.push({ id: 'custom-1', title: 'Client Audit Documents', day: 18, module: 'Custom', status: 'In Progress', priority: 'Medium' });

    return filings.map(f => ({
      ...f,
      date: new Date(year, month, f.day),
      client: activeClientContext?.name || 'All Clients'
    }));
  };

  const filings = useMemo(() => generateFilings(currentDate.getMonth(), currentDate.getFullYear()), [currentDate, activeClientContext]);

  const filteredFilings = useMemo(() => {
    return filings.filter(f => {
      const moduleMatch = moduleFilter === 'All' || f.module === moduleFilter;
      const searchMatch = f.title.toLowerCase().includes(searchQuery.toLowerCase());
      return moduleMatch && searchMatch;
    });
  }, [filings, moduleFilter, searchQuery]);

  const stats = {
    dueThisMonth: 6,
    completed: 4,
    overdue: 1,
    upcoming: 8
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  // Calendar Helper functions
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const days = [];
    const prevMonthDays = new Date(year, month, 0).getDate();
    
    // Previous month offset
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ day: prevMonthDays - i, currentMonth: false, date: new Date(year, month - 1, prevMonthDays - i) });
    }
    
    // Current month
    const totalDays = new Date(year, month + 1, 0).getDate();
    for (let i = 1; i <= totalDays; i++) {
      days.push({ day: i, currentMonth: true, date: new Date(year, month, i) });
    }
    
    return days;
  };

  const calendarDays = getDaysInMonth(currentDate);

  const getModuleStyles = (module) => {
    switch (module) {
      case 'GST': return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'TDS': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Income Tax': return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'TAN': return 'bg-purple-50 text-purple-700 border-purple-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'bg-green-500';
      case 'Due Today': return 'bg-orange-500';
      case 'Overdue': return 'bg-red-500';
      default: return 'bg-slate-300';
    }
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8 animate-fadeIn font-['Inter']">
      
      {/* SECTION 1 — TOP STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Due', value: stats.dueThisMonth, sub: 'pending', color: 'text-amber-600', bg: 'bg-white border-amber-100' },
          { label: 'Filed', value: stats.completed, sub: 'on time', color: 'text-green-600', bg: 'bg-white border-green-100' },
          { label: 'Overdue', value: stats.overdue, sub: 'action', color: 'text-red-600', bg: 'bg-white border-red-100' },
          { label: 'Upcoming', value: stats.upcoming, sub: '30 days', color: 'text-blue-600', bg: 'bg-white border-blue-100' }
        ].map((stat, i) => (
          <div key={i} className={`p-3 sm:p-6 rounded-2xl border border-slate-200 shadow-sm transition-all hover:shadow-md cursor-pointer ${stat.bg}`}>
            <div className="text-slate-400 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider mb-1 sm:mb-2">{stat.label}</div>
            <div className={`text-xl sm:text-3xl font-black ${stat.color}`}>{stat.value}</div>
            <div className="text-[9px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 truncate">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* SECTION 2 — CALENDAR HEADER & CONTROLS */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4 w-full lg:w-auto justify-between lg:justify-start">
          <div className="flex items-center gap-2">
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors"><ChevronLeft size={20}/></button>
            <h2 className="text-lg font-black text-[#0B1D3A] min-w-[140px] text-center">{monthName} {currentDate.getFullYear()}</h2>
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors"><ChevronRight size={20}/></button>
          </div>
          <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg border border-slate-200 transition-all active:scale-95">Today</button>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full lg:w-auto">
          <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto overflow-x-auto no-scrollbar">
            {['Month', 'Week', 'List'].map(v => (
              <button 
                key={v} 
                onClick={() => setView(v)}
                className={`flex-1 sm:flex-none px-3 sm:px-4 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${view === v ? 'bg-white text-[#0B1D3A] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} className="flex-1 sm:flex-none bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 outline-none">
              <option value="All">All Modules</option>
              <option value="GST">GST</option>
              <option value="TDS">TDS</option>
              <option value="Income Tax">Income Tax</option>
            </select>
            <button onClick={() => setIsAddFilingOpen(true)} className="flex-1 sm:flex-none bg-[#F97316] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-orange-500/20 hover:scale-105 transition-all flex items-center justify-center gap-2">
              <Plus size={16} /> Add Filing
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* MAIN VIEW AREA */}
        <div className="flex-1 min-w-0">
          {view === 'Month' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="grid grid-cols-7 border-b border-slate-100">
                {daysOfWeek.map(day => (
                  <div key={day} className="py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 border-l border-t border-slate-100">
                {calendarDays.map((dayObj, i) => {
                  const dayFilings = filteredFilings.filter(f => f.day === dayObj.day && dayObj.currentMonth);
                  const isToday = dayObj.currentMonth && dayObj.day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth();
                  
                  return (
                    <div key={i} className={`min-h-[70px] sm:min-h-[140px] p-1 sm:p-2 border-r border-b border-slate-100 transition-colors ${!dayObj.currentMonth ? 'bg-slate-50/30' : 'bg-white'} ${isToday ? 'bg-orange-50/20' : ''}`}>
                      <div className="flex justify-between items-start mb-1 sm:mb-2">
                        <span className={`w-5 h-5 sm:w-7 sm:h-7 flex items-center justify-center text-[10px] sm:text-xs font-black rounded-full ${!dayObj.currentMonth ? 'text-slate-300' : isToday ? 'bg-[#F97316] text-white' : 'text-slate-500'}`}>
                          {dayObj.day}
                        </span>
                        {dayFilings.length > 0 && (
                          <div className="flex gap-0.5 mt-1 sm:hidden">
                            {dayFilings.slice(0, 3).map((f, idx) => (
                              <div key={idx} className={`w-1.5 h-1.5 rounded-full ${f.module === 'GST' ? 'bg-[#F97316]' : 'bg-blue-500'}`} />
                            ))}
                          </div>
                        )}
                        {dayFilings.length > 0 && dayFilings.every(f => f.status === 'Completed') && (
                           <div className="hidden sm:block w-1.5 h-1.5 rounded-full bg-green-500 mt-2 mr-1" />
                        )}
                      </div>
                      <div className="space-y-1 hidden sm:block">
                        {dayFilings.slice(0, 3).map((f, fi) => (
                          <div 
                            key={fi} 
                            onClick={() => setSelectedFiling(f)}
                            className={`px-2 py-1 rounded text-[10px] font-bold border truncate cursor-pointer transition-transform active:scale-95 flex items-center gap-1.5 ${getModuleStyles(f.module)}`}
                          >
                            <div className={`w-1.5 h-1.5 rounded-full ${getStatusColor(f.status)}`} />
                            {f.title}
                          </div>
                        ))}
                        {dayFilings.length > 3 && (
                          <button className="text-[9px] font-black text-slate-400 hover:text-[#F97316] pl-1">
                            + {dayFilings.length - 3} more
                          </button>
                        )}
                      </div>
                      {/* Mobile Indicator List (appears below grid on click in real app, here simple dots) */}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'List' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="overflow-x-auto">
                 <table className="w-full text-left">
                   <thead>
                     <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                       <th className="px-6 py-4">Due Date</th>
                       <th className="px-6 py-4">Filing Type</th>
                       <th className="px-6 py-4">Module</th>
                       <th className="px-6 py-4">Client</th>
                       <th className="px-6 py-4 text-center">Status</th>
                       <th className="px-6 py-4 text-right">Action</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                     {filteredFilings.map((f, i) => (
                       <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                         <td className="px-6 py-5">
                            <div className="text-sm font-black text-slate-700">{f.day} {monthName}</div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                              {f.status === 'Due Today' ? 'Due Today' : f.day < 30 ? 'Completed' : 'Upcoming'}
                            </div>
                         </td>
                         <td className="px-6 py-5">
                            <div className="text-sm font-bold text-slate-800">{f.title}</div>
                            <div className="text-[10px] text-slate-400 mt-1">Period: {monthName} 2026</div>
                         </td>
                         <td className="px-6 py-5">
                            <span className={`px-2 py-1 rounded text-[10px] font-black border uppercase ${getModuleStyles(f.module)}`}>
                              {f.module}
                            </span>
                         </td>
                         <td className="px-6 py-5 text-sm text-slate-500 font-medium">{f.client}</td>
                         <td className="px-6 py-5 text-center">
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                              f.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-200' :
                              f.status === 'Due Today' ? 'bg-orange-50 text-orange-700 border-orange-200 animate-pulse' :
                              'bg-slate-50 text-slate-600 border-slate-200'
                            }`}>
                              {f.status}
                            </span>
                         </td>
                         <td className="px-6 py-5 text-right">
                           <button onClick={() => setSelectedFiling(f)} className="text-[#F97316] text-xs font-black hover:underline underline-offset-4">View Details</button>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </div>
          )}
        </div>

        {/* SIDEBAR — UPCOMING FILINGS */}
        <div className="w-full lg:w-[320px] space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-sm font-black text-[#0B1D3A] mb-6 flex items-center justify-between">
              Next 7 Days
              <span className="w-5 h-5 bg-orange-50 text-[#F97316] text-[10px] flex items-center justify-center rounded-full">2</span>
            </h3>
            <div className="space-y-4">
              {filteredFilings.filter(f => f.status === 'Due Today').map((f, i) => (
                <div key={i} className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group" onClick={() => setSelectedFiling(f)}>
                  <div className={`w-1 h-10 rounded-full ${f.module === 'GST' ? 'bg-[#F97316]' : 'bg-blue-500'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-black text-slate-800 truncate group-hover:text-[#F97316] transition-colors">{f.title}</div>
                    <div className="text-[10px] text-slate-400 mt-1 font-bold">{f.client}</div>
                    <div className="text-[10px] text-red-500 mt-1 font-black flex items-center gap-1">
                       <Clock size={10}/> Due Today
                    </div>
                  </div>
                </div>
              ))}
              <div className="h-px bg-slate-100 my-4" />
              <div className="text-center py-4">
                <p className="text-[11px] text-slate-400 font-medium">All other filings clear for next 7 days 🎉</p>
              </div>
            </div>
          </div>

          <div className="bg-[#0B1D3A] rounded-2xl p-6 text-white overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="text-sm font-black mb-2">Compliance Risk</h3>
              <p className="text-[11px] text-slate-400 mb-6">1 filing overdue. Est. Penalty: ₹150</p>
              <div className="w-full bg-white/10 h-2 rounded-full mb-4">
                <div className="bg-[#F97316] h-full w-3/4 rounded-full" />
              </div>
              <button className="w-full py-2 bg-[#F97316] text-white text-[11px] font-black rounded-lg shadow-lg shadow-orange-900/40 hover:scale-105 transition-all">Clear Pending Now</button>
            </div>
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
          </div>
        </div>
      </div>

      {/* SECTION 6 — FILING DETAIL SIDE DRAWER */}
      {selectedFiling && (
        <div className="fixed inset-0 z-[500] flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedFiling(null)} />
          <div className="relative w-full sm:max-w-md bg-white h-full shadow-2xl flex flex-col animate-slideLeft">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Filing Detail</div>
                  <h3 className="text-xl font-black text-[#0B1D3A]">{selectedFiling.title}</h3>
               </div>
               <button onClick={() => setSelectedFiling(null)} className="p-2 hover:bg-slate-200 rounded-xl transition-all"><X size={20}/></button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Due Date</div>
                  <div className="text-sm font-black text-slate-800">{selectedFiling.day} {monthName} 2026</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Period</div>
                  <div className="text-sm font-black text-slate-800">{monthName} 2026</div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest">Client / Entity</div>
                <div className="font-black text-slate-800 text-lg mb-1">{selectedFiling.client}</div>
                <div className="text-xs font-mono text-slate-500 uppercase tracking-tighter">GSTIN: 27ABCDE1234F1Z5</div>
              </div>

              <div className="space-y-4">
                 <div className="flex justify-between items-center mb-2">
                   <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Deadline Tracker</div>
                   <div className="text-[10px] font-black text-orange-600 uppercase">8 Days Left</div>
                 </div>
                 <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                   <div className="bg-orange-500 h-full w-[65%]" />
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Checklist</div>
                 {[
                   { label: 'Invoices validated', done: true },
                   { label: 'GSTR-2B reconciliation', done: true },
                   { label: 'Tax payment challan', done: false },
                   { label: 'DSC / EVC Ready', done: false }
                 ].map((item, i) => (
                   <div key={i} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded flex items-center justify-center border transition-all ${item.done ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-slate-200 text-transparent'}`}>
                        <CheckIcon size={12} />
                      </div>
                      <span className={`text-xs font-bold ${item.done ? 'text-slate-700' : 'text-slate-400'}`}>{item.label}</span>
                   </div>
                 ))}
              </div>

              <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100 flex gap-4">
                 <AlertTriangle size={24} className="text-[#F97316] shrink-0" />
                 <div>
                    <div className="text-xs font-black text-orange-800 mb-1">Filing Tip</div>
                    <p className="text-[11px] text-orange-700 leading-relaxed">Ensure all B2B invoices are uploaded by the 10th to avoid ITC reconciliation issues in GSTR-2B.</p>
                 </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50 grid grid-cols-2 gap-4">
               <button className="py-3 px-4 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-100 transition-all">Mark Complete</button>
               <button className="py-3 px-4 bg-[#F97316] text-white rounded-xl font-bold text-sm hover:bg-[#ea580c] transition-all shadow-lg shadow-orange-500/20">File Now →</button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5 — ADD FILING MODAL */}
      {isAddFilingOpen && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0A0F1E]/60 backdrop-blur-sm" onClick={() => setIsAddFilingOpen(false)} />
          <div className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-scaleIn border border-slate-200">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-2xl font-black text-[#0B1D3A]">Add New Filing</h3>
                <p className="text-sm text-slate-400">Set a custom deadline or reminder</p>
              </div>
              <button onClick={() => setIsAddFilingOpen(false)} className="p-3 hover:bg-slate-200 rounded-2xl transition-all"><X size={24}/></button>
            </div>
            
            <div className="p-8 space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Filing Name*</label>
                <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-[#F97316]" placeholder="e.g. Income Tax Return" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Module*</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold outline-none">
                    <option>GST</option>
                    <option>TDS</option>
                    <option>Income Tax</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Due Date*</label>
                  <input type="date" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold outline-none" />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Priority</label>
                <div className="flex gap-2">
                  {['Low', 'Medium', 'High'].map(p => (
                    <button key={p} className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 hover:bg-slate-50">{p}</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-8 border-t border-slate-100 bg-slate-50 flex justify-end gap-4">
              <button onClick={() => setIsAddFilingOpen(false)} className="px-6 py-3 font-bold text-slate-500 hover:text-slate-800 transition-colors">Cancel</button>
              <button className="px-8 py-3 bg-[#0B1D3A] text-white rounded-2xl font-bold shadow-xl shadow-slate-500/20 hover:scale-105 transition-all">Save Filing</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default FilingCalendar;
