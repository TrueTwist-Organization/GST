import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, FileText, Calendar, ShieldCheck, 
  PieChart, Database, Key, Bell, Users, Settings, 
  X, Menu, Search, Download, Filter, AlertTriangle, Trash2, ArrowLeft, Plus, Clock
} from 'lucide-react';
import ITCTracker from '../ITCTracker';
import NoticesTracker from '../NoticesTracker';
import FilingCalendar from '../FilingCalendar';
import SettingsManager from '../SettingsManager';
import { StackedInvoiceUpload } from './SharedComponents';
import GSTModule from './GSTModule';
import TDSModule from './TDSModule';
import NoticeModule from './NoticeModule';
import ClientManager from '../ClientManager';
import ComplianceAlerts from './ComplianceAlerts';
import InvoiceModule from './InvoiceModule';

const Dashboard = ({ 
  activeSidebarItem, setActiveSidebarItem, 
  isSidebarOpen, setIsSidebarOpen, 
  userProfile, setUserProfile,
  processedInvoices, setProcessedInvoices, 
  notices, setNotices, 
  clients, setClients,
  isProcessing, handleFileUpload, 
  handleDownload, handleDeleteInvoice, 
  setIsFiling, isFiling, 
  showToast, setShowModal, 
  setSelectedInvoice, setActivePage,
  activeClientContext, setActiveClientContext,
  onLogout
}) => {

  const filteredInvoices = processedInvoices.filter(inv => {
    const invGstin = inv.clientGstin || 'GLOBAL';
    return !activeClientContext || invGstin === activeClientContext.gstin || invGstin === 'GLOBAL';
  });

  const totalAmount = filteredInvoices.reduce((sum, inv) => {
    const amt = parseFloat(inv.amount.toString().replace(/[^0-9.]/g, '')) || 0;
    return sum + amt;
  }, 0);
  
  const formattedTotal = new Intl.NumberFormat('en-IN', { 
    style: 'currency', 
    currency: 'INR', 
    maximumFractionDigits: 0 
  }).format(totalAmount);

  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('taxpilot_darkMode') === 'true');
  const [isModuleLoading, setIsModuleLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('taxpilot_darkMode', darkMode);
  }, [darkMode]);

  const handleSidebarClick = (name) => {
    if (name === activeSidebarItem) return;
    setIsModuleLoading(true);
    setActiveSidebarItem(name);
    setIsSidebarOpen(false);
    setTimeout(() => setIsModuleLoading(false), 600);
  };

  // Compliance Engine Integration
  const clientData = {
    gstin: activeClientContext?.gstin || 'GLOBAL',
    name: activeClientContext?.name || 'All Clients',
    turnover: activeClientContext?.revenue ? parseInt(activeClientContext.revenue.replace(/[^0-9]/g, '')) * 100000 : 85000000,
    lastGstr1Date: '2026-04-10',
    lastGstr3bDate: '2026-03-20', // Intentional mismatch to trigger reminder
    gstr2bItc: totalAmount,
    claimed3bItc: totalAmount > 0 ? totalAmount + 5000 : 0, // Trigger mismatch alert
    tdsDeducted: 45200,
    tdsChallanPaid: false,
    notices: notices.filter(n => !activeClientContext || n.client === activeClientContext.name || n.clientGstin === activeClientContext.gstin),
    missedReturnsCount: 0
  };

  const [manualForm, setManualForm] = useState({
    party: '',
    gstin: '',
    amount: '',
    date: '',
    placeOfSupply: '',
    invoiceNo: ''
  });

  const handleManualSubmit = (e) => {
    e.preventDefault();
    
    // Convert amount to ₹ format if not already
    let amt = manualForm.amount;
    if (!amt.startsWith('₹')) amt = `₹${amt}`;

    const newInvoice = {
      id: Date.now(),
      no: manualForm.invoiceNo || `MAN-${Math.floor(Math.random() * 1000)}`,
      party: manualForm.party,
      gstin: manualForm.gstin.toUpperCase() || 'N/A',
      amount: amt,
      date: manualForm.date || new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
      placeOfSupply: manualForm.placeOfSupply || 'Not Provided',
      status: 'Manual',
      color: 'bg-blue-50 text-blue-500 border border-blue-200',
      seller: { name: manualForm.party, gstin: manualForm.gstin.toUpperCase() || 'N/A', address: 'Added Manually' },
      clientGstin: activeClientContext?.gstin || 'GLOBAL'
    };
    
    setProcessedInvoices([newInvoice, ...processedInvoices]);
    showToast("Manual Invoice Added Successfully!", "success");
    setIsManualModalOpen(false);
    setManualForm({ party: '', gstin: '', amount: '', date: '', placeOfSupply: '', invoiceNo: '' });
  };

  return (
    <div className={`flex h-screen font-['Plus_Jakarta_Sans'] overflow-hidden relative transition-colors duration-500 ${darkMode ? 'bg-[#0A0F1E] text-white' : 'bg-[#F8F9FC] text-slate-900'}`}>
      <style dangerouslySetInnerHTML={{ __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}} />
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0F172A] text-white flex flex-col transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0`}>
        <div className="p-6 flex items-center justify-between lg:justify-start gap-2">
          <div className="flex items-center gap-2">
            <div className="bg-[#F97316] w-8 h-8 rounded flex items-center justify-center font-['Playfair_Display'] text-white font-bold">T</div>
            <span className="font-['Playfair_Display'] text-xl font-bold">TaxPilot</span>
          </div>
          <button className="lg:hidden p-1 text-slate-400" onClick={() => setIsSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto no-scrollbar">
          {[
            { icon: LayoutDashboard, name: 'Overview' },
            { icon: FileText, name: 'Invoices' },
            { icon: Calendar, name: 'Filing Calendar' },
            { icon: ShieldCheck, name: 'GST Module' },
            { icon: PieChart, name: 'ITC Tracker' },
            { icon: Database, name: 'TDS Module' },
            { icon: Bell, name: 'Notices' },
            { icon: Users, name: 'Clients' },
            { icon: Settings, name: 'Settings' }
          ].map((item) => (
            <button
              key={item.name}
              onClick={() => handleSidebarClick(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeSidebarItem === item.name 
                  ? 'bg-[#F97316] text-white shadow-lg shadow-orange-500/20' 
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.name}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/5 space-y-2">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all font-bold text-xs mb-2"
          >
            <Key size={18} className="rotate-90" />
            <span>Logout Account</span>
          </button>
          <div className="bg-white/5 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center font-bold text-white/90">
              {userProfile.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold truncate text-white">{userProfile.name}</div>
              <div className="text-[10px] text-orange-400 font-bold uppercase tracking-wider">CA Pro</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className={`h-16 border-b flex items-center justify-between transition-colors duration-500 ${darkMode ? 'bg-[#0F172A] border-white/5' : 'bg-white border-slate-200'} px-4 md:px-8`}>
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-lg" onClick={() => setIsSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <div className="flex flex-col">
              <h1 className={`text-lg md:text-xl font-bold truncate ${darkMode ? 'text-white' : 'text-[#0B1D3A]'}`}>{activeSidebarItem}</h1>
              {activeClientContext ? (
                <div className="relative group">
                  <button className="text-[10px] font-black text-[#F97316] uppercase tracking-widest flex items-center gap-1.5 hover:bg-orange-50 px-2 py-0.5 rounded transition-all">
                    Working on: {activeClientContext.name}
                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-slate-200 rounded-xl shadow-xl py-2 hidden group-hover:block z-[100] animate-fadeIn">
                    <div className="px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 mb-1">Switch Workspace</div>
                    <div className="max-h-60 overflow-y-auto no-scrollbar">
                      {clients.map(client => (
                        <button 
                          key={client.id}
                          onClick={() => {
                            setActiveClientContext(client);
                            showToast(`Switched to ${client.name} Workspace`, 'info');
                          }}
                          className={`w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center gap-3 transition-colors ${activeClientContext.id === client.id ? 'bg-orange-50 border-r-4 border-[#F97316]' : ''}`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${activeClientContext.id === client.id ? 'bg-[#F97316] text-white' : 'bg-slate-100 text-slate-500'}`}>
                            {client.name.charAt(0)}
                          </div>
                          <div>
                            <div className={`text-xs font-bold ${activeClientContext.id === client.id ? 'text-[#F97316]' : 'text-slate-700'}`}>{client.name}</div>
                            <div className="text-[9px] text-slate-400 font-mono">{client.gstin}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-50 px-2">
                      <button 
                        onClick={() => setActiveSidebarItem('Clients')}
                        className="w-full text-center py-2 text-[10px] font-bold text-slate-500 hover:text-[#F97316] transition-colors"
                      >
                        Manage All Clients
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Global Dashboard View
                </div>
              )}
            </div>
          <div className="flex items-center gap-3 md:gap-4">
            <button 
              onClick={() => setActivePage('file-return')}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-[#F97316] text-white rounded-lg text-sm font-black hover:scale-105 active:scale-95 transition-all shadow-lg shadow-orange-500/20"
            >
              <Plus size={16} /> File New Return
            </button>
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="text" placeholder="Search anything..." className={`border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#F97316] w-64 transition-colors ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200'}`} />
            </div>
            
            {/* Dark Mode Toggle */}
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg transition-all ${darkMode ? 'bg-white/5 text-orange-400 hover:bg-white/10' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            >
              {darkMode ? <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg> : <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>}
            </button>
            <button onClick={() => setActiveSidebarItem('Settings')} className="relative p-2 text-slate-400 hover:text-[#F97316] transition-colors" title="Background Jobs">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></svg>
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></span>
            </button>
            <button className="relative p-2 text-slate-400 hover:text-[#F97316] transition-colors">
              <Bell size={22} />
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">3</span>
            </button>
            <div className="w-8 h-8 bg-slate-200 rounded-full cursor-pointer hover:ring-2 hover:ring-[#F97316] transition-all" />
          </div></div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 no-scrollbar">
          {isModuleLoading ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4 animate-fadeIn">
               <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
               <div className={`text-sm font-bold tracking-widest uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Loading {activeSidebarItem}...</div>
            </div>
          ) : (
            <>
              {activeSidebarItem === 'Overview' && (
                <div className="space-y-6 md:space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                    {[
                      { label: 'Next Due Date', value: '3 days', sub: 'GSTR-1 Filing', color: 'text-red-500', bg: darkMode ? 'bg-red-500/10' : 'bg-red-50' },
                      { label: 'Invoices Processed', value: filteredInvoices.length.toString(), sub: 'Current Month', color: 'text-blue-500', bg: darkMode ? 'bg-blue-500/10' : 'bg-blue-50' },
                      { label: 'ITC Available', value: formattedTotal, sub: 'Ready to claim', color: 'text-green-500', bg: darkMode ? 'bg-green-500/10' : 'bg-green-50' },
                      { label: 'Penalties Saved', value: '₹18,200', sub: 'YTD Savings', color: 'text-orange-500', bg: darkMode ? 'bg-orange-500/10' : 'bg-orange-50' }
                    ].map((stat, i) => (
                      <div key={i} className={`p-6 rounded-2xl border shadow-sm transition-all hover:scale-105 ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'}`}>
                        <div className="text-slate-400 text-xs font-bold uppercase mb-2">{stat.label}</div>
                        <div className={`text-2xl font-bold mb-1 ${stat.color}`}>{stat.value}</div>
                        <div className="text-xs text-slate-400">{stat.sub}</div>
                      </div>
                    ))}
                  </div>

                  {/* NEW: Compliance Reminder Engine Output */}
                  <div className="mt-8">
                    <div className="flex justify-between items-end mb-6">
                      <div>
                        <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-[#0B1D3A]'}`}>Compliance Intelligence</h2>
                        <p className="text-slate-500 text-sm">AI-generated reminders and risk warnings for {clientData.name}</p>
                      </div>
                      <div className={`text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-2 ${darkMode ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-400'}`}>
                        <Clock size={12} />
                        Live Analysis: {new Date().toLocaleTimeString()}
                      </div>
                    </div>
                    <ComplianceAlerts clientData={clientData} />
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                    <div className={`lg:col-span-2 rounded-2xl border p-6 overflow-hidden ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'}`}>
                      <h3 className="font-bold mb-8">Compliance Calendar</h3>
                      <div className="grid grid-cols-7 gap-2 md:gap-4 overflow-x-auto min-w-[280px]">
                        {Array.from({ length: 31 }).map((_, i) => (
                          <div key={i} className={`aspect-square rounded-lg border flex items-center justify-center text-xs font-bold ${i + 1 === 11 ? 'bg-orange-500 text-white border-orange-400' : (darkMode ? 'bg-white/5 border-transparent text-slate-500' : 'bg-slate-50 border-transparent text-slate-400')}`}>{i + 1}</div>
                        ))}
                      </div>
                    </div>
                    <div className={`rounded-2xl border p-6 ${darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'}`}>
                      <h3 className="font-bold mb-6">Recent Activity</h3>
                      <div className="space-y-6">
                        {[{ msg: 'GSTR-3B filed', time: '2 hours ago', color: 'bg-green-500' }, { msg: 'Bulk upload: 142 items', time: '5 hours ago', color: 'bg-blue-500' }].map((act, i) => (
                          <div key={i} className="flex gap-4">
                            <div className={`w-2 h-2 rounded-full ${act.color} mt-2`} />
                            <div><div className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-[#0B1D3A]'}`}>{act.msg}</div><div className="text-[10px] text-slate-400">{act.time}</div></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeSidebarItem === 'GST Module' && <GSTModule showToast={showToast} activeClientContext={activeClientContext} clients={clients} onBack={() => handleSidebarClick('Overview')} setActiveSidebarItem={setActiveSidebarItem} />}
              {activeSidebarItem === 'TDS Module' && <TDSModule showToast={showToast} activeClientContext={activeClientContext} clients={clients} onBack={() => handleSidebarClick('Overview')} />}
              {activeSidebarItem === 'Filing Calendar' && <FilingCalendar showToast={showToast} activeClientContext={activeClientContext} clients={clients} handleDownload={handleDownload} />}
              {activeSidebarItem === 'ITC Tracker' && <ITCTracker showToast={showToast} processedInvoices={filteredInvoices} onBack={() => handleSidebarClick('Overview')} />}
              {activeSidebarItem === 'Notices' && <NoticeModule showToast={showToast} notices={notices} setNotices={setNotices} activeClientContext={activeClientContext} onBack={() => handleSidebarClick('Overview')} />}
              {activeSidebarItem === 'Clients' && <ClientManager showToast={showToast} clients={clients} setClients={setClients} setActiveSidebarItem={setActiveSidebarItem} setActiveClientContext={setActiveClientContext} />}
              {activeSidebarItem === 'Settings' && <SettingsManager showToast={showToast} userProfile={userProfile} setUserProfile={setUserProfile} onBack={() => handleSidebarClick('Overview')} />}
              {activeSidebarItem === 'Invoices' && (
                <InvoiceModule 
                  processedInvoices={processedInvoices}
                  setProcessedInvoices={setProcessedInvoices}
                  activeClientContext={activeClientContext}
                  showToast={showToast}
                  setSelectedInvoice={setSelectedInvoice}
                  setShowModal={setShowModal}
                  handleFileUpload={handleFileUpload}
                  isProcessing={isProcessing}
                  handleDownload={handleDownload}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Manual Invoice Modal */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0B1D3A]/80 backdrop-blur-sm" onClick={() => setIsManualModalOpen(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl animate-fadeIn overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-xl font-bold text-[#0B1D3A]">Add Manual Invoice</h2>
              <button onClick={() => setIsManualModalOpen(false)} className="p-2 text-slate-400 hover:bg-white rounded-full transition-colors shadow-sm border border-transparent hover:border-slate-200"><X size={20}/></button>
            </div>
            <form onSubmit={handleManualSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Party Name <span className="text-red-500">*</span></label>
                  <input required type="text" value={manualForm.party} onChange={(e) => setManualForm({...manualForm, party: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] outline-none transition-all text-sm font-medium" placeholder="Enter vendor name"/>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">GSTIN</label>
                  <input type="text" value={manualForm.gstin} onChange={(e) => setManualForm({...manualForm, gstin: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] outline-none transition-all uppercase text-sm font-medium" placeholder="e.g. 27ABCDE1234F1Z5" maxLength={15}/>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Invoice Number</label>
                  <input type="text" value={manualForm.invoiceNo} onChange={(e) => setManualForm({...manualForm, invoiceNo: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] outline-none transition-all text-sm font-medium" placeholder="Leave empty to auto-generate"/>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Total Amount <span className="text-red-500">*</span></label>
                  <input required type="text" value={manualForm.amount} onChange={(e) => setManualForm({...manualForm, amount: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] outline-none transition-all text-sm font-medium" placeholder="e.g. 15000"/>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Invoice Date</label>
                  <input type="date" value={manualForm.date} onChange={(e) => setManualForm({...manualForm, date: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] outline-none transition-all text-sm font-medium text-slate-600"/>
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Place of Supply</label>
                  <input type="text" value={manualForm.placeOfSupply} onChange={(e) => setManualForm({...manualForm, placeOfSupply: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] outline-none transition-all text-sm font-medium" placeholder="e.g. Maharashtra"/>
                </div>
              </div>
              <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setIsManualModalOpen(false)} className="px-6 py-3 font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-8 py-3 bg-[#F97316] text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 hover:scale-105 transition-transform">Save Invoice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
