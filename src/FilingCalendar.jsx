import React, { useState, useMemo } from 'react';
import { ChevronRight, Calendar as CalendarIcon, AlertCircle, Clock, CheckCircle2, TrendingUp, Calculator, MessageSquare, ShieldCheck, ArrowLeft } from 'lucide-react';

const FilingCalendar = ({ showToast, userProfile, onBack }) => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 3, 28)); // April 28, 2026 as base for demo
  const [selectedDay, setSelectedDay] = useState(28);
  const [isWhatsAppEnabled, setIsWhatsAppEnabled] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const handlePayAndFile = async () => {
    setIsPaying(true);
    showToast("Initializing Secure Payment Gateway...", "info");
    
    // Simulate payment delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    showToast("Payment Successful! Filing GSTR returns...", "success");
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Notify n8n that filing is done
    fetch('https://shilpa2211.app.n8n.cloud/webhook/gst-compliance-master', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action_type: 'FILING_COMPLETE', date: new Date().toISOString() })
    }).catch(() => {});

    setIsPaying(false);
    showToast("Filing Complete! ARN Generated: ARN2026102934", "success");
  };

  const handleToggleWhatsApp = (val) => {
    setIsWhatsAppEnabled(val);
    if (val) {
      showToast("WhatsApp Alerts Enabled! You'll receive real-time updates.", "success");
      // Trigger n8n to enable subscription
      fetch('https://shilpa2211.app.n8n.cloud/webhook/gst-compliance-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action_type: 'ENABLE_WHATSAPP_ALERTS', 
          enabled: true,
          phone: userProfile?.phone || '+919876543210'
        })
      }).catch(() => {});
    } else {
      showToast("WhatsApp Alerts Disabled.");
    }
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  // Dynamic GST Due Dates Logic
  const getEventsForMonth = (year, month) => {
    // 0-indexed month
    const today = new Date(); // real today
    const demoToday = new Date(2026, 3, 28); // to ensure demo values make sense
    
    // GSTR-1 usually 11th
    // GSTR-3B usually 20th
    const events = [
      {
        id: 'gstr1',
        title: 'GSTR-1',
        day: 11,
        type: 'Regular',
        status: month === 3 && year === 2026 ? 'overdue' : (month < 3 || year < 2026 ? 'filed' : 'upcoming'),
        lateFeePerDay: 50
      },
      {
        id: 'gstr3b',
        title: 'GSTR-3B',
        day: 20,
        type: 'Summary',
        status: month === 3 && year === 2026 ? 'overdue' : (month < 3 || year < 2026 ? 'filed' : 'upcoming'),
        lateFeePerDay: 50
      },
      {
        id: 'cmp08',
        title: 'CMP-08',
        day: 18,
        type: 'Composition',
        status: month === 3 && year === 2026 ? 'filed' : 'upcoming',
        lateFeePerDay: 50
      },
      {
        id: 'tds_pay',
        title: 'TDS Payment',
        day: 7,
        type: 'TDS',
        status: month === 3 && year === 2026 ? 'filed' : 'upcoming',
        lateFeePerDay: 100
      },
      {
        id: 'tan_update',
        title: 'TAN Statement',
        day: 31,
        type: 'TAN',
        status: 'upcoming',
        lateFeePerDay: 200
      }
    ];

    // Calculate Late Fees dynamically
    return events.map(ev => {
      const dueDate = new Date(year, month, ev.day);
      let daysLate = 0;
      let penalty = 0;
      
      if (ev.status === 'overdue') {
        const timeDiff = demoToday.getTime() - dueDate.getTime();
        daysLate = Math.max(0, Math.floor(timeDiff / (1000 * 3600 * 24)));
        const calculatedPenalty = daysLate * (ev.lateFeePerDay || 50);
        penalty = Math.min(calculatedPenalty, 5000); // Max cap ₹5000 per return
      }
      
      return { ...ev, dueDate, daysLate, penalty };
    });
  };

  const currentEvents = useMemo(() => getEventsForMonth(currentDate.getFullYear(), currentDate.getMonth()), [currentDate]);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  // Adjust 0 (Sun) to 6, others -1 to make Monday start
  const startingDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const totalPenalties = currentEvents.reduce((sum, ev) => sum + (ev.penalty || 0), 0);

  return (
    <div className="flex flex-col xl:flex-row gap-6 min-h-full font-['Plus_Jakarta_Sans'] animate-fadeIn">
      {/* Calendar Section */}
      <div className="flex-1 bg-white rounded-3xl border border-slate-200 p-8 flex flex-col shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            {onBack && (
              <button onClick={onBack} className="p-2 mr-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors">
                <ArrowLeft size={18} />
              </button>
            )}
            <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-lg transition-colors"><ChevronRight className="rotate-180" size={20}/></button>
            <h2 className="text-2xl font-bold text-[#0B1D3A] w-48 text-center">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
            <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-lg transition-colors"><ChevronRight size={20}/></button>
          </div>
          <div className="hidden md:flex gap-6 text-xs font-bold">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500 shadow-sm shadow-red-500/20" /> Overdue</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500 shadow-sm shadow-green-500/20" /> Filed</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500 shadow-sm shadow-blue-500/20" /> Upcoming</div>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-7 border-t border-l border-slate-100 rounded-xl overflow-hidden">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
            <div key={d} className="border-r border-b border-slate-100 bg-slate-50 p-4 text-center font-bold text-slate-400 text-xs uppercase tracking-widest">{d}</div>
          ))}
          {Array.from({ length: 42 }).map((_, i) => {
            const day = i - startingDay + 1;
            const isCurrentMonth = day > 0 && day <= daysInMonth;
            const eventsToday = currentEvents.filter(e => e.day === day);
            const isToday = day === 28 && currentDate.getMonth() === 3 && currentDate.getFullYear() === 2026;

            return (
              <div 
                key={i} 
                onClick={() => isCurrentMonth && setSelectedDay(day)}
                className={`border-r border-b border-slate-100 p-2 md:p-4 min-h-[100px] md:min-h-[120px] relative transition-all ${!isCurrentMonth ? 'bg-slate-50/50' : 'cursor-pointer hover:bg-slate-50'} ${selectedDay === day ? 'ring-2 ring-inset ring-[#F97316] bg-orange-50/20' : ''} ${isToday ? 'relative' : ''}`}
              >
                {isCurrentMonth && (
                  <>
                    <span className={`text-sm font-bold ${isToday ? 'text-[#F97316]' : 'text-slate-400'}`}>{day}</span>
                    <div className="mt-2 space-y-2">
                      {eventsToday.map(ev => (
                        <div 
                          key={ev.id} 
                          className={`p-2 border rounded-lg transition-all hover:scale-105 ${
                            ev.status === 'overdue' ? 'bg-red-50 border-red-200' :
                            ev.status === 'filed' ? 'bg-green-50 border-green-200' :
                            'bg-blue-50 border-blue-200'
                          }`}
                        >
                          <div className={`text-[10px] font-bold uppercase ${
                            ev.status === 'overdue' ? 'text-red-600' :
                            ev.status === 'filed' ? 'text-green-600' :
                            'text-blue-600'
                          }`}>{ev.title}</div>
                          <div className={`text-[9px] mt-1 font-medium ${
                            ev.status === 'overdue' ? 'text-red-500' :
                            ev.status === 'filed' ? 'text-green-500' :
                            'text-blue-500'
                          }`}>
                            {ev.status === 'overdue' ? `Late by ${ev.daysLate}d` : ev.status === 'filed' ? 'Filed' : 'Due Soon'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Late Fee Calculator Sidebar */}
      <div className="w-full xl:w-[400px] flex flex-col gap-6">
        {/* Status Card */}
        <div className="bg-[#0B1D3A] rounded-3xl p-8 text-white relative overflow-hidden shadow-lg shrink-0">
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-red-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
              <AlertCircle size={14} /> Action Required
            </div>
            <h3 className="text-xl font-bold mb-2">Total Accumulated Penalty</h3>
            <div className="text-4xl font-black text-red-400 mb-2">₹{totalPenalties.toLocaleString()}</div>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              You have {currentEvents.filter(e => e.status === 'overdue').length} overdue filings this month. Late fees are calculating at ₹50/day (Max cap ₹5,000 per return).
            </p>
            <button 
              onClick={handlePayAndFile}
              disabled={isPaying || totalPenalties === 0}
              className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                isPaying ? 'bg-slate-500' : 'bg-red-500 hover:bg-red-600 shadow-red-500/20'
              }`}
            >
              <Calculator size={18} /> {isPaying ? 'Processing...' : 'Pay & File Now'}
            </button>
          </div>
          {/* Decorative */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
        </div>

        {/* WhatsApp Alert Card */}
        <div 
          onClick={() => handleToggleWhatsApp(!isWhatsAppEnabled)}
          className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isWhatsAppEnabled ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
              <MessageSquare size={24} />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0B1D3A]">WhatsApp Alerts</div>
              <div className="text-[10px] text-slate-500">Real-time overdue warnings</div>
            </div>
          </div>
          <div 
            className={`w-12 h-6 rounded-full relative transition-all ${isWhatsAppEnabled ? 'bg-green-500' : 'bg-slate-200'}`}
          >
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isWhatsAppEnabled ? 'left-7' : 'left-1'}`} />
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 flex-1 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-[#0B1D3A] flex items-center gap-2">
              <Calculator size={20} className="text-[#F97316]" /> 
              {selectedDay ? `Details: ${selectedDay} Apr` : 'Penalty Breakdown'}
            </h3>
            {selectedDay && (
              <button onClick={() => setSelectedDay(null)} className="text-[10px] font-bold text-slate-400 hover:text-slate-600">CLEAR</button>
            )}
          </div>
          
          <div className="space-y-4">
            {selectedDay && currentEvents.filter(e => e.day === selectedDay).map(event => (
              <div key={event.id} className={`p-4 rounded-2xl border ${event.status === 'filed' ? 'border-green-100 bg-green-50/30' : 'border-red-100 bg-red-50/30'}`}>
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-sm text-[#0B1D3A]">{event.title}</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${event.status === 'filed' ? 'text-green-600' : 'text-red-600'}`}>{event.status}</span>
                </div>
                <div className="text-[10px] text-slate-500 mb-4">Type: {event.type} | Due: {event.day} Apr</div>
                {event.status !== 'filed' && (
                  <button 
                    onClick={() => handlePayAndFile()}
                    className="w-full py-2 bg-[#F97316] text-white rounded-xl font-bold text-xs shadow-lg shadow-orange-100 hover:scale-105 transition-all"
                  >
                    Pay & File Now
                  </button>
                )}
              </div>
            ))}

            {currentEvents.filter(e => e.status === 'overdue').length === 0 && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} />
                </div>
                <div className="font-bold text-[#0B1D3A]">All Good!</div>
                <div className="text-xs text-slate-500 mt-1">No pending penalties for this month.</div>
              </div>
            )}
          </div>
        </div>

        {/* Compliance Checklist Section */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <h3 className="text-lg font-bold text-[#0B1D3A] mb-6 flex items-center gap-2">
            <ShieldCheck size={20} className="text-green-500" /> 
            Compliance Checklist
          </h3>
          <div className="space-y-4">
            {[
              { task: 'Upload B2B Invoices', status: 'Done' },
              { task: 'TDS Deposit (Challan)', status: 'Done' },
              { task: 'GSTR-1 Filing', status: 'Pending' },
              { task: 'Reconcile 2B vs Books', status: 'In Progress' }
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <span className="text-xs font-bold text-slate-600">{item.task}</span>
                <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase ${
                  item.status === 'Done' ? 'bg-green-100 text-green-600' :
                  item.status === 'Pending' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                }`}>{item.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilingCalendar;
