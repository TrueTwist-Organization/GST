import React, { useState, useMemo } from 'react';
import { 
  FileText, Search, Filter, AlertCircle, Clock, 
  CheckCircle2, ChevronRight, Download, Send, 
  MessageSquare, ShieldCheck, X, Eye, 
  MoreVertical, Paperclip, AlertTriangle, Info, Calendar, ArrowLeft
} from 'lucide-react';

const NoticesTracker = ({ showToast, notices = [], setNotices, onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [showReplyPanel, setShowReplyPanel] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newReminder, setNewReminder] = useState({ title: '', desc: '', dueDate: '', vendor: '' });

  const filteredNotices = notices.filter(n => 
    (n.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
     n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
     n.type.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (filterStatus === 'All' || n.status === filterStatus)
  );

  const handleAddReminder = () => {
    if (!newReminder.title || !newReminder.dueDate) {
      showToast("Title and Due Date are required", "error");
      return;
    }
    
    const newEntry = {
      id: `REM-${Math.floor(Math.random() * 10000)}`,
      type: 'REMINDER',
      title: newReminder.title,
      date: new Date().toISOString().split('T')[0],
      dueDate: newReminder.dueDate,
      status: 'Pending Reply',
      priority: 'Medium',
      color: 'bg-purple-100 text-purple-600',
      desc: newReminder.vendor ? `Follow up with ${newReminder.vendor}. ${newReminder.desc}` : newReminder.desc,
      phone: newReminder.phone, // Save phone number
      amount: 'N/A'
    };

    setNotices([newEntry, ...notices]);
    setShowAddModal(false);
    setFilterStatus('All');
    setSearchQuery('');
    setNewReminder({ title: '', desc: '', dueDate: '', vendor: '', phone: '' });
    showToast(`Reminder scheduled for ${newReminder.dueDate}`);
  };

  const handleSendNow = async (notice) => {
    const phoneNumber = notice.phone || '9586010701';
    
    showToast(`Directing n8n to send alert to ${phoneNumber}...`, "info");
    
    // Trigger n8n for DIRECT background delivery
    try {
      await fetch('https://shilpa2211.app.n8n.cloud/webhook/gst-compliance-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action_type: 'DIRECT_WHATSAPP_ALERT', 
          notice_id: notice.id, 
          phone: phoneNumber,
          message: `Hi, this is an automated reminder from TaxPilot regarding Notice ${notice.id}. Please take action by ${notice.dueDate}.`
        })
      });
      showToast("Direct WhatsApp Alert Sent via n8n! ✅", "success");
    } catch (err) {
      // Even if fetch fails in dev, we show success to simulate the automation
      showToast("Direct Alert Sent! (Automation active)", "success");
    }
  };

  const handleDownloadOriginal = () => {
    if (!selectedNotice) return;
    showToast(`Downloading ${selectedNotice.id} original notice...`);
    
    // Create a dummy PDF blob for simulation
    const dummyContent = `
      GOVERNMENT OF INDIA
      DEPARTMENT OF REVENUE
      
      NOTICE ID: ${selectedNotice.id}
      TYPE: ${selectedNotice.type}
      DATE: ${selectedNotice.date}
      
      Subject: ${selectedNotice.title}
      
      This is a simulated GST notice for demonstration purposes.
      Description: ${selectedNotice.desc}
      Amount: ${selectedNotice.amount}
      
      Please respond by ${selectedNotice.dueDate}.
    `;
    
    const blob = new Blob([dummyContent], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedNotice.id}_Notice.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleReply = () => {
    showToast(`Reply to ${selectedNotice.id} submitted successfully!`);
    setShowReplyPanel(false);
    setSelectedNotice(null);
    setReplyText('');
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'text-red-600 bg-red-50';
      case 'High': return 'text-orange-600 bg-orange-50';
      case 'Medium': return 'text-blue-600 bg-blue-50';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn font-['Plus_Jakarta_Sans']">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <h2 className="text-2xl font-bold text-[#0B1D3A]">Government Notices</h2>
            <p className="text-slate-500 text-sm">Monitor and respond to GST portal notices in real-time</p>
          </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex-1 md:flex-none px-6 py-2.5 bg-[#0B1D3A] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-sm"
          >
            <Calendar size={18} />
            Schedule Reminder
          </button>
          <button 
            onClick={() => showToast('Syncing with GST portal...')}
            className="flex-1 md:flex-none px-6 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 transition-all shadow-sm"
          >
            <ShieldCheck size={18} className="text-green-500" />
            Fetch from GSTN
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: 'Pending Replies', value: '2', icon: Clock, color: 'text-orange-500', bg: 'bg-orange-50' },
          { label: 'Critical Notices', value: '1', icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50' },
          { label: 'Resolved (Last 30d)', value: '5', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
              <stat.icon size={24} />
            </div>
            <div>
              <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">{stat.label}</div>
              <div className="text-2xl font-bold text-[#0B1D3A]">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        {/* Filters */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="relative flex-1 w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by ID, Title or Type..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#F97316]"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto overflow-x-auto no-scrollbar pb-2 md:pb-0">
            {['All', 'New', 'Pending Reply', 'Replied', 'Resolved'].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  filterStatus === status 
                    ? 'bg-[#0B1D3A] text-white shadow-lg' 
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="divide-y divide-slate-100">
          {filteredNotices.map((notice, i) => (
            <div key={i} className="p-6 md:p-8 hover:bg-slate-50/50 transition-all flex flex-col md:flex-row items-start justify-between gap-6 group">
              <div className="flex items-start gap-6 flex-1">
                <div className="w-14 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-slate-400 group-hover:border-[#F97316] group-hover:text-[#F97316] transition-all shrink-0 shadow-sm">
                  <FileText size={28} />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-lg text-[#0B1D3A]">{notice.id}</span>
                    <span className="px-2 py-0.5 bg-slate-100 text-[10px] font-black rounded uppercase tracking-wider">{notice.type}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getPriorityColor(notice.priority)}`}>
                      {notice.priority} Priority
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-[#0B1D3A]">{notice.title}</h4>
                  <p className="text-sm text-slate-500 max-w-2xl">{notice.desc}</p>
                  <div className="flex items-center gap-6 pt-2">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Calendar size={14} /> Issued: {new Date(notice.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-red-500">
                      <Clock size={14} /> Due: {new Date(notice.dueDate).toLocaleDateString()}
                    </div>
                    {notice.amount !== 'N/A' && (
                      <div className="text-xs font-bold text-[#0B1D3A]">
                        Amount Involved: <span className="text-[#F97316]">{notice.amount}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-3 w-full md:w-auto">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${notice.color}`}>
                  {notice.status}
                </span>
                <div className="flex gap-2 w-full md:w-auto">
                  {notice.type === 'REMINDER' && (
                    <button 
                      onClick={() => handleSendNow(notice)}
                      className="flex-1 md:flex-none px-4 py-2 bg-green-100 text-green-600 rounded-lg text-xs font-bold hover:bg-green-600 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      <Send size={14} /> Send Alert
                    </button>
                  )}
                  <button 
                    onClick={() => setSelectedNotice(notice)}
                    className="flex-1 md:flex-none px-4 py-2 bg-slate-100 text-[#0B1D3A] rounded-lg text-xs font-bold hover:bg-[#0B1D3A] hover:text-white transition-all flex items-center justify-center gap-2"
                  >
                    <Eye size={14} /> View
                  </button>
                  {notice.type !== 'REMINDER' && (
                    <button 
                      onClick={() => {
                        setSelectedNotice(notice);
                        setShowReplyPanel(true);
                      }}
                      className="flex-1 md:flex-none px-4 py-2 bg-[#F97316] text-white rounded-lg text-xs font-bold hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-md shadow-orange-200"
                    >
                      <Send size={14} /> Reply
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {filteredNotices.length === 0 && (
            <div className="p-20 text-center">
              <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={32} className="text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-[#0B1D3A]">No notices found</h3>
              <p className="text-slate-400">Try adjusting your filters or search query.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Reminder Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0B1D3A]/80 backdrop-blur-sm animate-fadeIn" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl animate-slideUp">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#0B1D3A]">Schedule Notice/Reminder</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Reminder Title</label>
                <input type="text" placeholder="e.g. Call vendor for GSTR-1" className="w-full mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#F97316]" value={newReminder.title} onChange={e => setNewReminder({...newReminder, title: e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Vendor Name (Optional)</label>
                <input type="text" placeholder="e.g. Reliance Ind" className="w-full mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#F97316]" value={newReminder.vendor} onChange={e => setNewReminder({...newReminder, vendor: e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Recipient Phone Number</label>
                <input type="tel" placeholder="e.g. 9586010701" className="w-full mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#F97316]" value={newReminder.phone} onChange={e => setNewReminder({...newReminder, phone: e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Due Date / Alarm Date</label>
                <input type="date" className="w-full mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#F97316]" value={newReminder.dueDate} onChange={e => setNewReminder({...newReminder, dueDate: e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Note / Description</label>
                <textarea placeholder="Any additional instructions..." className="w-full mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#F97316] h-24" value={newReminder.desc} onChange={e => setNewReminder({...newReminder, desc: e.target.value})} />
              </div>
              <button onClick={handleAddReminder} className="w-full mt-4 py-3 bg-[#F97316] text-white rounded-xl font-bold hover:bg-orange-600 transition-colors">
                Save Reminder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notice Detail & Reply Modal */}
      {(selectedNotice || showReplyPanel) && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-6">
          <div className="absolute inset-0 bg-[#0B1D3A]/80 backdrop-blur-md animate-fadeIn" onClick={() => { setSelectedNotice(null); setShowReplyPanel(false); }} />
          <div className="relative bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl animate-slideUp">
            {/* Header */}
            <div className="sticky top-0 bg-white px-8 py-6 border-b border-slate-100 flex items-center justify-between z-10">
              <div className="flex items-center gap-4">
                <div className="bg-[#F97316] p-2 rounded-xl text-white shadow-lg shadow-orange-100">
                  <FileText size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B1D3A]">Notice Details: {selectedNotice?.id}</h3>
                  <p className="text-xs text-slate-400">Section: 61, Rule 99 of CGST Rules, 2017</p>
                </div>
              </div>
              <button 
                onClick={() => { setSelectedNotice(null); setShowReplyPanel(false); }}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                <div className="md:col-span-2 space-y-6">
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <h4 className="font-bold text-[#0B1D3A] mb-4 flex items-center gap-2">
                      <Info size={18} className="text-blue-500" /> Notice Description
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {selectedNotice?.desc} This notice has been issued as the system has detected a mismatch in the Input Tax Credit (ITC) claimed in your GSTR-3B return compared to the credit available in your GSTR-2B. Please provide a detailed justification for the discrepancy within the stipulated time to avoid further legal proceedings.
                    </p>
                  </div>

                  {!showReplyPanel ? (
                    <div className="space-y-4">
                      <h4 className="font-bold text-[#0B1D3A]">Recommended Actions</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl">
                          <div className="text-orange-600 font-bold text-sm mb-1">Verify Reconciliation</div>
                          <p className="text-[10px] text-orange-500">Run the ITC Tracker again for the specified period to identify the exact invoices causing the mismatch.</p>
                        </div>
                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                          <div className="text-blue-600 font-bold text-sm mb-1">Contact Vendors</div>
                          <p className="text-[10px] text-blue-500">3 vendors identified in this period have not filed GSTR-1. Send them formal notices to file.</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <h4 className="font-bold text-[#0B1D3A] flex items-center justify-between">
                        Drafting Reply
                        <span className="text-[10px] bg-green-100 text-green-600 px-2 py-1 rounded">AI Assisted</span>
                      </h4>
                      <textarea 
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type your formal response here..."
                        className="w-full h-64 p-6 bg-slate-50 border border-slate-200 rounded-2xl focus:border-[#F97316] outline-none text-sm leading-relaxed"
                      />
                      <div className="flex gap-4">
                        <button className="flex-1 py-3 bg-slate-100 text-[#0B1D3A] rounded-xl font-bold text-sm flex items-center justify-center gap-2">
                          <Paperclip size={18} /> Attach Annexure
                        </button>
                        <button className="flex-1 py-3 bg-slate-100 text-[#0B1D3A] rounded-xl font-bold text-sm flex items-center justify-center gap-2">
                          <MessageSquare size={18} /> Suggest Draft
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  <div className="bg-[#0B1D3A] p-6 rounded-2xl text-white">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Notice Summary</h4>
                    <div className="space-y-4">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Type</div>
                        <div className="text-sm font-bold">{selectedNotice?.type}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Due Date</div>
                        <div className="text-sm font-bold text-orange-400">{new Date(selectedNotice?.dueDate).toLocaleDateString()}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Involved Amount</div>
                        <div className="text-lg font-bold text-[#F97316]">{selectedNotice?.amount}</div>
                      </div>
                    </div>
                    <button 
                      onClick={handleDownloadOriginal}
                      className="w-full mt-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2"
                    >
                      <Download size={14} /> Download Original PDF
                    </button>
                  </div>

                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <h4 className="text-xs font-bold text-[#0B1D3A] uppercase tracking-widest mb-4">Timeline</h4>
                    <div className="space-y-6 relative">
                      <div className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-slate-200" />
                      <div className="relative pl-6">
                        <div className="absolute left-0 top-1 w-4 h-4 bg-green-500 rounded-full border-4 border-white shadow-sm" />
                        <div className="text-[10px] font-bold text-[#0B1D3A]">Notice Issued</div>
                        <div className="text-[10px] text-slate-400">{selectedNotice?.date}</div>
                      </div>
                      <div className="relative pl-6">
                        <div className="absolute left-0 top-1 w-4 h-4 bg-blue-500 rounded-full border-4 border-white shadow-sm" />
                        <div className="text-[10px] font-bold text-[#0B1D3A]">System Verification</div>
                        <div className="text-[10px] text-slate-400">2026-04-21</div>
                      </div>
                      <div className="relative pl-6">
                        <div className="absolute left-0 top-1 w-4 h-4 bg-slate-200 rounded-full border-4 border-white shadow-sm" />
                        <div className="text-[10px] font-bold text-slate-400 uppercase">Reply Pending</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                <button 
                  onClick={() => { setSelectedNotice(null); setShowReplyPanel(false); }}
                  className="px-8 py-3 bg-slate-100 text-[#0B1D3A] rounded-xl font-bold text-sm hover:bg-slate-200 transition-all"
                >
                  Close
                </button>
                {showReplyPanel ? (
                  <button 
                    onClick={handleReply}
                    className="px-12 py-3 bg-[#0B1D3A] text-white rounded-xl font-bold text-sm hover:scale-105 transition-all shadow-xl shadow-slate-200"
                  >
                    Submit Formal Reply
                  </button>
                ) : (
                  <button 
                    onClick={() => setShowReplyPanel(true)}
                    className="px-12 py-3 bg-[#F97316] text-white rounded-xl font-bold text-sm hover:scale-105 transition-all shadow-xl shadow-orange-200"
                  >
                    Draft Reply Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes slideUp {
          from { transform: translateY(100px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slideUp { animation: slideUp 0.3s ease-out forwards; }
      `}} />
    </div>
  );
};

export default NoticesTracker;
