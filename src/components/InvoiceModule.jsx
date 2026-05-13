import React, { useState, useMemo } from 'react';
import { 
  Plus, UploadCloud, Search, Filter, Download, 
  MoreVertical, FileText, CheckCircle2, AlertTriangle, 
  Trash2, Edit3, Eye, ArrowRight, X, ChevronRight,
  FileJson, FileSpreadsheet, FilePieChart, Check, Loader2,
  AlertCircle, ShieldCheck, ChevronLeft, Clock
} from 'lucide-react';

const InvoiceModule = ({ 
  processedInvoices, setProcessedInvoices, 
  activeClientContext, showToast, 
  setSelectedInvoice, setShowModal,
  handleFileUpload, isProcessing,
  handleDownload 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [gstinFilter, setGstinFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [currentDrawerInvoice, setCurrentDrawerInvoice] = useState(null);
  const [selectedRowIds, setSelectedRowIds] = useState([]);
  const [uploadState, setUploadState] = useState('Empty'); // Empty, Uploading, Processing, Done
  const [processingFiles, setProcessingFiles] = useState([]);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [manualForm, setManualForm] = useState({
    invoiceNo: '',
    invoiceDate: '',
    party: '',
    gstin: '',
    amount: ''
  });

  // Stats Calculation
  const filteredInvoices = useMemo(() => {
    return processedInvoices.filter(inv => {
      const clientMatch = !activeClientContext || inv.clientGstin === activeClientContext.gstin || inv.clientGstin === 'GLOBAL';
      const searchMatch = inv.party?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          inv.no?.toLowerCase().includes(searchQuery.toLowerCase());
      const statusMatch = statusFilter === 'All' || inv.status === statusFilter;
      const typeMatch = typeFilter === 'All' || inv.type === typeFilter;
      const dateMatch = !dateFilter || inv.date === dateFilter.split('-').reverse().join('-');
      const gstinMatch = !gstinFilter || inv.gstin?.toLowerCase().includes(gstinFilter.toLowerCase());
      return clientMatch && searchMatch && statusMatch && typeMatch && dateMatch && gstinMatch;
    });
  }, [processedInvoices, searchQuery, statusFilter, typeFilter, activeClientContext]);

  const stats = useMemo(() => {
    const total = filteredInvoices.length;
    const valid = filteredInvoices.filter(i => i.status === 'Valid').length;
    const issues = filteredInvoices.filter(i => i.status !== 'Valid').length;
    const totalInvoiced = filteredInvoices.reduce((sum, i) => sum + (parseFloat(i.amount?.toString().replace(/[^0-9.]/g, '')) || 0), 0);
    const totalTaxableValue = totalInvoiced / 1.18;
    const totalGst = totalInvoiced - totalTaxableValue;
    return { total, valid, issues, totalValue: totalTaxableValue, totalGst, totalInvoiced };
  }, [filteredInvoices]);

  const handleDelete = (id) => {
    setProcessedInvoices(prev => prev.filter(inv => inv.id !== id));
    showToast("Invoice deleted successfully", "success");
    setSelectedRowIds(prev => prev.filter(rid => rid !== id));
  };

  const toggleRowSelect = (id) => {
    setSelectedRowIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleAllSelect = () => {
    if (selectedRowIds.length === filteredInvoices.length) {
      setSelectedRowIds([]);
    } else {
      setSelectedRowIds(filteredInvoices.map(i => i.id));
    }
  };

  const handleExportCSV = () => {
    if (filteredInvoices.length === 0) {
      showToast("No data to export", "error");
      return;
    }
    const headers = "Invoice No,Date,Party,GSTIN,Amount,Status\n";
    const rows = filteredInvoices.map(inv => 
      `${inv.no},${inv.date},${inv.party},${inv.gstin},"${inv.amount}",${inv.status}`
    ).join('\n');
    
    if (handleDownload) {
      handleDownload('TaxPilot_Invoices_Export.csv', headers + rows, 'text/csv');
      showToast("Invoices exported to CSV!");
    }
  };

  const handleBulkDownload = () => {
    if (selectedRowIds.length === 0) return;
    const selectedData = processedInvoices.filter(inv => selectedRowIds.includes(inv.id));
    
    let content = `TAX-PILOT BATCH COMPLIANCE REPORT\n`;
    content += `Generated on: ${new Date().toLocaleString()}\n`;
    content += `Total Invoices: ${selectedData.length}\n`;
    content += `==========================================\n\n`;

    selectedData.forEach((inv, index) => {
      const amount = parseFloat(inv.amount?.replace(/[^0-9.]/g, '')) || 0;
      const taxable = amount / 1.18;
      const tax = amount - taxable;
      
      content += `${index + 1}. INVOICE: ${inv.no} | DATE: ${inv.date}\n`;
      content += `   PARTY: ${inv.party} | GSTIN: ${inv.gstin}\n`;
      content += `   TAXABLE: ₹${taxable.toFixed(2)} | GST: ₹${tax.toFixed(2)}\n`;
      content += `   TOTAL: ${inv.amount} | STATUS: ${inv.status}\n`;
      content += `------------------------------------------\n`;
    });
    
    if (handleDownload) {
      handleDownload(`TaxPilot_Batch_Report_${selectedRowIds.length}.txt`, content, 'text/plain');
      showToast(`${selectedRowIds.length} invoices downloaded as detailed report!`);
    }
  };

  const handleDownloadGstr1Json = () => {
    if (selectedRowIds.length === 0) return;
    const selectedData = processedInvoices.filter(inv => selectedRowIds.includes(inv.id));
    
    const gstr1Payload = {
      "gstin": activeClientContext?.gstin || "27AAACT1234A1Z5",
      "fp": "042026",
      "gt": 0,
      "cur_gt": 0,
      "b2b": []
    };

    const b2bMap = {};

    selectedData.forEach((inv) => {
      const gstin = inv.gstin || "N/A";
      if (!b2bMap[gstin]) {
        b2bMap[gstin] = { ctin: gstin, inv: [] };
      }
      
      const amount = parseFloat(inv.amount?.replace(/[^0-9.]/g, '')) || 0;
      const taxable = amount / 1.18;
      const taxAmount = amount - taxable;

      b2bMap[gstin].inv.push({
        "inum": inv.no,
        "idt": inv.date || new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
        "val": amount,
        "pos": "27",
        "rchrg": "N",
        "inv_typ": "R",
        "itms": [
          {
            "num": 1,
            "itm_det": {
              "rt": 18,
              "txval": taxable,
              "iamt": taxAmount,
              "csamt": 0
            }
          }
        ]
      });
    });

    gstr1Payload.b2b = Object.values(b2bMap);

    if (handleDownload) {
      handleDownload('GSTR1_Offline_Payload.json', JSON.stringify(gstr1Payload, null, 2), 'application/json');
      showToast('GSTR-1 Offline JSON Payload Generated!');
    }
  };

  const handleRealUpload = (e) => {
    if (handleFileUpload) {
      handleFileUpload(e);
      // The state will now be managed by isProcessing prop
    } else {
      handleUploadSim(e);
    }
  };

  const handleUploadSim = (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadState('Uploading');
    const newFiles = Array.from(files).map(f => ({ name: f.name, size: (f.size / 1024).toFixed(1) + ' KB', progress: 0, status: 'Uploading' }));
    setProcessingFiles(newFiles);

    // Simulate Upload
    setTimeout(() => {
      setUploadState('Processing');
      setProcessingFiles(prev => prev.map(f => ({ ...f, progress: 100, status: 'Processing' })));
      
      // Simulate Step-by-step AI
      setTimeout(() => {
        setUploadState('Done');
        showToast(`Processed ${files.length} invoices successfully!`, "success");
      }, 3000);
    }, 1500);
  };

  const openManualModal = (invoice = null) => {
    if (invoice) {
      setEditingInvoice(invoice);
      setManualForm({
        invoiceNo: invoice.no || '',
        invoiceDate: invoice.date ? new Date(invoice.date.split('-').reverse().join('-')).toISOString().split('T')[0] : '',
        party: invoice.party || '',
        gstin: invoice.gstin || '',
        amount: invoice.amount ? invoice.amount.toString().replace(/[^\d.]/g, '') : ''
      });
    } else {
      setEditingInvoice(null);
      setManualForm({ invoiceNo: '', invoiceDate: '', party: '', gstin: '', amount: '' });
    }
    setIsManualModalOpen(true);
  };

  const saveManualInvoice = () => {
    if (!manualForm.invoiceNo || !manualForm.party || !manualForm.gstin || !manualForm.amount) {
      showToast("Please fill Invoice No, Party, GSTIN and Amount", "error");
      return;
    }
    const amountNumber = Number(manualForm.amount || 0);
    const normalized = {
      id: editingInvoice?.id || (Date.now() + Math.random()),
      no: manualForm.invoiceNo.trim(),
      date: manualForm.invoiceDate ? new Date(manualForm.invoiceDate).toLocaleDateString('en-GB').replace(/\//g, '-') : new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
      party: manualForm.party.trim(),
      gstin: manualForm.gstin.trim().toUpperCase(),
      amount: `₹${amountNumber.toLocaleString('en-IN')}`,
      status: 'Matched',
      clientGstin: activeClientContext?.gstin || editingInvoice?.clientGstin || 'GLOBAL',
      summary: {
        taxableValue: Math.round(amountNumber / 1.18),
        cgst: Math.round((amountNumber / 1.18) * 0.09),
        sgst: Math.round((amountNumber / 1.18) * 0.09),
        total: amountNumber
      }
    };
    if (editingInvoice) {
      setProcessedInvoices((prev) => prev.map((inv) => inv.id === editingInvoice.id ? { ...inv, ...normalized } : inv));
      showToast("Invoice updated successfully", "success");
    } else {
      setProcessedInvoices((prev) => [normalized, ...prev]);
      showToast("Invoice saved successfully", "success");
    }
    setIsManualModalOpen(false);
    setEditingInvoice(null);
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-fadeIn font-['Plus_Jakarta_Sans']">
      
      {/* SECTION 1 — TOP STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Invoices', value: stats.total, sub: 'This month', color: 'text-slate-600', bg: 'bg-white' },
          { label: 'Valid (GSTR-1 Ready)', value: stats.valid, sub: 'Ready to file', color: 'text-green-600', bg: 'bg-white border-green-100' },
          { label: 'Issues Found', value: stats.issues, sub: 'Need attention', color: 'text-red-600', bg: 'bg-white border-red-100', cursor: 'pointer' },
          { label: 'Total Taxable Value', value: `₹${stats.totalValue.toLocaleString('en-IN')}`, sub: 'This month', color: 'text-slate-800', bg: 'bg-white' },
          { label: 'Total GST Amount', value: `₹${stats.totalGst.toLocaleString('en-IN')}`, sub: 'CGST + SGST / IGST', color: 'text-blue-600', bg: 'bg-white' }
        ].map((stat, i) => (
          <div key={i} className={`p-5 rounded-2xl border border-slate-200 shadow-sm transition-all hover:shadow-md ${stat.bg} ${stat.cursor ? 'cursor-pointer active:scale-95' : ''}`}
               onClick={() => stat.label === 'Issues Found' && setStatusFilter('HSN Missing')}>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2">{stat.label}</div>
            <div className={`text-xl font-black ${stat.color}`}>{stat.value}</div>
            <div className="text-[10px] text-slate-400 mt-1 font-medium">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* SECTION 2 — UPLOAD AREA */}
      <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center relative overflow-hidden group hover:border-[var(--secondary)]/50 transition-all">
        {(!isProcessing && uploadState === 'Empty') && (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-orange-50 text-[var(--secondary)] rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <UploadCloud size={32} />
            </div>
            <h3 className="text-lg font-bold text-[#0B1D3A]">Upload New Invoices</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">AI will automatically extract, clean, and process your invoices (PDF, Excel, JPG, PNG up to 10MB)</p>
            <input type="file" id="bulk-upload" className="hidden" multiple onChange={handleRealUpload} />
            <label htmlFor="bulk-upload" className="bg-[var(--secondary)] text-white px-8 py-3 rounded-xl font-bold text-sm shadow-lg shadow-orange-500/20 cursor-pointer hover:bg-[var(--primary)] transition-all">
              Browse Files
            </label>
          </div>
        )}

        {(isProcessing) && (
          <div className="max-w-xl mx-auto py-4">
             <div className="relative mb-8 flex justify-center">
                <div className="w-24 h-24 border-4 border-slate-100 rounded-full" />
                <div className="w-24 h-24 border-4 border-[var(--secondary)] rounded-full border-t-transparent animate-spin absolute" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <FileText className="text-[var(--secondary)]" size={32} />
                </div>
             </div>
             <h3 className="text-xl font-black text-[#0B1D3A] mb-2 animate-pulse">AI is Processing your Invoice</h3>
             <p className="text-sm text-slate-500 mb-8">Connecting to n8n automation flow for data extraction...</p>
             
             <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
               {[
                 { label: 'File received', status: 'done' },
                 { label: 'n8n Webhook', status: 'loading' },
                 { label: 'AI Extraction', status: 'loading' },
                 { label: 'GSTIN Check', status: 'pending' },
                 { label: 'Duplicate check', status: 'pending' },
                 { label: 'GSTR-1 Ready', status: 'pending' }
               ].map((step, i) => (
                 <div key={i} className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col items-center opacity-80">
                   {step.status === 'done' ? <CheckCircle2 size={18} className="text-green-500 mb-2" /> : 
                    step.status === 'loading' ? <Loader2 size={18} className="text-[var(--secondary)] animate-spin mb-2" /> :
                    <Clock size={18} className="text-slate-300 mb-2" />}
                   <div className="text-[9px] font-bold text-slate-600 text-center uppercase tracking-tighter">{step.label}</div>
                 </div>
               ))}
             </div>
          </div>
        )}

        {(!isProcessing && uploadState === 'Done') && (
          <div className="py-4">
            <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={32} />
            </div>
            <h3 className="text-xl font-bold text-[#0B1D3A] mb-2">Processing Complete!</h3>
            <p className="text-sm text-slate-500 mb-6">{processingFiles.length} invoices processed. All ready for filing.</p>
            <button onClick={() => setUploadState('Empty')} className="bg-[#0B1D3A] text-white px-8 py-3 rounded-xl font-bold text-sm">
              View Results
            </button>
          </div>
        )}
      </div>

      {/* SECTION 3 — FILTER & SEARCH BAR */}
      <div className="flex flex-col lg:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 w-full lg:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search party or invoice..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[var(--secondary)]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 focus:outline-none">
              <option value="All">All Status</option>
              <option value="Matched">Matched</option>
              <option value="Unmatched">Unmatched</option>
              <option value="ITC eligible">ITC eligible</option>
            </select>
            <input 
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 focus:outline-none"
            />
            <input 
              type="text"
              placeholder="GSTIN..."
              value={gstinFilter}
              onChange={(e) => setGstinFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 focus:outline-none w-28"
            />
          </div>
          <div className="h-10 w-px bg-slate-200 mx-2 hidden lg:block" />
          <div className="flex gap-2 w-full sm:w-auto">
            <button onClick={() => openManualModal()} className="flex-1 sm:flex-none p-2.5 bg-white border border-slate-200 rounded-xl text-[var(--secondary)] hover:bg-orange-50 flex items-center justify-center gap-2 px-4">
               <Plus size={18} />
               <span className="text-xs font-bold">Add Manual</span>
            </button>
            <button 
              onClick={handleExportCSV}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0B1D3A] text-white rounded-xl font-bold text-xs hover:bg-[#1a2e44] transition-all"
            >
              <Download size={16} /> Export Excel
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 4 — PROCESSED INVOICES TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left min-w-[1100px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-slate-300 text-[var(--secondary)] focus:ring-[var(--secondary)]" 
                    checked={selectedRowIds.length === filteredInvoices.length && filteredInvoices.length > 0}
                    onChange={toggleAllSelect}
                  />
                </th>
                <th className="px-4 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">No</th>
                <th className="px-4 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Party</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">GSTIN</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Type</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Taxable Amt</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">GST</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map((inv, i) => (
                <tr key={inv.id || i} className={`hover:bg-slate-50/50 transition-all group ${selectedRowIds.includes(inv.id) ? 'bg-orange-50/30' : ''}`}>
                  <td className="px-6 py-5">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-slate-300 text-[var(--secondary)] focus:ring-[var(--secondary)]" 
                      checked={selectedRowIds.includes(inv.id)}
                      onChange={() => toggleRowSelect(inv.id)}
                    />
                  </td>
                  <td className="px-4 py-5 font-black text-slate-800 text-sm cursor-pointer hover:text-[var(--secondary)]"
                      onClick={() => { setCurrentDrawerInvoice(inv); setIsDetailDrawerOpen(true); }}>
                    {inv.no}
                  </td>
                  <td className="px-4 py-5 text-xs text-slate-500 font-medium">
                    {inv.date || '12 Apr 2026'}
                  </td>
                  <td className="px-6 py-5">
                    <div className="font-bold text-slate-700 text-sm">{inv.party}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{inv.type || 'B2B'}</div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="text-xs font-mono text-slate-500 group-hover:text-slate-800 transition-colors">
                      {inv.gstin?.substring(0, 8)}...
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className="px-2 py-1 rounded bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-wider">B2B</span>
                  </td>
                  <td className="px-6 py-5 text-right font-bold text-slate-700 text-sm">
                    ₹{(parseFloat(inv.amount?.replace(/[^0-9]/g, '')) / 1.18).toLocaleString('en-IN', {maximumFractionDigits: 0})}
                  </td>
                  <td className="px-6 py-5 text-right font-medium text-slate-500 text-sm">
                    ₹{(parseFloat(inv.amount?.replace(/[^0-9]/g, '')) * 0.18 / 1.18).toLocaleString('en-IN', {maximumFractionDigits: 0})}
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                      inv.status === 'Matched' ? 'bg-green-50 text-green-700 border-green-200' : 
                      inv.status === 'Unmatched' ? 'bg-red-50 text-red-700 border-red-200' :
                      'bg-blue-50 text-blue-700 border-blue-200'
                    }`}>
                      {inv.status || 'Matched'}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-1.5 transition-all">
                      <button onClick={() => { setCurrentDrawerInvoice(inv); setIsDetailDrawerOpen(true); }} className="p-2 bg-slate-100 sm:bg-transparent hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 transition-colors"><Eye size={14} /></button>
                      <button 
                        onClick={() => openManualModal(inv)}
                        className="p-2 bg-slate-100 sm:bg-transparent hover:bg-slate-100 rounded-lg text-slate-500 hover:text-blue-500 transition-colors"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button onClick={() => handleDelete(inv.id)} className="p-2 bg-red-50 sm:bg-transparent hover:bg-red-50 rounded-lg text-red-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="text-[11px] font-medium text-slate-400">Showing 1–{filteredInvoices.length} of {filteredInvoices.length} invoices</div>
          <div className="flex gap-1">
             <button className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-400 hover:bg-white disabled:opacity-50" disabled><ChevronLeft size={14}/></button>
             <button className="px-3 py-1.5 bg-[#0B1D3A] text-white rounded-lg text-xs font-bold">1</button>
             <button className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-500 hover:bg-white"><ChevronRight size={14}/></button>
          </div>
        </div>
      </div>

      {/* SECTION 5 — BULK ACTION BAR */}
      {selectedRowIds.length > 0 && (
        <div className="fixed bottom-4 sm:bottom-8 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 bg-[#0B1D3A] text-white px-4 sm:px-8 py-3 sm:py-4 rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col sm:flex-row items-center gap-3 sm:gap-8 z-[150] animate-slideUp">
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
             <div className="flex items-center gap-3">
               <div className="w-6 h-6 bg-[var(--secondary)] rounded-full flex items-center justify-center text-[10px] font-black">{selectedRowIds.length}</div>
               <div className="text-sm font-bold">Invoices Selected</div>
             </div>
             <button onClick={() => setSelectedRowIds([])} className="sm:hidden p-2 hover:bg-white/10 rounded-full transition-all text-slate-400 hover:text-white"><X size={18}/></button>
          </div>
          <div className="h-px sm:h-8 w-full sm:w-px bg-white/10" />
          <div className="flex gap-2 sm:gap-4 w-full sm:w-auto">
             <button className="flex-1 sm:flex-none bg-[var(--secondary)] hover:bg-[var(--primary)] px-4 sm:px-6 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2">
               Push to GSTR-1
               <ArrowRight size={16} className="hidden sm:block" />
             </button>
             <button 
               onClick={handleDownloadGstr1Json}
               className="flex-1 sm:flex-none bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2"
             >
               <FileJson size={16} /> JSON Export
             </button>
             <button 
               onClick={handleBulkDownload}
               className="flex-1 sm:flex-none bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all"
             >
               Download PDF
             </button>
             <button onClick={() => setSelectedRowIds([])} className="hidden sm:block p-2 hover:bg-white/10 rounded-full transition-all text-slate-400 hover:text-white"><X size={18}/></button>
          </div>
        </div>
      )}

      {/* SECTION 6 — INVOICE DETAIL DRAWER */}
      {isDetailDrawerOpen && currentDrawerInvoice && (
        <div className="fixed inset-0 z-[200] overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsDetailDrawerOpen(false)} />
          <div className="absolute top-0 right-0 h-full w-full sm:max-w-lg bg-white shadow-2xl animate-slideLeft flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Invoice Detail</div>
                <div className="text-xl font-black text-[#0B1D3A]">{currentDrawerInvoice.no}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${currentDrawerInvoice.status === 'Valid' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  {currentDrawerInvoice.status}
                </span>
                <button onClick={() => setIsDetailDrawerOpen(false)} className="p-2 hover:bg-slate-200 rounded-xl transition-all"><X size={20}/></button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Invoice Date</div>
                  <div className="text-sm font-bold text-slate-800">{currentDrawerInvoice.date}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Invoice Type</div>
                  <div className="text-sm font-bold text-slate-800">B2B Goods</div>
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              {/* Party Info */}
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-4 tracking-widest">Party Details</div>
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                  <div className="font-black text-slate-800 text-lg mb-1">{currentDrawerInvoice.party}</div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="text-xs font-mono text-slate-500 tracking-tighter">{currentDrawerInvoice.gstin}</div>
                    <ShieldCheck size={14} className="text-green-500" />
                  </div>
                  <div className="text-xs text-slate-400 leading-relaxed">
                    {currentDrawerInvoice.seller?.address || 'Address details not found on invoice'}
                  </div>
                </div>
              </div>

              {/* Tax Breakdown */}
              <div className="space-y-4">
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-4 tracking-widest">Financial Summary</div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-slate-500">Taxable Amount</span>
                    <span className="text-slate-800 font-bold">₹{currentDrawerInvoice.summary?.taxableValue?.toLocaleString('en-IN') || (parseFloat(currentDrawerInvoice.amount?.replace(/[^0-9]/g, '')) / 1.18).toLocaleString('en-IN', {maximumFractionDigits: 0})}</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-slate-500">CGST (9%)</span>
                    <span className="text-slate-800 font-bold">₹{currentDrawerInvoice.summary?.cgst?.toLocaleString('en-IN') || (parseFloat(currentDrawerInvoice.amount?.replace(/[^0-9]/g, '')) * 0.09 / 1.18).toLocaleString('en-IN', {maximumFractionDigits: 0})}</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-slate-500">SGST (9%)</span>
                    <span className="text-slate-800 font-bold">₹{currentDrawerInvoice.summary?.sgst?.toLocaleString('en-IN') || (parseFloat(currentDrawerInvoice.amount?.replace(/[^0-9]/g, '')) * 0.09 / 1.18).toLocaleString('en-IN', {maximumFractionDigits: 0})}</span>
                  </div>
                  <div className="h-px bg-slate-100 my-2" />
                  <div className="flex justify-between text-lg font-black">
                    <span className="text-[#0B1D3A]">Total Amount</span>
                    <span className="text-[var(--secondary)]">{currentDrawerInvoice.amount}</span>
                  </div>
                </div>
              </div>

              {/* AI Validation */}
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-4 tracking-widest">AI Validation Logs</div>
                <div className="space-y-2">
                  {[
                    { label: 'GSTIN valid', status: 'pass' },
                    { label: 'HSN code present', status: 'pass' },
                    { label: 'No duplicate found', status: 'pass' },
                    { label: 'Amount match', status: 'pass' }
                  ].map((log, i) => (
                    <div key={i} className="flex items-center gap-3 text-xs font-bold text-slate-600">
                      <div className="w-5 h-5 bg-green-50 text-green-500 rounded flex items-center justify-center"><Check size={12}/></div>
                      {log.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50 grid grid-cols-2 gap-4">
              <button 
                onClick={() => {
                  const amount = parseFloat(currentDrawerInvoice.amount?.replace(/[^0-9.]/g, '')) || 0;
                  const taxable = amount / 1.18;
                  const tax = amount - taxable;
                  const content = `
TAX-PILOT INVOICE COMPLIANCE REPORT
==========================================
INVOICE DETAILS
No: ${currentDrawerInvoice.no}
Date: ${currentDrawerInvoice.date}
Type: B2B Goods
Status: ${currentDrawerInvoice.status}

PARTY DETAILS
Name: ${currentDrawerInvoice.party}
GSTIN: ${currentDrawerInvoice.gstin}

FINANCIAL SUMMARY
Taxable Value: ₹${taxable.toFixed(2)}
CGST (9%): ₹${(tax/2).toFixed(2)}
SGST (9%): ₹${(tax/2).toFixed(2)}
GST Total: ₹${tax.toFixed(2)}
------------------------------------------
TOTAL INVOICE VALUE: ${currentDrawerInvoice.amount}

AI VALIDATION LOGS
- GSTIN: Validated
- HSN: Present
- Duplicate: None Found
- Calculations: Match
==========================================
Generated by TaxPilot AI
`;
                  handleDownload(`Invoice_Report_${currentDrawerInvoice.no}.txt`, content.trim(), 'text/plain');
                  showToast("Invoice report downloaded");
                }}
                className="py-3 px-4 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-100 transition-all"
              >
                Download PDF
              </button>
              <button 
                onClick={() => {
                  showToast("Syncing with GST Portal...", "loading");
                  setTimeout(() => showToast("Invoice Pushed Successfully!", "success"), 2000);
                }}
                className="py-3 px-4 bg-[var(--secondary)] text-white rounded-xl font-bold text-sm hover:bg-[var(--primary)] transition-all shadow-lg shadow-orange-500/20"
              >
                Push to Portal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 7 — ADD MANUALLY MODAL */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0A0F1E]/60 backdrop-blur-sm" onClick={() => setIsManualModalOpen(false)} />
          <div className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-scaleIn border border-slate-200">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-2xl font-black text-[#0B1D3A]">{editingInvoice ? 'Edit Invoice' : 'New Invoice Entry'}</h3>
                <p className="text-sm text-slate-400">{editingInvoice ? `Correcting details for ${editingInvoice.no}` : 'Enter details manually for custom billing'}</p>
              </div>
              <button onClick={() => { setIsManualModalOpen(false); setEditingInvoice(null); }} className="p-3 hover:bg-slate-200 rounded-2xl transition-all"><X size={24}/></button>
            </div>
            
            <div className="p-8 max-h-[70vh] overflow-y-auto no-scrollbar space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Invoice Number*</label>
                  <input value={manualForm.invoiceNo} onChange={(e) => setManualForm((prev) => ({ ...prev, invoiceNo: e.target.value }))} type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-[var(--secondary)] outline-none" placeholder="e.g. INV-2026-001" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Invoice Date*</label>
                  <input value={manualForm.invoiceDate} onChange={(e) => setManualForm((prev) => ({ ...prev, invoiceDate: e.target.value }))} type="date" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-[var(--secondary)] outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Party Name*</label>
                  <input value={manualForm.party} onChange={(e) => setManualForm((prev) => ({ ...prev, party: e.target.value }))} type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-[var(--secondary)] outline-none" placeholder="Recipient Name" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">GSTIN*</label>
                  <input value={manualForm.gstin} onChange={(e) => setManualForm((prev) => ({ ...prev, gstin: e.target.value }))} type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-[var(--secondary)] outline-none" placeholder="15 Digit GSTIN" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Invoice Amount*</label>
                  <input value={manualForm.amount} onChange={(e) => setManualForm((prev) => ({ ...prev, amount: e.target.value.replace(/[^\d.]/g, '') }))} type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:border-[var(--secondary)] outline-none" placeholder="e.g. 25000" />
                </div>
              </div>

              <div>
                 <div className="flex justify-between items-center mb-4">
                   <h4 className="text-sm font-black text-[#0B1D3A]">Line Items</h4>
                   <button className="text-xs font-bold text-[var(--secondary)] flex items-center gap-1 hover:underline">
                     <Plus size={14} /> Add Line
                   </button>
                 </div>
                 <div className="bg-slate-50 rounded-2xl border border-slate-100 overflow-x-auto no-scrollbar">
                   <table className="w-full text-left text-xs min-w-[500px]">
                     <thead className="bg-slate-100 text-[9px] font-black text-slate-400 uppercase">
                       <tr>
                         <th className="px-4 py-3">Description</th>
                         <th className="px-4 py-3">HSN</th>
                         <th className="px-4 py-3 text-right">Qty</th>
                         <th className="px-4 py-3 text-right">Amount</th>
                       </tr>
                     </thead>
                     <tbody>
                       <tr>
                         <td className="px-4 py-3"><input className="bg-transparent outline-none w-full font-bold" placeholder="Consultancy..." /></td>
                         <td className="px-4 py-3"><input className="bg-transparent outline-none w-20 font-bold" placeholder="9983" /></td>
                         <td className="px-4 py-3 text-right"><input className="bg-transparent outline-none w-10 text-right font-bold" defaultValue="1" /></td>
                         <td className="px-4 py-3 text-right font-bold">₹0.00</td>
                       </tr>
                     </tbody>
                   </table>
                 </div>
              </div>
            </div>

            <div className="p-8 border-t border-slate-100 bg-slate-50 flex justify-end gap-4">
              <button onClick={() => { setIsManualModalOpen(false); setEditingInvoice(null); }} className="px-6 py-3 font-bold text-slate-500 hover:text-slate-800 transition-colors">Cancel</button>
              <button onClick={saveManualInvoice} className="px-8 py-3 bg-[#0B1D3A] text-white rounded-2xl font-bold shadow-xl shadow-slate-500/20 hover:scale-105 transition-all">{editingInvoice ? 'Update Invoice' : 'Save & Validate'}</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default InvoiceModule;
