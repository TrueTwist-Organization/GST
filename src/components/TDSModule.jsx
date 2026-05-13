import React, { useState, useMemo } from 'react';
import { 
  AlertTriangle, Upload, Download, Search, 
  MessageCircle, Mail, ChevronDown, ChevronRight, 
  AlertCircle, CheckCircle2, FileText, ArrowLeft,
  Filter, Phone, CreditCard, RefreshCw, FileCheck, ShieldAlert, X, ArrowRight, Plus, User
} from 'lucide-react';
import { generateTDSReturn } from '../utils/tdsGenerator';

const TDSModule = ({ showToast, onBack }) => {
  const [activeModal, setActiveModal] = useState(null);
  const [reconData, setReconData] = useState({ books: 37200, as26: 32200 });
  const [selectedDeductee, setSelectedDeductee] = useState(null);
  const [inputPan, setInputPan] = useState('');
  const [newDeduction, setNewDeduction] = useState({ name: '', pan: '', section: '194J', amount: '' });

  const [deductees, setDeductees] = useState([
    { id: 1, name: 'Rohan Mehta', pan: 'ABCDE1234F', section: '194J', tds: 15000, problem: 'Late deposit', probColor: 'text-amber-600 bg-amber-50 border-amber-200', status: 'Pending' },
    { id: 2, name: 'Aakash Textiles', pan: 'PAN MISSING', section: '194C', tds: 10000, problem: 'PAN missing', probColor: 'text-red-600 bg-red-50 border-red-200', status: 'Pending' },
    { id: 3, name: 'Neha Sharma', pan: 'XYZDE5678G', section: '192', tds: 7200, problem: 'None', probColor: 'text-green-600 bg-green-50 border-green-200', status: 'Deposited' },
    { id: 4, name: 'Vikas Brokerage', pan: 'VIKS98765B', section: '194H', tds: 2000, problem: 'Not deposited', probColor: 'text-orange-600 bg-orange-50 border-orange-200', status: 'Pending' },
  ]);

  const stats = useMemo(() => {
    const totalTDS = deductees.reduce((acc, curr) => acc + curr.tds, 0);
    const unpaidTDS = deductees.filter(d => d.status === 'Pending').reduce((acc, curr) => acc + curr.tds, 0);
    const panMissingCount = deductees.filter(d => d.pan === 'PAN MISSING').length;
    const diff = reconData.books - reconData.as26;
    return { totalTDS, unpaidTDS, panMissingCount, diff };
  }, [deductees, reconData]);

  const handleAddDeduction = () => {
    if (!newDeduction.name || !newDeduction.amount) {
      showToast("Please fill all details", "error");
      return;
    }
    const tds = Math.round(Number(newDeduction.amount) * 0.1); 
    const newItem = {
      id: Date.now(),
      name: newDeduction.name,
      pan: newDeduction.pan || 'PAN MISSING',
      section: newDeduction.section,
      tds: tds,
      status: 'Pending',
      problem: newDeduction.pan ? 'Not deposited' : 'PAN missing',
      probColor: newDeduction.pan ? 'text-orange-600 bg-orange-50 border-orange-200' : 'text-red-600 bg-red-50 border-red-200'
    };
    setDeductees(prev => [newItem, ...prev]);
    setActiveModal(null);
    setNewDeduction({ name: '', pan: '', section: '194J', amount: '' });
    showToast("New deduction recorded!", "success");
  };

  const handleUpdatePan = () => {
    if (inputPan.length !== 10) {
      showToast("Invalid PAN format (Must be 10 chars)", "error");
      return;
    }
    setDeductees(prev => prev.map(d => d.id === selectedDeductee.id ? { ...d, pan: inputPan.toUpperCase(), problem: 'Not deposited', probColor: 'text-orange-600 bg-orange-50 border-orange-200' } : d));
    setActiveModal(null);
    setInputPan('');
    setSelectedDeductee(null);
    showToast("PAN updated successfully!", "success");
  };

  const executePayment = () => {
    showToast("Simulating e-Pay Gateway...", "info");
    setTimeout(() => {
      setDeductees(prev => prev.map(d => d.status === 'Pending' ? { ...d, status: 'Deposited', problem: 'None', probColor: 'text-green-600 bg-green-50 border-green-200' } : d));
      setActiveModal(null);
      showToast("Challan paid successfully! BSR Code generated.", "success");
    }, 2000);
  };

  const handleReconcile = () => {
    showToast('Auto-fetching latest 26AS from TRACES...', 'info');
    setTimeout(() => {
      setReconData(prev => ({ ...prev, as26: prev.books }));
      showToast('Reconciliation complete. All entries matched with 26AS!', 'success');
    }, 2000);
  };

  const handleFile26Q = () => {
    if (stats.unpaidTDS > 0) {
      showToast("Cannot file 26Q while challans are pending deposit.", "error");
      setActiveModal('pay_challan');
      return;
    }
    showToast('Validating TDS data and generating 26Q...', 'info');
    setTimeout(() => {
      generateTDSReturn(deductees, 'Q4', '26Q', 'Jinal Tech Solutions', 'MUMB12345C');
      showToast('26Q FVU file downloaded successfully!', 'success');
    }, 1500);
  };

  const actionItems = [
    { label: `₹${stats.unpaidTDS.toLocaleString()} challan due soon`, icon: CreditCard, color: 'text-red-700', bg: 'bg-red-100', btn: 'Pay Challan', action: () => setActiveModal('pay_challan'), active: stats.unpaidTDS > 0 },
    { label: `${stats.panMissingCount} deductee PAN missing`, icon: ShieldAlert, color: 'text-orange-700', bg: 'bg-orange-100', btn: 'Fix PAN', action: () => {
      const target = deductees.find(d => d.pan === 'PAN MISSING');
      if (target) { setSelectedDeductee(target); setActiveModal('fix_pan'); }
    }, active: stats.panMissingCount > 0 },
    { label: `₹${stats.diff.toLocaleString()} mismatch with 26AS`, icon: RefreshCw, color: 'text-amber-700', bg: 'bg-amber-100', btn: 'Reconcile', action: handleReconcile, active: stats.diff > 0 },
    { label: 'Q4 26Q Return Pending', icon: FileText, color: 'text-blue-700', bg: 'bg-blue-100', btn: 'File 26Q', action: handleFile26Q, active: true }
  ];

  const processSteps = [
    { title: 'Deduction', status: deductees.length > 0 ? 'done' : 'pending', icon: CheckCircle2, bg: deductees.length > 0 ? 'bg-green-100 text-green-600 border-green-200' : 'bg-slate-100 text-slate-400 border-slate-200' },
    { title: 'Challan 281', status: stats.unpaidTDS === 0 ? 'done' : 'pending', icon: CreditCard, bg: stats.unpaidTDS === 0 ? 'bg-green-100 text-green-600 border-green-200' : 'bg-orange-100 text-orange-600 border-orange-400 ring-4 ring-orange-50' },
    { title: '26Q Return', status: 'upcoming', icon: FileText, bg: 'bg-slate-100 text-slate-400 border-slate-200' },
    { title: 'Form 16A', status: 'upcoming', icon: Download, bg: 'bg-slate-100 text-slate-400 border-slate-200' },
  ];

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
            <h1 className="text-[20px] font-black text-[#1a1f2e]">TDS Compliance & Payment Assistant</h1>
            <p className="text-xs font-bold text-slate-500 mt-0.5">Manage deductions, deposits, and filings automatically.</p>
          </div>
        </div>
        <button onClick={() => setActiveModal('add_deduction')} className="flex items-center gap-2 bg-[#1a1f2e] text-white px-4 py-2 rounded-xl text-xs font-black hover:bg-[#0f1423] transition-all shadow-md shadow-slate-200">
          <Plus size={16} /> Add New Deduction
        </button>
      </div>

      {/* 1. ACTION REQUIRED (Top Action Bar) */}
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 md:p-8 mb-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="flex items-center gap-3 mb-6 relative z-10">
          <AlertTriangle className="text-red-600" size={28} />
          <h2 className="text-2xl font-black text-red-700">Action Required Today</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
          {actionItems.map((item, i) => (
            <div key={i} className={`bg-white p-4 rounded-xl border shadow-sm flex flex-col justify-between gap-4 transition-all ${item.active ? 'border-red-100 opacity-100' : 'border-slate-100 opacity-60'}`}>
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl ${item.bg} ${item.color} shrink-0`}>
                  <item.icon size={20} />
                </div>
                <div className="text-[13px] font-black text-slate-800 leading-snug">{item.label}</div>
              </div>
              <button 
                onClick={item.action} 
                disabled={!item.active && i !== 3}
                className={`w-full py-2.5 text-xs font-black rounded-xl transition-all border ${item.active ? 'hover:-translate-y-0.5 active:translate-y-0 cursor-pointer' : 'cursor-not-allowed'} ${i === 0 && item.active ? 'bg-red-600 text-white hover:bg-red-700 border-transparent shadow-md shadow-red-500/20' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm'}`}
              >
                {item.active || i === 3 ? item.btn : 'Completed'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* 4. TDS Process Flow Visualization */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
          <h3 className="text-[16px] font-black text-[#1a1f2e] mb-8">TDS Process Flow (Q4)</h3>
          
          <div className="relative flex justify-between items-center mt-12 px-2 md:px-8">
            <div className="absolute left-[10%] right-[10%] top-[40%] -translate-y-1/2 h-2 bg-slate-100 rounded-full z-0 overflow-hidden">
               <div className="h-full bg-green-500 transition-all duration-700" style={{ width: processSteps[1].status === 'done' ? '45%' : '10%' }} />
            </div>

            {processSteps.map((step, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center gap-4">
                <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center bg-white shadow-sm transition-all ${step.bg}`}>
                  <step.icon size={24} />
                </div>
                <div className="text-center">
                  <div className={`text-sm font-black ${step.status === 'upcoming' ? 'text-slate-400' : 'text-[#1a1f2e]'}`}>{step.title}</div>
                  <div className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${step.status === 'done' ? 'text-green-600' : step.status === 'pending' ? 'text-orange-600' : 'text-slate-400'}`}>
                    {step.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-[16px] font-black text-[#1a1f2e]">Quarterly Return</h3>
              <span className={`px-2.5 py-1 text-[10px] font-black rounded-lg uppercase tracking-wider ${stats.unpaidTDS > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {stats.unpaidTDS > 0 ? 'Due Soon' : 'Ready to File'}
              </span>
            </div>
            <div className="text-3xl font-black text-[#1a1f2e] mb-1">Q4 26Q</div>
            <div className="text-sm font-bold text-slate-500">Jan-Mar 2026</div>
            
            <div className="mt-6 p-4 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="flex justify-between text-xs font-bold mb-2.5">
                <span className="text-slate-600">Total Deductees</span>
                <span className="text-[#1a1f2e] font-black">{deductees.length}</span>
              </div>
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600">Unpaid Challans</span>
                <span className={`${stats.unpaidTDS > 0 ? 'text-red-600' : 'text-green-600'} font-black`}>
                  {deductees.filter(d => d.status === 'Pending').length}
                </span>
              </div>
            </div>
          </div>
          <button onClick={handleFile26Q} className="w-full mt-6 py-3 bg-[#1a1f2e] text-white text-xs font-black rounded-xl hover:bg-[#0f1423] transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 shadow-md">
            <FileCheck size={16}/> Generate & File 26Q
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col">
          <h3 className="text-[16px] font-black text-[#1a1f2e] mb-6">26AS Reconciliation</h3>
          <div className="space-y-4 flex-1">
            <div className="p-5 border border-slate-100 rounded-xl bg-slate-50 hover:-translate-y-1 transition-transform">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">TDS as per Books</div>
              <div className="text-2xl font-black text-[#1a1f2e]">₹{reconData.books.toLocaleString()}</div>
            </div>
            <div className="p-5 border border-slate-100 rounded-xl bg-slate-50 hover:-translate-y-1 transition-transform">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Reflected in 26AS</div>
              <div className="text-2xl font-black text-[#1a1f2e]">₹{reconData.as26.toLocaleString()}</div>
            </div>
            <div className={`p-5 border rounded-xl relative overflow-hidden hover:-translate-y-1 transition-transform ${stats.diff > 0 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
              <div className={`absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l pointer-events-none ${stats.diff > 0 ? 'from-red-100' : 'from-green-100'} to-transparent`}/>
              <div className={`text-[10px] font-black uppercase tracking-widest mb-1.5 relative z-10 ${stats.diff > 0 ? 'text-red-600' : 'text-green-600'}`}>Difference</div>
              <div className={`text-3xl font-black relative z-10 ${stats.diff > 0 ? 'text-red-700' : 'text-green-700'}`}>₹{stats.diff.toLocaleString()}</div>
              <div className={`text-xs font-bold mt-2 relative z-10 flex items-center gap-1 ${stats.diff > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {stats.diff > 0 ? <><AlertCircle size={14}/> Mismatches Found</> : <><CheckCircle2 size={14}/> All Matched</>}
              </div>
            </div>
          </div>
          <button onClick={handleReconcile} className="w-full mt-6 py-3 bg-white border border-slate-200 text-slate-700 text-xs font-black rounded-xl hover:bg-slate-50 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 shadow-sm">
            <RefreshCw size={16}/> {stats.diff > 0 ? 'Reconcile Now' : 'Re-fetch 26AS'}
          </button>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="text-[16px] font-black text-[#1a1f2e]">Deductee Action List</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input type="text" placeholder="Search deductee..." className="pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 w-48 transition-all" />
            </div>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-white">
                  <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Deductee & PAN</th>
                  <th className="py-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Section</th>
                  <th className="py-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">TDS Amt</th>
                  <th className="py-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Problem</th>
                  <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {deductees.map((d, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-black text-[#1a1f2e] text-sm">{d.name}</div>
                      <div className={`text-[10px] font-bold font-mono mt-0.5 ${d.pan === 'PAN MISSING' ? 'text-red-500' : 'text-slate-400'}`}>{d.pan}</div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-[10px] font-black uppercase tracking-wider">{d.section}</span>
                    </td>
                    <td className="py-4 px-4 font-black text-[#1a1f2e] text-sm">₹{d.tds.toLocaleString()}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider border ${d.probColor}`}>
                        {d.problem}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button onClick={() => {
                        if (d.problem === 'PAN missing') { setSelectedDeductee(d); setActiveModal('fix_pan'); }
                        else if (d.problem === 'Not deposited' || d.problem === 'Late deposit') handlePayChallan();
                        else showToast(`Viewing details for ${d.name}`, 'info');
                      }} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-[11px] font-black rounded-xl shadow-sm hover:bg-slate-50 transition-all hover:-translate-y-0.5 active:translate-y-0">
                        {d.problem === 'PAN missing' ? 'Fix PAN' : d.problem === 'Not deposited' ? 'Pay Now' : d.problem === 'Late deposit' ? 'Pay Now' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Pay Challan Modal */}
      {activeModal === 'pay_challan' && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0a0f1e]/60 backdrop-blur-sm" onClick={() => setActiveModal(null)} />
          <div className="relative bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-[#1a1f2e]">Pay ITNS 281 Challan</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            <div className="text-center mb-6">
              <div className="text-[12px] text-[#8a8f9e] uppercase font-bold tracking-wider mb-1">Total TDS Payable</div>
              <div className="text-4xl font-bold text-[#1a1f2e] mb-2">₹{stats.unpaidTDS.toLocaleString()}</div>
              <div className="text-[12px] text-[#2d6a1a] bg-[#e8f5e2] inline-block px-3 py-1 rounded-full font-medium">Includes {deductees.filter(d => d.status === 'Pending').length} pending deductions</div>
            </div>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-[13px] border-b border-[#f0f1f5] pb-2">
                <span className="text-[#8a8f9e]">Assessment Year</span>
                <span className="font-medium text-[#1a1f2e]">2026-27</span>
              </div>
              <div className="flex justify-between text-[13px] border-b border-[#f0f1f5] pb-2">
                <span className="text-[#8a8f9e]">Type of Payment</span>
                <span className="font-medium text-[#1a1f2e]">(200) TDS/TCS Regular</span>
              </div>
            </div>
            <button onClick={executePayment} className="w-full py-3.5 bg-[#dc2626] text-white rounded-xl text-[13px] font-bold hover:bg-[#b91c1c] shadow-lg shadow-red-100 transition-all flex items-center justify-center gap-2">Proceed to e-Pay Tax <ArrowRight size={16}/></button>
          </div>
        </div>
      )}

      {/* Add Deduction Modal */}
      {activeModal === 'add_deduction' && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0a0f1e]/60 backdrop-blur-sm" onClick={() => setActiveModal(null)} />
          <div className="relative bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-[#1a1f2e]">Add New Deduction</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X size={24}/></button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Deductee Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input type="text" value={newDeduction.name} onChange={e => setNewDeduction({...newDeduction, name: e.target.value})} placeholder="e.g. Mukesh Ambani" className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:border-orange-500 transition-all" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Section</label>
                  <select value={newDeduction.section} onChange={e => setNewDeduction({...newDeduction, section: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:border-orange-500 transition-all">
                    <option value="194J">194J (Prof)</option>
                    <option value="194C">194C (Cont)</option>
                    <option value="192">192 (Salary)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Amount (₹)</label>
                  <input type="number" value={newDeduction.amount} onChange={e => setNewDeduction({...newDeduction, amount: e.target.value})} placeholder="0.00" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:border-orange-500 transition-all" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">PAN (Optional)</label>
                <input type="text" value={newDeduction.pan} onChange={e => setNewDeduction({...newDeduction, pan: e.target.value.toUpperCase()})} placeholder="ABCDE1234F" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm font-mono uppercase focus:outline-none focus:border-orange-500 transition-all" />
              </div>
              <button onClick={handleAddDeduction} className="w-full py-4 bg-[#1a1f2e] text-white rounded-2xl font-black text-sm hover:bg-[#0f1423] transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-200 mt-2">
                <FileCheck size={18} /> Record Deduction
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fix PAN Modal */}
      {activeModal === 'fix_pan' && selectedDeductee && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0a0f1e]/60 backdrop-blur-sm" onClick={() => setActiveModal(null)} />
          <div className="relative bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-[#1a1f2e]">Update PAN</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X size={24}/></button>
            </div>
            <p className="text-xs font-bold text-slate-500 mb-6 italic">Updating PAN for <span className="text-[#1a1f2e]">{selectedDeductee.name}</span> will instantly recalculate compliance risk.</p>
            <div className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Enter 10-digit PAN</label>
                <input type="text" maxLength={10} value={inputPan} onChange={e => setInputPan(e.target.value.toUpperCase())} placeholder="ABCDE1234F" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 text-center text-lg font-mono font-black tracking-widest uppercase focus:outline-none focus:border-orange-500 transition-all" />
              </div>
              <button onClick={handleUpdatePan} className="w-full py-4 bg-orange-500 text-white rounded-2xl font-black text-sm hover:bg-orange-600 transition-all shadow-xl shadow-orange-100 mt-2">Update & Mitigate Risk</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default TDSModule;
