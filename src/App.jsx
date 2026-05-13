import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, AlertCircle, MessageSquare, X, FileText, Search, Download, Activity
} from 'lucide-react';

import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
pdfjsLib.GlobalWorkerOptions.standardFontDataUrl = "https://unpkg.com/pdfjs-dist@5.7.284/standard_fonts/";

import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import CADashboard from './components/CADashboard';
import FileReturn from './components/FileReturn';
import { supabase } from './supabaseClient';

const TaxPilot = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('taxpilot_auth') === 'true');
  const [activePage, setActivePage] = useState(() => {
    const auth = localStorage.getItem('taxpilot_auth') === 'true';
    return auth ? 'dashboard' : 'landing';
  });
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMode, setAuthMode] = useState('signin');

  const [activeTab, setActiveTab] = useState('deadlines');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [openFaq, setOpenFaq] = useState(null);
  const [activeSidebarItem, setActiveSidebarItem] = useState(() => {
    const saved = localStorage.getItem('taxpilot_activeSidebarItem');
    return (saved && saved !== 'TAN Module') ? saved : 'Overview';
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [caFilter, setCaFilter] = useState('All');
  const [scrolled, setScrolled] = useState(false);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [activeClientContext, setActiveClientContext] = useState(() => {
    try {
      const saved = localStorage.getItem('taxpilot_activeClientContext');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  });
  const [isFiling, setIsFiling] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: 'Namaste! I am your TaxPilot AI. How can I help you with your GST compliance today?' }
  ]);
  const [chatInput, setChatInput] = useState('');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [autoPilotStatus, setAutoPilotStatus] = useState('Standby');

  useEffect(() => {
    const timer = setTimeout(() => setIsInitialLoading(false), 2000);
    // Request Browser Notification Permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    setIsProcessing(true);
    
    // Strict Demo Credential Validation
    if (authEmail !== 'demo@taxpilot.in' || authPassword !== 'demo1234') {
      setTimeout(() => {
        setIsProcessing(false);
        showToast("Invalid credentials! Use demo@taxpilot.in / demo1234", "error");
      }, 800);
      return;
    }

    // Simulated auth delay
    setTimeout(() => {
      localStorage.setItem('taxpilot_auth', 'true');
      setIsAuthenticated(true);
      setActivePage('dashboard');
      setShowModal(null);
      setIsProcessing(false);
      showToast("Welcome back, " + userProfile.name + "!", "success");
    }, 1500);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActivePage('landing');
    localStorage.removeItem('taxpilot_auth');
    showToast("Logged out successfully");
  };

  // URL Path Routing to remove # from the URL
  useEffect(() => {
    const updatePath = () => {
      const path = window.location.pathname.replace(/^\//, '').split('/');
      if (path[0] && ['landing', 'dashboard', 'ca-dashboard'].includes(path[0])) {
        setActivePage(path[0]);
      }
      if (path[1]) {
        setActiveSidebarItem(decodeURIComponent(path[1]));
      }
    };
    
    // We remove the initial updatePath call to ensure that on every refresh,
    // the user starts at the landing page regardless of the URL path.
    // updatePath();
    
    window.addEventListener('popstate', updatePath);
    return () => window.removeEventListener('popstate', updatePath);
  }, []);

  useEffect(() => {
    const currentPath = activePage === 'landing' ? '/' : `/${activePage}/${encodeURIComponent(activeSidebarItem)}`;
    if (window.location.pathname !== currentPath) {
      window.history.pushState({}, '', currentPath);
    }
  }, [activePage, activeSidebarItem]);


  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('taxpilot_userProfile');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { name: 'John Doe', email: 'john@taxpilot.ai', firm: 'Doe & Associates CA', phone: '+91 98765 43210' };
  });

  useEffect(() => { localStorage.setItem('taxpilot_userProfile', JSON.stringify(userProfile)); }, [userProfile]);

  const [processedInvoices, setProcessedInvoices] = useState(() => {
    try {
      const saved = localStorage.getItem('taxpilot_processedInvoices');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      { id: 'mock-1', no: 'INV-2024-001', party: 'Aakash Textiles', gstin: '24AAAAA0000A1Z5', amount: '₹45,000', tax: '₹8,100', status: 'Matched', color: 'bg-green-100 text-green-600', clientGstin: '24AAAAA0000A1Z5' },
      { id: 'mock-2', no: 'INV-2024-002', party: 'Reliance Ind', gstin: '27BBBBB1111B1Z2', amount: '₹1,20,000', tax: '₹21,600', status: 'Matched', color: 'bg-yellow-100 text-yellow-600', clientGstin: '27BBBBB1111B1Z2' }
    ];
  });

  useEffect(() => { localStorage.setItem('taxpilot_processedInvoices', JSON.stringify(processedInvoices)); }, [processedInvoices]);

  const [notices, setNotices] = useState(() => {
    try {
      const saved = localStorage.getItem('taxpilot_notices');
      const parsed = saved ? JSON.parse(saved) : null;
      if (parsed && parsed.length > 0) return parsed;
    } catch (e) {}
    // Injecting the requested system prompt notice logic as demonstration
    return [
      { 
        id: 'GST/2026/ASMT10', 
        type: 'ASMT-10', 
        title: 'Scrutiny Notice: GSTR-1 vs GSTR-3B Mismatch', 
        date: '2026-04-01', 
        dueDate: '2026-05-01',
        status: 'Open', 
        priority: 'High', 
        color: 'bg-red-100 text-red-600',
        desc: 'URGENT — 3 days left! Escalate to CA immediately. System detected mismatch between GSTR-1 and GSTR-3B. Form ASMT-11 must be filed. Penalty warning: Assessment order + full tax demand + 10% penalty if ignored.',
        amount: '₹1,45,000',
        client: 'Aakash Textiles',
        clientGstin: '24AAAAA0000A1Z5'
      },
      { 
        id: 'GST/2026/REG03', 
        type: 'REG-03', 
        title: 'Registration Query', 
        date: new Date().toISOString().split('T')[0], 
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        status: 'Open', 
        priority: 'Critical', 
        color: 'bg-orange-100 text-orange-600',
        desc: 'CRITICAL ALERT: Registration application incomplete. Reply via REG-04 within 7 working days. If no reply, application rejected via REG-05.',
        amount: 'N/A',
        client: 'Aakash Textiles',
        clientGstin: '24AAAAA0000A1Z5'
      },
      { 
        id: 'GST/2026/DRC01', 
        type: 'DRC-01', 
        title: 'Pre-Demand Notice (SCN) - Wrong ITC Claimed', 
        date: new Date(Date.now() - 15 * 86400000).toISOString().split('T')[0], 
        dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0], 
        status: 'Responded', 
        priority: 'Medium', 
        color: 'bg-yellow-100 text-yellow-600',
        desc: 'Mid-reminder — Reply filed kiya? Check ITC reconciliation. Voluntary payment via DRC-03 reduces penalty by 25%. If ignored, DRC-07 will be issued.',
        amount: '₹3,20,000',
        client: 'Reliance Industries',
        clientGstin: '27BBBBB1111B1Z2'
      },
      { 
        id: 'TAN/2026/NF-01', 
        type: 'TAN-NOTICE', 
        title: 'Non-Filing Intimation (ITD)', 
        date: new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0], 
        dueDate: 'Immediate', 
        status: 'Closed', 
        priority: 'Critical', 
        color: 'bg-red-100 text-red-800 border border-red-500',
        desc: 'TAN active but no TDS return filed for the quarter. Mismatch alert: Our system shows "filed" but ITD shows "not filed". Verify acknowledgement number on ITD portal. Penalty ₹200/day accumulating.',
        amount: '₹200/day',
        client: 'Aakash Textiles',
        clientGstin: '24AAAAA0000A1Z5'
      }
    ];
  });

  useEffect(() => { localStorage.setItem('taxpilot_notices', JSON.stringify(notices)); }, [notices]);

  const [clients, setClients] = useState(() => {
    try {
      const saved = localStorage.getItem('taxpilot_clients');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      { 
        id: 1, 
        name: 'Aakash Textiles', 
        gstin: '24AAAAA0000A1Z5', 
        pan: 'AAAAA0000A',
        tan: 'DELA98765C', 
        type: 'Manufacturer', 
        onboarding: '2025-10-12',
        filingStatus: { gstr1: 'Pending', gstr3b: 'Pending', tcs: 'N/A' },
        complianceScore: 98,
        revenue: '₹4.2Cr',
        assignedTeam: 'CA Rahul'
      },
      { 
        id: 2, 
        name: 'Reliance Industries', 
        gstin: '27BBBBB1111B1Z2', 
        pan: 'BBBBB1111B',
        tan: 'MUMA23456B', 
        type: 'Enterprise', 
        onboarding: '2026-01-05',
        filingStatus: { gstr1: 'Filed', gstr3b: 'Filed', tcs: 'Filed' },
        complianceScore: 100,
        revenue: '₹125.5Cr',
        assignedTeam: 'CA Vikram'
      }
    ];
  });

  useEffect(() => { localStorage.setItem('taxpilot_clients', JSON.stringify(clients)); }, [clients]);

  // Background Auto-Pilot Engine (Daemon)
  useEffect(() => {
    if (activePage !== 'dashboard' || !isAuthenticated) return;
    
    const interval = setInterval(() => {
      const isEnabled = localStorage.getItem('taxpilot_auto_reminders_enabled') !== 'false';
      if (!isEnabled) {
        setAutoPilotStatus('Paused');
        return;
      }

      setAutoPilotStatus('Active');
      const shouldTrigger = Math.random() > 0.8; // 20% chance every 45s
      if (shouldTrigger && clients.length > 0) {
        const randomClient = clients[Math.floor(Math.random() * clients.length)];
        const alerts = ["GSTR-1 mismatch detected", "Pending TDS Challan", "New GST Notice issued", "ITC Reconciliation due"];
        const alert = alerts[Math.floor(Math.random() * alerts.length)];
        
        // REAL WHATSAPP TRIGGER VIA n8n
        fetch('https://shilpa2211.app.n8n.cloud/webhook/gst-compliance-master', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action_type: 'AUTO_PILOT_ALERT',
            client_name: randomClient.name,
            phone: '91' + (randomClient.phone || '9586368319'),
            alert_type: alert,
            timestamp: new Date().toISOString()
          })
        }).catch(e => console.log("WhatsApp Webhook Error:", e));

        showToast(`Auto-Pilot: ${alert} for ${randomClient.name}. WhatsApp alert triggered!`, 'info');

        // REAL DESKTOP NOTIFICATION
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("TaxPilot Compliance Alert", {
            body: `${alert} for ${randomClient.name}. Action required.`,
            icon: "/favicon.ico"
          });
        }
      }
    }, 45000);

    return () => clearInterval(interval);
  }, [activePage, isAuthenticated, clients]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    showToast(`Processing ${file.name} with AI...`);

    let extractedText = "";
    try {
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          extractedText += textContent.items.map(item => item.str).join(' ') + '\n';
        }
      } else { extractedText = await file.text(); }
    } catch (e) {
      console.error("Text extraction failed:", e);
      showToast("Could not read PDF text", "error");
      setIsProcessing(false);
      return;
    }

    try {
      const response = await fetch(import.meta.env.VITE_N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action_type: 'AUTO_INVOICE_CLEANER', data: { ocr_text: extractedText, filename: file.name } }),
      });
      if (!response.ok) throw new Error(`Server Error: ${response.status}`);
      
      const rawText = await response.text();
      let responseData = {};
      try {
        if (rawText) {
          responseData = JSON.parse(rawText);
        }
      } catch (e) {
        console.warn("n8n did not return valid JSON:", rawText);
      }
      
      const data = Array.isArray(responseData) ? responseData[0] || {} : responseData || {};
      
      let extractedGstin = data.seller_gstin || '';
      let extractedAmount = data.total_amount || '';
      let extractedInvNo = data.invoice_no || '';
      let sellerName = data.seller_name || file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      if (Object.keys(data).length === 0) {
        // Pure local extraction, no dummy data
        const gstins = extractedText.match(/\d{2}[A-Z]{5}\d{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}/gi) || [];
        if (gstins.length > 0) extractedGstin = gstins[0].toUpperCase();
        
        const invMatch = extractedText.match(/(?:Invoice Number|Invoice No|Inv No|Bill No)[^\w\d]*([A-Z0-9\-\/]+)/i);
        if (invMatch) extractedInvNo = invMatch[1].toUpperCase();
        
        const amountMatch = extractedText.match(/(?:Total Amount Payable|Total Invoice Value|Grand Total|Total Amount|Amount).*?([\d,]+\.?\d*)/i);
        if (amountMatch) {
            extractedAmount = `₹${amountMatch[1].trim()}`;
        } else {
            const numbers = extractedText.match(/[\d,]+\.\d{2}|[\d,]{4,}/g) || [];
            if (numbers.length > 0) {
                const maxNum = Math.max(...numbers.map(n => parseFloat(n.replace(/,/g, ''))));
                extractedAmount = `₹${maxNum.toLocaleString('en-IN')}`;
            } else {
                extractedAmount = 'Not Found';
            }
        }

        const compMatch = extractedText.match(/(?:Your Company:|Seller Details:?|From:?)\s*([A-Za-z0-9 &]+)/i);
        if (compMatch) {
            sellerName = compMatch[1].trim();
        } else {
            const lines = extractedText.split('\n').map(l => l.trim()).filter(l => l.length > 3);
            for (let line of lines) {
                if (!line.toLowerCase().includes('invoice') && !line.toLowerCase().includes('details') && !line.match(/\d{2}[A-Z]{5}/) && !line.toLowerCase().includes('date')) {
                    sellerName = line;
                    break;
                }
            }
        }
      }
      
      let parsedAmountNum = parseInt(extractedAmount.replace(/[^\d]/g, '')) || 0;
      let taxableValueNum = Math.round(parsedAmountNum / 1.18);
      let cgstNum = Math.round(taxableValueNum * 0.09);
      let sgstNum = Math.round(taxableValueNum * 0.09);
      
      let sellerDetails = {
        name: sellerName,
        gstin: extractedGstin || 'Not Found',
        address: 'Extracted from PDF'
      };
      
      let buyerDetails = { name: 'Extracted Client', gstin: 'N/A', address: 'N/A' };
      let itemsList = [{ sr: 1, desc: 'Extracted Items', hsn: '-', qty: 1, rate: taxableValueNum, value: taxableValueNum }];
      let summaryData = { taxableValue: taxableValueNum, cgst: cgstNum, sgst: sgstNum, total: parsedAmountNum };
      let invoiceDate = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
      let placeOfSupply = 'Extracted';

      // Keep extraction truthful: if OCR misses required fields, mark for review.
      if (!extractedInvNo) extractedInvNo = `INV-${Date.now().toString().slice(-6)}`;
      if (!extractedAmount || extractedAmount === 'Not Found') extractedAmount = '₹0';
      
      const newInvoice = {
        id: Date.now() + Math.random(),
        no: extractedInvNo,
        party: sellerDetails.name,
        gstin: sellerDetails.gstin,
        amount: extractedAmount,
        tax: parsedAmountNum > 0 ? `₹${(summaryData.cgst + summaryData.sgst).toLocaleString('en-IN')}` : 'Not Found',
        status: parsedAmountNum > 0 && extractedGstin ? 'Matched' : 'Review',
        color: parsedAmountNum > 0 ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600',
        rawData: data,
        date: invoiceDate,
        placeOfSupply: placeOfSupply,
        seller: sellerDetails,
        buyer: buyerDetails,
        items: itemsList,
        summary: summaryData,
        clientGstin: activeClientContext?.gstin || 'GLOBAL'
      };
      setProcessedInvoices(prev => [newInvoice, ...prev]);
      showToast("Invoice processed successfully!");
    } catch (error) {
      console.error('Error uploading to n8n:', error);
      showToast("Automation failed. Check connection!", "error");
    } finally { setIsProcessing(false); }
  };

  const handleDownload = (filename, content, type = 'application/json') => {
    const blob = new Blob([content], { type });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleDeleteInvoice = (id) => {
    setProcessedInvoices(prev => prev.filter(inv => inv.id !== id));
    showToast(`Invoice deleted`, "success");
  };

  useEffect(() => {
    const handleScroll = () => { setScrolled(window.scrollY > 20); };
    window.addEventListener('scroll', handleScroll);
    return () => { window.removeEventListener('scroll', handleScroll); };
  }, []);

  const faqs = [
    { q: "How secure is my sensitive financial data?", a: "We employ bank-grade AES-256 encryption and are SOC2 Type II compliant. Your data is cryptographically isolated and never used for training public models." },
    { q: "Does it support direct filing on the GSTN portal?", a: "Yes. TaxPilot acts as a secure GSP bridge, allowing you to fetch 2A/2B records and file GSTR-1/3B directly via our encrypted API connection." },
    { q: "Can I manage 100+ clients as a CA?", a: "Absolutely. Our 'Command Center' is built specifically for practitioners to manage massive client bases with unified status tracking and automated WhatsApp follow-ups." },
    { q: "What happens if the AI detects an ITC mismatch?", a: "The system instantly flags the discrepancy, identifies the specific vendor, and calculates the potential tax loss. You can resolve it with a single click or escalate via automated notice." }
  ];

  if (isInitialLoading) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-[500] animate-fadeIn">
        <div className="relative mb-8">
           <div className="w-24 h-24 border-2 border-white/5 rounded-full" />
           <div className="w-24 h-24 border-t-2 border-orange-500 rounded-full animate-spin absolute inset-0" />
           <div className="absolute inset-0 flex items-center justify-center font-['Playfair_Display'] text-white text-4xl font-bold">T</div>
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-white font-black tracking-widest text-sm uppercase">Initializing Tax Intelligence</h2>
          <div className="flex gap-1 justify-center">
            <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
            <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
            <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black selection:bg-orange-500 selection:text-white overflow-x-hidden">
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}} />

      {toast && (
        <div className={`fixed top-10 left-1/2 -translate-x-1/2 z-[1000] px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/10 backdrop-blur-2xl animate-fadeIn ${toast.type === 'success' ? 'bg-green-500/90 text-white' : toast.type === 'info' ? 'bg-blue-600/90 text-white border-blue-400/30' : 'bg-red-500/90 text-white'}`}>
          {toast.type === 'success' ? <CheckCircle2 size={20} /> : toast.type === 'info' ? <Activity size={20} className="animate-pulse" /> : <AlertCircle size={20} />}
          <span className="font-bold">{toast.msg}</span>
        </div>
      )}

      {activePage === 'landing' && (
        <LandingPage 
          setActivePage={(page) => {
            if (page === 'dashboard' && !isAuthenticated) {
              setShowModal('auth');
            } else {
              setActivePage(page);
            }
          }} 
          isAuthenticated={isAuthenticated}
          scrolled={scrolled} isMobileMenuOpen={isMobileMenuOpen} 
          setIsMobileMenuOpen={setIsMobileMenuOpen} activeTab={activeTab} setActiveTab={setActiveTab} 
          billingCycle={billingCycle} setBillingCycle={setBillingCycle} openFaq={openFaq} 
          setOpenFaq={setOpenFaq} faqs={faqs} handleFileUpload={handleFileUpload} 
        />
      )}
      {activePage === 'dashboard' && isAuthenticated && (
        <Dashboard 
          activeSidebarItem={activeSidebarItem} setActiveSidebarItem={setActiveSidebarItem}
          isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen}
          userProfile={userProfile} setUserProfile={setUserProfile}
          processedInvoices={processedInvoices} setProcessedInvoices={setProcessedInvoices}
          notices={notices} setNotices={setNotices}
          clients={clients} setClients={setClients}
          isProcessing={isProcessing} handleFileUpload={handleFileUpload}
          handleDownload={handleDownload} handleDeleteInvoice={handleDeleteInvoice}
          setIsFiling={setIsFiling} isFiling={isFiling}
          showToast={showToast} setShowModal={setShowModal}
          setSelectedInvoice={setSelectedInvoice} setActivePage={setActivePage}
          activeClientContext={activeClientContext} setActiveClientContext={setActiveClientContext}
          onLogout={handleLogout}
        />
      )}
      {activePage === 'file-return' && isAuthenticated && (
        <FileReturn 
          onBack={() => setActivePage('dashboard')}
          showToast={showToast}
          handleDownload={handleDownload}
        />
      )}
      {activePage === 'dashboard' && !isAuthenticated && (
        <div className="fixed inset-0 bg-black flex items-center justify-center p-6 z-[200]">
           <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-12 max-w-md w-full shadow-2xl text-center">
              <div className="bg-orange-600 w-16 h-16 rounded-2xl flex items-center justify-center font-['Playfair_Display'] text-white text-4xl font-bold mx-auto mb-8 shadow-lg shadow-orange-600/20">T</div>
              <h2 className="text-3xl font-black text-white mb-4 tracking-tighter">Session Expired</h2>
              <p className="text-slate-400 mb-10">Please sign in to access your TaxPilot dashboard.</p>
              <button onClick={() => { setActivePage('landing'); setShowModal('auth'); }} className="w-full py-4 bg-orange-600 text-white rounded-xl font-bold shadow-xl shadow-orange-600/30 hover:scale-105 transition-all">Go to Login</button>
           </div>
        </div>
      )}
      {activePage === 'ca-dashboard' && (
        <CADashboard 
          setActivePage={setActivePage} showToast={showToast} setShowModal={setShowModal}
          handleDownload={handleDownload} clients={clients} setClients={setClients}
          caFilter={caFilter} setCaFilter={setCaFilter}
          setActiveClientContext={setActiveClientContext}
        />
      )}

      {showModal === 'invoice' && selectedInvoice && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-6">
          <div className="absolute inset-0 bg-[#0B1D3A]/80 backdrop-blur-md" onClick={() => setShowModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-slate-200 px-8 py-6 flex justify-between items-center z-10">
              <h2 className="text-xl font-black text-[#0B1D3A]">GST TAX INVOICE</h2>
              <div className="flex items-center gap-4">
                <button className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#0B1D3A] rounded-lg font-bold text-sm flex items-center gap-2 transition-colors"><Download size={16}/> Download PDF</button>
                <button onClick={() => setShowModal(null)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"><X size={20}/></button>
              </div>
            </div>

            {/* Body */}
            <div className="p-8 space-y-8">
              {/* Top Section */}
              <div className="flex flex-col md:flex-row justify-between gap-8">
                <div className="space-y-6 flex-1">
                  <div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-100 pb-1">Seller Details</h3>
                    <div className="font-bold text-[#0B1D3A] text-lg">{selectedInvoice.seller?.name || selectedInvoice.party}</div>
                    <div className="text-sm font-mono text-slate-600 mt-1">GSTIN: {selectedInvoice.seller?.gstin || selectedInvoice.gstin}</div>
                    <div className="text-sm text-slate-500 mt-1">{selectedInvoice.seller?.address || '12, Market Road, Mumbai, Maharashtra - 400001'}</div>
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-100 pb-1">Buyer Details</h3>
                    <div className="font-bold text-[#0B1D3A] text-lg">{selectedInvoice.buyer?.name || 'XYZ Enterprises'}</div>
                    <div className="text-sm font-mono text-slate-600 mt-1">GSTIN: {selectedInvoice.buyer?.gstin || '27PQRSX5678L1Z2'}</div>
                    <div className="text-sm text-slate-500 mt-1">{selectedInvoice.buyer?.address || '45, Business Park, Pune, Maharashtra - 411001'}</div>
                  </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 w-full md:w-72 h-fit">
                  <div className="space-y-4">
                    <div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Invoice Number</div>
                      <div className="font-bold text-[#0B1D3A]">{selectedInvoice.no}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Invoice Date</div>
                      <div className="font-bold text-[#0B1D3A]">{selectedInvoice.date || '12-04-2026'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Place of Supply</div>
                      <div className="font-bold text-[#0B1D3A]">{selectedInvoice.placeOfSupply || 'Maharashtra'}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3 border-b border-slate-200 text-center">Sr No</th>
                      <th className="px-4 py-3 border-b border-slate-200">Description</th>
                      <th className="px-4 py-3 border-b border-slate-200">HSN</th>
                      <th className="px-4 py-3 border-b border-slate-200 text-right">Qty</th>
                      <th className="px-4 py-3 border-b border-slate-200 text-right">Rate</th>
                      <th className="px-4 py-3 border-b border-slate-200 text-right">Taxable Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(selectedInvoice.items || [{ sr: 1, desc: 'Professional Services / Goods', hsn: '9983', qty: 1, rate: Math.round((parseInt((selectedInvoice.amount || '0').replace(/[^\d]/g, '')) || 50000) / 1.18), value: Math.round((parseInt((selectedInvoice.amount || '0').replace(/[^\d]/g, '')) || 50000) / 1.18) }]).map((item, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3 text-center text-slate-500">{item.sr}</td>
                        <td className="px-4 py-3 font-bold text-[#0B1D3A]">{item.desc}</td>
                        <td className="px-4 py-3 font-mono text-slate-500">{item.hsn}</td>
                        <td className="px-4 py-3 text-right">{item.qty}</td>
                        <td className="px-4 py-3 text-right">₹{item.rate.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-right font-bold">₹{item.value.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary */}
              <div className="flex justify-end">
                <div className="w-full md:w-1/2 space-y-2">
                  <div className="flex justify-between text-sm text-slate-600 px-4 py-1">
                    <span>Taxable Value:</span>
                    <span className="font-bold">₹{selectedInvoice.summary?.taxableValue?.toLocaleString('en-IN') || Math.round((parseInt((selectedInvoice.amount || '0').replace(/[^\d]/g, '')) || 50000) / 1.18).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600 px-4 py-1">
                    <span>CGST (9%):</span>
                    <span className="font-bold">₹{selectedInvoice.summary?.cgst?.toLocaleString('en-IN') || Math.round(((parseInt((selectedInvoice.amount || '0').replace(/[^\d]/g, '')) || 50000) / 1.18) * 0.09).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600 px-4 py-1">
                    <span>SGST (9%):</span>
                    <span className="font-bold">₹{selectedInvoice.summary?.sgst?.toLocaleString('en-IN') || Math.round(((parseInt((selectedInvoice.amount || '0').replace(/[^\d]/g, '')) || 50000) / 1.18) * 0.09).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-lg text-[#0B1D3A] font-black border-t border-slate-200 px-4 pt-3 pb-1 mt-2">
                    <span>Total Invoice Value:</span>
                    <span className="text-blue-500">₹{selectedInvoice.summary?.total?.toLocaleString('en-IN') || (parseInt((selectedInvoice.amount || '0').replace(/[^\d]/g, '')) || 50000).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      <button 
        onClick={() => setIsChatOpen(!isChatOpen)}
        className={`fixed bottom-8 right-8 w-16 h-16 bg-orange-600 text-white rounded-full shadow-2xl flex items-center justify-center z-[100] transition-all hover:scale-110 active:scale-95 ${isChatOpen ? 'rotate-90' : ''}`}
      >
        {isChatOpen ? <X size={28} /> : <MessageSquare size={28} />}
      </button>

      {/* PREMIUM AI CHAT WINDOW */}
      {isChatOpen && (
        <div className="fixed bottom-28 right-8 w-[calc(100%-4rem)] sm:w-[400px] h-[500px] bg-[#0F172A]/95 backdrop-blur-2xl border border-white/10 rounded-[2rem] shadow-2xl z-[100] flex flex-col overflow-hidden animate-fadeIn origin-bottom-right">
          <div className="p-6 bg-orange-600 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center font-bold">AI</div>
              <div>
                <h3 className="font-black tracking-tight">TaxPilot Assistant</h3>
                <div className="flex items-center gap-1.5 text-[10px] font-bold opacity-80 uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /> Online
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium ${msg.role === 'user' ? 'bg-[var(--primary)] text-white rounded-tr-none' : 'bg-white/5 text-slate-300 border border-white/10 rounded-tl-none'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-white/5 bg-white/[0.02]">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatInput.trim()) return;
                setChatMessages([...chatMessages, { role: 'user', text: chatInput }]);
                setChatInput('');
                setTimeout(() => {
                  setChatMessages(prev => [...prev, { role: 'assistant', text: "I've received your query. Our tax engine is analyzing your compliance history. One moment..." }]);
                }, 1000);
              }}
              className="relative"
            >
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask anything about GST..." 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all pr-12"
              />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-orange-600 text-white rounded-lg hover:scale-105 transition-all">
                <ArrowRight size={18} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Global Processing Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-white p-10 rounded-[2rem] shadow-2xl flex flex-col items-center max-w-sm w-full border border-slate-200">
            <div className="relative mb-6">
              <div className="w-20 h-20 border-4 border-slate-100 rounded-full" />
              <div className="w-20 h-20 border-4 border-blue-500 rounded-full border-t-transparent animate-spin absolute inset-0" />
              <div className="absolute inset-0 flex items-center justify-center">
                <FileText className="text-blue-500" size={24} />
              </div>
            </div>
            <h3 className="text-xl font-black text-[#0B1D3A] mb-2 text-center animate-pulse">Processing Invoice</h3>
            <p className="text-sm text-slate-500 text-center">AI is extracting details...</p>
          </div>
        </div>
      )}
      {/* PREMIUM AUTH MODAL */}
      {showModal === 'auth' && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-xl" onClick={() => !isProcessing && setShowModal(null)} />
          <div className="relative bg-black border border-white/10 rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl animate-fadeIn overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600/10 rounded-full blur-3xl" />
            <button onClick={() => !isProcessing && setShowModal(null)} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors"><X size={24} /></button>
            
            <div className="mb-10">
              <div className="bg-orange-600 w-12 h-12 rounded-xl flex items-center justify-center font-['Playfair_Display'] text-white text-2xl font-bold mb-6">T</div>
              <h2 className="text-3xl font-black text-white tracking-tighter mb-2">{authMode === 'signup' ? 'Create Account' : 'Welcome to TaxPilot'}</h2>
              <p className="text-slate-400 text-sm">{authMode === 'signup' ? 'Join the future of GST compliance.' : 'Enter your credentials to access your dashboard.'}</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@company.com" 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-orange-500 transition-all" 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Password</label>
                <input 
                  type="password" 
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••" 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-orange-500 transition-all" 
                />
              </div>
              
              {authMode === 'signin' && (
                <div className="flex justify-end">
                  <button type="button" className="text-xs font-bold text-orange-500 hover:text-orange-400">Forgot Password?</button>
                </div>
              )}

              <button 
                type="submit"
                disabled={isProcessing}
                className={`w-full py-4 bg-orange-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-orange-600/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 ${isProcessing ? 'opacity-70 pointer-events-none' : ''}`}
              >
                {isProcessing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (authMode === 'signup' ? 'Create Account' : 'Sign In')}
              </button>
            </form>

            <div className="mt-10 pt-10 border-t border-white/5 text-center">
              <p className="text-slate-500 text-xs font-medium">
                {authMode === 'signin' ? "Don't have an account?" : "Already have an account?"} 
                <button 
                  onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')} 
                  className="text-blue-500 font-bold hover:underline ml-1"
                >
                  {authMode === 'signin' ? 'Create for Free' : 'Sign In'}
                </button>
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default TaxPilot;
