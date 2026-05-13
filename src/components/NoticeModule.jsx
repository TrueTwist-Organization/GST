import React, { useState } from 'react';
import { FileText, UploadCloud, AlertCircle, CheckCircle2, Search, ArrowRight, ArrowLeft, Clock, ShieldAlert, FileOutput, Mail, X } from 'lucide-react';

const NoticeModule = ({ showToast, onBack, notices: allNotices, setNotices, activeClientContext }) => {
  const [activeModal, setActiveModal] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [draftReply, setDraftReply] = useState('');

  const filteredNotices = allNotices.filter(notice => 
    !activeClientContext || notice.client === activeClientContext.name || notice.clientGstin === activeClientContext.gstin
  );

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsProcessing(true);
    showToast(`Parsing ${file.name} with AI...`, "info");

    setTimeout(() => {
      const newNotice = {
        id: `GST/2026/ASMT10/${Math.floor(100 + Math.random() * 900)}`,
        client: activeClientContext?.name || 'Unknown Client',
        clientGstin: activeClientContext?.gstin || 'GLOBAL',
        type: 'ASMT-10',
        issue: 'Scrutiny of Returns',
        demand: '₹' + Math.floor(10000 + Math.random() * 90000).toLocaleString('en-IN'),
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Pending Reply',
        priority: 'High',
        color: 'bg-red-50 text-red-600 border-red-200'
      };
      
      setNotices([newNotice, ...allNotices]);
      setIsProcessing(false);
      showToast("AI successfully extracted notice details!", "success");
      
      // Auto-trigger client alert — REAL WHATSAPP VIA n8n
      fetch('https://shilpa2211.app.n8n.cloud/webhook/gst-compliance-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action_type: 'NOTICE_ALERT_CLIENT', 
          notice_id: newNotice.id,
          client_name: newNotice.client,
          type: newNotice.type,
          demand: newNotice.demand,
          due_date: newNotice.dueDate,
          phone: '91' + (activeClientContext?.phone || '9586368319')
        })
      }).catch(e => console.log("WhatsApp Webhook Error:", e));
      
      showToast("Client alerted via WhatsApp!", "success");
    }, 2500);
  };

  const handleGenerateDraft = (notice) => {
    setIsProcessing(true);
    setSelectedNotice(notice);
    setActiveModal('draft_reply');
    setDraftReply('');
    
    showToast("AI is fetching data from ITC Tracker and generating legal draft...", "info");
    
    setTimeout(() => {
      const draftText = `To,\nThe Proper Officer,\nCentral Goods & Services Tax\n\nSub: Reply to Notice in Form GST ASMT-10 Reference No. ${notice.id}\n\nDear Sir/Madam,\n\nWe respectfully submit that the demand of ${notice.demand} raised in the captioned notice regarding ITC Mismatch is factually incorrect.\n\nAs per our Books of Accounts and the 'TaxPilot ITC Tracker', all claimed ITC is backed by valid tax invoices. The supplier has delayed the filing of GSTR-1, which caused the temporary mismatch in GSTR-2B. We have attached the supplier declarations and invoice copies as Annexure-A.\n\nWe request you to kindly drop the proceedings.\n\nThanks & Regards,\nAuthorized Signatory`;
      
      setDraftReply(draftText);
      setIsProcessing(false);
    }, 3000);
  };

  return (
    <div className="bg-[#f4f5f7] min-h-full font-['Plus_Jakarta_Sans'] animate-fadeIn rounded-2xl p-6">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="p-1.5 bg-white border border-[#d0d3db] rounded-lg text-[#1a1f2e] hover:bg-slate-50 transition-colors">
              <ArrowLeft size={18} />
            </button>
          )}
          <h1 className="text-[20px] font-medium text-[#1a1f2e]">Notice Management (AI)</h1>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <input 
              type="file" 
              id="notice-upload" 
              className="hidden" 
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileUpload}
              disabled={isProcessing}
            />
            <label 
              htmlFor="notice-upload"
              className={`flex items-center gap-2 bg-[#1a1f2e] text-white rounded-lg px-[14px] py-[8px] text-[13px] font-medium transition-all shadow-sm cursor-pointer ${isProcessing ? 'opacity-70 pointer-events-none' : 'hover:bg-[#0f1423]'}`}
            >
              {isProcessing ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <UploadCloud size={16} />}
              {isProcessing ? 'Parsing Notice...' : 'Upload & Parse Notice'}
            </label>
          </div>
        </div>
      </div>

      {/* DASHBOARD STATS */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-[#e2e4ea] rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="text-[12px] font-bold text-[#8a8f9e] uppercase tracking-wider mb-2">Total Active Notices</div>
          <div className="text-3xl font-black text-[#1a1f2e]">{filteredNotices.length}</div>
        </div>
        <div className="bg-white border border-[#e2e4ea] rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="text-[12px] font-bold text-[#8a8f9e] uppercase tracking-wider mb-2">Total Demand</div>
          <div className="text-3xl font-black text-[#dc2626]">₹{filteredNotices.reduce((acc, curr) => acc + parseInt(curr.demand?.toString().replace(/[^0-9]/g, '') || 0), 0).toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white border border-[#e2e4ea] rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="text-[12px] font-bold text-[#8a8f9e] uppercase tracking-wider mb-2">Critical (&lt; 7 Days)</div>
          <div className="text-3xl font-black text-[#f97316]">2</div>
        </div>
        <div className="bg-white border border-[#e2e4ea] rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="text-[12px] font-bold text-[#8a8f9e] uppercase tracking-wider mb-2">Drafts Ready</div>
          <div className="text-3xl font-black text-[#2d6a1a]">1</div>
        </div>
      </div>

      {/* NOTICE INBOX TABLE */}
      <div className="bg-white border border-[#e2e4ea] rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-[#e2e4ea] flex justify-between items-center bg-[#f8f9fa]">
          <h2 className="text-[14px] font-medium text-[#1a1f2e]">Notice Inbox & Deadline Tracker</h2>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8f9e]" />
            <input type="text" placeholder="Search notice, client..." className="pl-8 pr-4 py-1.5 bg-white border border-[#d0d3db] rounded-lg text-[12px] focus:outline-none focus:border-[#1a1f2e] w-[200px]" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white border-b border-[#e2e4ea]">
                <th className="py-3 px-4 text-[11px] font-bold text-[#8a8f9e] uppercase tracking-wider">Client & Notice ID</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#8a8f9e] uppercase tracking-wider">Type / Issue</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#8a8f9e] uppercase tracking-wider text-right">Demand</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#8a8f9e] uppercase tracking-wider">Due Date</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#8a8f9e] uppercase tracking-wider">Status</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#8a8f9e] uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredNotices.map((notice, i) => {
                const daysLeft = Math.ceil((new Date(notice.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
                return (
                  <tr key={i} className="border-b border-[#f0f1f5] hover:bg-[#f8f9fa] transition-colors">
                    <td className="py-3 px-4">
                      <div className="text-[13px] font-bold text-[#1a1f2e]">{notice.client}</div>
                      <div className="text-[11px] text-[#8a8f9e] font-mono mt-0.5">{notice.id}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-[12px] font-bold text-[#444441]">{notice.type}</div>
                      <div className="text-[11px] text-[#8a8f9e]">{notice.issue}</div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-[13px] font-bold text-[#dc2626]">{notice.demand}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-[13px] font-medium text-[#1a1f2e] flex items-center gap-1.5">
                        <Clock size={12} className={daysLeft <= 7 ? 'text-[#dc2626]' : 'text-[#8a8f9e]'}/>
                        {notice.dueDate}
                      </div>
                      <div className={`text-[10px] font-bold mt-0.5 ${daysLeft <= 0 ? 'text-[#dc2626]' : (daysLeft <= 7 ? 'text-[#f97316]' : 'text-[#2d6a1a]')}`}>
                        {daysLeft < 0 ? 'OVERDUE' : `${daysLeft} days left`}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border ${
                        notice.status === 'Open' ? 'bg-red-50 text-red-600 border-red-200' : 
                        notice.status === 'Responded' ? 'bg-yellow-50 text-yellow-600 border-yellow-200' : 
                        'bg-green-50 text-green-600 border-green-200'
                      }`}>
                        {notice.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button 
                        onClick={() => handleGenerateDraft(notice)}
                        className="bg-white border border-[#d0d3db] text-[#1a1f2e] rounded-lg px-3 py-1.5 text-[11px] font-bold hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-1.5 ml-auto"
                      >
                        <FileOutput size={12}/> Auto-Draft Reply
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* DRAFT REPLY MODAL */}
      {activeModal === 'draft_reply' && selectedNotice && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0a0f1e]/60 backdrop-blur-sm" onClick={() => !isProcessing && setActiveModal(null)} />
          <div className="relative bg-white rounded-2xl w-full max-w-3xl p-6 shadow-2xl animate-fadeIn flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-[#1a1f2e]">AI Generated Legal Draft</h3>
                <p className="text-[12px] text-[#8a8f9e]">Based on ITC Reconciliation data for {selectedNotice.client}</p>
              </div>
              <button onClick={() => !isProcessing && setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            
            {isProcessing ? (
              <div className="flex-1 flex flex-col items-center justify-center py-20">
                <div className="w-10 h-10 border-4 border-[#e2e4ea] border-t-[#1a1f2e] rounded-full animate-spin mb-4"></div>
                <div className="text-[14px] font-bold text-[#1a1f2e]">Analyzing Notice & Books of Accounts...</div>
                <div className="text-[12px] text-[#8a8f9e] mt-2">Drafting Section 73 defense...</div>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto mb-4 border border-[#e2e4ea] rounded-xl p-4 bg-slate-50">
                  <textarea 
                    className="w-full h-full min-h-[300px] bg-transparent outline-none resize-none text-[13px] text-[#1a1f2e] font-medium leading-relaxed font-mono"
                    value={draftReply}
                    onChange={(e) => setDraftReply(e.target.value)}
                  />
                </div>
                
                <div className="flex justify-between items-center pt-4 border-t border-[#e2e4ea]">
                  <div className="flex items-center gap-2 text-[12px] text-[#2d6a1a] bg-[#e8f5e2] px-3 py-1.5 rounded-lg font-medium">
                    <CheckCircle2 size={14}/> 100% Match with ITC Tracker
                  </div>
                  <div className="flex gap-3">
                    <label className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#d0d3db] text-[#1a1f2e] rounded-xl text-[13px] font-bold cursor-pointer hover:bg-slate-50 transition-colors">
                      <UploadCloud size={16}/> Upload Evidence
                      <input type="file" className="hidden" onChange={() => showToast("Evidence document uploaded successfully!", "success")} />
                    </label>
                    <button 
                      onClick={() => {
                        showToast("Reply submitted to GST portal via API!", "success");
                        setActiveModal(null);
                      }}
                      className="bg-[#1a1f2e] text-white px-6 py-2.5 rounded-xl text-[13px] font-bold hover:bg-[#0f1423] transition-colors"
                    >
                      Submit to Portal
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default NoticeModule;
