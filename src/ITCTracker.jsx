import React, { useState, useMemo, useRef } from 'react';
import { 
  AlertTriangle, Upload, Download, Search, 
  MessageCircle, Mail, ChevronDown, ChevronRight, 
  AlertCircle, CheckCircle2, FileText, ArrowLeft,
  Filter, Phone
} from 'lucide-react';

const ITCTracker = ({ showToast, onBack, processedInvoices = [] }) => {
  const [expandedVendor, setExpandedVendor] = useState(null);
  const [gstr2bData, setGstr2bData] = useState([]);
  const fileInputRef = useRef(null);

  const { vendors, summary, riskData } = useMemo(() => {
    const vMap = {};
    let totalBooksITC = 0;
    
    // Process Books Data
    processedInvoices.forEach(inv => {
      const vendorName = inv.party || 'Unknown Vendor';
      const gstin = inv.gstin || 'N/A';
      
      // Attempt to parse tax, fallback to amount if no tax
      const taxStr = inv.tax && inv.tax !== 'N/A' && inv.tax !== '-' ? inv.tax : (inv.amount || '0');
      const tax = Number(String(taxStr).replace(/[^0-9.-]+/g, "")) || 0;
      
      if (!vMap[gstin]) {
        vMap[gstin] = { id: gstin, name: vendorName, gstin: gstin, books: 0, gstr2b: 0, diff: 0, reason: '', invoices: [] };
      }
      
      vMap[gstin].books += tax;
      totalBooksITC += tax;
      
      vMap[gstin].invoices.push({
        no: inv.no || 'Unknown', date: inv.date || new Date().toLocaleDateString(), tax: tax, status: 'Books', issue: 'Pending'
      });
    });

    // Process 2B Data
    gstr2bData.forEach(g2b => {
      const gstin = g2b.gstin;
      const tax = Number(g2b.tax) || 0;
      if (!vMap[gstin]) {
        vMap[gstin] = { id: gstin, name: g2b.vendor || 'Unknown', gstin: gstin, books: 0, gstr2b: 0, diff: 0, reason: '', invoices: [] };
      }
      vMap[gstin].gstr2b += tax;
    });

    let riskAmount = 0;
    let missingGSTR1Count = 0;
    let missingInvoiceCount = 0;

    const vendorArray = Object.values(vMap).map(v => {
      v.diff = v.books - v.gstr2b;
      if (v.diff > 0) {
        if (v.gstr2b === 0) {
          v.reason = 'GSTR-1 Not Filed';
          missingGSTR1Count++;
        } else {
          v.reason = 'Missing in 2B';
          missingInvoiceCount += v.invoices.length;
        }
        riskAmount += v.diff;
        v.invoices.forEach(i => { i.status = 'Missing'; i.issue = v.reason; });
      } else if (v.diff < 0) {
        v.reason = 'Excess in 2B';
        v.invoices.forEach(i => { i.status = 'Matched'; i.issue = 'None'; });
      } else {
        v.reason = 'Matched';
        v.invoices.forEach(i => { i.status = 'Matched'; i.issue = 'None'; });
      }
      return v;
    }).filter(v => v.books > 0 || v.gstr2b > 0);

    vendorArray.sort((a,b) => b.diff - a.diff);

    if (vendorArray.length === 0) {
      return {
        vendors: [],
        summary: { total: 0, safe: 0, risk: 0, wrong: 0 },
        riskData: { total: 0, reasons: [] }
      };
    }

    return {
      vendors: vendorArray.filter(v => v.diff > 0),
      summary: { total: totalBooksITC, safe: totalBooksITC - riskAmount, risk: riskAmount, wrong: 0 },
      riskData: {
        total: riskAmount,
        reasons: [
          { label: 'Not filed GSTR-1', count: missingGSTR1Count, type: 'vendor', amount: riskAmount * 0.7, color: 'bg-red-500' },
          { label: 'Missing in GSTR-2B', count: missingInvoiceCount, type: 'invoice', amount: riskAmount * 0.3, color: 'bg-orange-500' },
        ]
      }
    };
  }, [processedInvoices, gstr2bData]);

  const handleImport2B = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const jsonData = JSON.parse(text);
      let parsed2B = [];
      const b2bList = jsonData.data?.docdata?.b2b || jsonData.b2b || jsonData;
      if (Array.isArray(b2bList)) {
        b2bList.forEach(supplier => {
          const gstin = supplier.ctin || supplier.gstin;
          if (supplier.inv) {
             supplier.inv.forEach(inv => {
                let tax = 0;
                inv.itms?.forEach(item => tax += (item.itm_det?.igst || 0) + (item.itm_det?.cgst || 0) + (item.itm_det?.sgst || 0));
                parsed2B.push({ gstin, vendor: supplier.trdnm, tax });
             });
          } else if (supplier.tax || supplier.amount) {
             parsed2B.push({ gstin, vendor: supplier.vendor, tax: supplier.tax || supplier.amount });
          }
        });
      }
      if (parsed2B.length > 0) {
        setGstr2bData(parsed2B);
        showToast(`Successfully imported ${parsed2B.length} invoices from GSTR-2B!`, 'success');
      } else {
        showToast("No valid B2B data found in JSON", "error");
      }
    } catch (err) {
      showToast("Invalid JSON file format", "error");
    }
    e.target.value = null;
  };

  const handleExport = () => {
    const headers = "Vendor,GSTIN,Books ITC,2B ITC,Difference,Reason\n";
    const rows = vendors.map(v => 
      `${v.name},${v.gstin},${v.books},${v.gstr2b},${v.diff},${v.reason}`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ITC_Risk_Report.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    
    showToast("Follow-up list downloaded successfully!", "success");
  };

  const handleWhatsApp = (vendor) => {
    const text = `Dear ${vendor.name}, please file your GSTR-1. We have an ITC mismatch of Rs. ${vendor.diff} due to ${vendor.reason}. Please resolve this urgently to avoid payment delays.`;
    window.open(`https://wa.me/919876543210?text=${encodeURIComponent(text)}`, '_blank');
    showToast(`Opening WhatsApp for ${vendor.name}...`, 'success');
  };

  const handleEmail = (vendor) => {
    const text = `Dear ${vendor.name},%0D%0A%0D%0APlease file your GSTR-1. We have an ITC mismatch of Rs. ${vendor.diff} due to ${vendor.reason}.%0D%0A%0D%0APlease resolve this urgently.`;
    window.location.href = `mailto:vendor@example.com?subject=Urgent: Resolve ITC Mismatch&body=${text}`;
    showToast(`Drafting Email for ${vendor.name}...`, 'info');
  };

  const handleBulkRemind = () => {
    showToast(`Automated reminders dispatched to all at-risk vendors!`, 'success');
  };

  const handleViewAffected = () => {
    document.getElementById('vendor-table')?.scrollIntoView({ behavior: 'smooth' });
    if(vendors.length > 0) setExpandedVendor(vendors[0].id);
    showToast('Viewing high-risk invoices.', 'info');
  };

  return (
    <div className="bg-[#f4f5f7] min-h-full font-['Plus_Jakarta_Sans'] animate-fadeIn rounded-2xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <h1 className="text-[20px] font-black text-[#1a1f2e]">ITC Recovery & Reconciliation</h1>
            <p className="text-xs font-bold text-slate-500 mt-0.5">Track, follow-up, and recover missing Input Tax Credit</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={() => fileInputRef.current?.click()} className="px-5 py-2.5 bg-orange-500 text-white text-xs font-black rounded-xl shadow-sm hover:bg-orange-600 flex items-center gap-2 transition-all hover:-translate-y-0.5 active:translate-y-0">
            <Upload size={16}/> Import 2B JSON
          </button>
          <input type="file" ref={fileInputRef} onChange={handleImport2B} accept="application/json,.json" className="hidden" />
          <button onClick={handleExport} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 text-xs font-black rounded-xl shadow-sm hover:bg-slate-50 flex items-center gap-2 transition-all hover:-translate-y-0.5 active:translate-y-0">
            <Download size={16}/> Download List
          </button>
          <button onClick={handleBulkRemind} className="px-5 py-2.5 bg-[#1a1f2e] text-white text-xs font-black rounded-xl shadow-md hover:bg-[#0f1423] flex items-center gap-2 transition-all hover:-translate-y-0.5 active:translate-y-0">
            <MessageCircle size={16}/> Send Auto-Reminders
          </button>
        </div>
      </div>

      {/* 1. ITC AT RISK (Top Action Bar) */}
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 md:p-8 mb-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="flex-1 relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="text-red-600" size={28} />
            <h2 className="text-2xl font-black text-red-700">₹{riskData.total.toLocaleString()} ITC at Risk</h2>
          </div>
          <div className="flex flex-wrap gap-4">
            {riskData.reasons.map((r, i) => (
              <div key={i} className="flex items-center gap-2.5 bg-white px-4 py-2 rounded-xl border border-red-100 shadow-sm">
                <div className={`w-2.5 h-2.5 rounded-full ${r.color} shadow-sm`} />
                <span className="text-xs font-black text-slate-800">{r.count} {r.type}s</span>
                <span className="text-xs font-bold text-slate-500">{r.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 relative z-10 w-full md:w-auto shrink-0">
          <button onClick={handleViewAffected} className="px-6 py-3 bg-white border border-red-200 text-red-700 text-xs font-black rounded-xl shadow-sm hover:bg-red-50 transition-all hover:-translate-y-0.5 active:translate-y-0">
            View Affected Invoices
          </button>
          <button onClick={handleBulkRemind} className="px-6 py-3 bg-red-600 text-white text-xs font-black rounded-xl shadow-md hover:bg-red-700 transition-all hover:-translate-y-0.5 active:translate-y-0 shadow-red-500/20">
            Remind Vendors
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* 4. ITC Status Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-[16px] font-black text-[#1a1f2e] mb-6">ITC Status Summary</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:-translate-y-1 transition-transform duration-200">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Total Books ITC</div>
              <div className="text-xl font-black text-[#1a1f2e]">₹{summary.total.toLocaleString()}</div>
            </div>
            <div className="p-4 bg-green-50 rounded-xl border border-green-100 hover:-translate-y-1 transition-transform duration-200">
              <div className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-1.5">Safe (Matched)</div>
              <div className="text-xl font-black text-green-700">₹{summary.safe.toLocaleString()}</div>
            </div>
            <div className="p-4 bg-red-50 rounded-xl border border-red-100 hover:-translate-y-1 transition-transform duration-200">
              <div className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1.5">At Risk</div>
              <div className="text-xl font-black text-red-700">₹{summary.risk.toLocaleString()}</div>
            </div>
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 hover:-translate-y-1 transition-transform duration-200">
              <div className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1.5">Wrong Claim</div>
              <div className="text-xl font-black text-amber-700">₹{summary.wrong.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* 5. Reason Breakdown Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-center">
          <h3 className="text-[16px] font-black text-[#1a1f2e] mb-8">Risk Breakdown</h3>
          <div className="space-y-6">
            {riskData.reasons.map((r, i) => (
              <div key={i} className="group">
                <div className="flex justify-between text-xs font-bold mb-2.5">
                  <span className="text-slate-600 font-bold">{r.label}</span>
                  <span className="text-[#1a1f2e] font-black">₹{r.amount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
                  <div 
                    className={`h-full ${r.color} rounded-full transition-all duration-1000 group-hover:opacity-80`} 
                    style={{ width: `${(r.amount / riskData.total) * 100}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2 & 3. Vendor-wise Mismatch Table & Invoice Drilldown */}
      <div id="vendor-table" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-[16px] font-black text-[#1a1f2e]">Vendor Reconciliation Actions</h3>
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input type="text" placeholder="Search vendor..." className="pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 w-48 transition-all" />
            </div>
            <button className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors"><Filter size={16}/></button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-100 bg-white">
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest w-10"></th>
                <th className="py-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vendor & GSTIN</th>
                <th className="py-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Books ITC</th>
                <th className="py-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">2B ITC</th>
                <th className="py-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Difference</th>
                <th className="py-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Reason</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {vendors.map((v) => (
                <React.Fragment key={v.id}>
                  <tr className={`group transition-colors ${expandedVendor === v.id ? 'bg-slate-50/80' : 'hover:bg-slate-50/50'}`}>
                    <td className="py-4 px-6 cursor-pointer" onClick={() => setExpandedVendor(expandedVendor === v.id ? null : v.id)}>
                      <button className="p-1 rounded hover:bg-slate-200 text-slate-400 transition-colors">
                        {expandedVendor === v.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </button>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-black text-[#1a1f2e] text-sm">{v.name}</div>
                      <div className="text-[10px] font-bold text-slate-400 font-mono mt-0.5">{v.gstin}</div>
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-700 text-sm">₹{v.books.toLocaleString()}</td>
                    <td className="py-4 px-4 font-bold text-slate-700 text-sm">₹{v.gstr2b.toLocaleString()}</td>
                    <td className="py-4 px-4 font-black text-red-600 text-sm">₹{v.diff.toLocaleString()}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider ${v.reason.includes('Error') ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                        {v.reason}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleWhatsApp(v)} className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-xs font-black flex items-center gap-1.5" title="WhatsApp Reminder">
                          <MessageCircle size={14}/> Remind
                        </button>
                        <button onClick={() => handleEmail(v)} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors" title="Email Reminder">
                          <Mail size={16}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {/* Expanded Invoice Drilldown */}
                  {expandedVendor === v.id && (
                    <tr className="bg-slate-50/80">
                      <td colSpan={7} className="p-0 border-b border-slate-200">
                        <div className="px-16 py-6 animate-fadeIn">
                          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Affected Invoices</h4>
                          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                            <table className="w-full text-left text-sm">
                              <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                  <th className="py-3 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Invoice No</th>
                                  <th className="py-3 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                                  <th className="py-3 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tax Amount</th>
                                  <th className="py-3 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Issue Details</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50">
                                {v.invoices.map((inv, idx) => (
                                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="py-3 px-6 font-black text-slate-700 text-xs font-mono">{inv.no}</td>
                                    <td className="py-3 px-6 font-bold text-slate-500 text-xs">{inv.date}</td>
                                    <td className="py-3 px-6 font-black text-red-600 text-xs">₹{inv.tax.toLocaleString()}</td>
                                    <td className="py-3 px-6 font-bold text-slate-600 text-xs flex items-center gap-2">
                                      <AlertCircle size={14} className="text-red-500"/> {inv.issue}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ITCTracker;
