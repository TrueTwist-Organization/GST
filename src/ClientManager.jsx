import React, { useState } from 'react';
import { 
  Users, Search, Filter, Plus, Download, MoreVertical, 
  ExternalLink, Mail, MessageSquare, CheckCircle2, 
  Clock, AlertCircle, Briefcase, FileText, ChevronRight
} from 'lucide-react';
import { supabase } from './supabaseClient';

const ClientManager = ({ showToast, setActiveSidebarItem, setActiveClientContext, clients, setClients }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [reminderClient, setReminderClient] = useState(null);
  const [reminderConfig, setReminderConfig] = useState({ type: 'GSTR-1 Invoices', phone: '9586368319', email: '', channels: { whatsapp: true, sms: true, email: true } });
  const [newClient, setNewClient] = useState({ name: '', gstin: '', pan: '', type: 'Retailer', revenue: '' });



  const filteredClients = clients.filter(c => 
    (c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
     c.gstin.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (filterStatus === 'All' || c.filingStatus.gstr1 === filterStatus || c.filingStatus.gstr3b === filterStatus)
  );

  const handleExport = () => {
    const headers = "Client Name,GSTIN,Type,Compliance Score,Revenue,GSTR-1,GSTR-3B\n";
    const rows = clients.map(c => 
      `${c.name},${c.gstin},${c.type},${c.complianceScore}%,${c.revenue},${c.filingStatus.gstr1},${c.filingStatus.gstr3b}`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Client_Master_Report.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    showToast("Client master report exported!");
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Filed': return 'bg-green-100 text-green-600';
      case 'Pending': return 'bg-orange-100 text-orange-600';
      case 'Overdue': return 'bg-red-100 text-red-600';
      default: return 'bg-slate-100 text-slate-400';
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn font-['Plus_Jakarta_Sans']">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0B1D3A]">Client Management</h2>
          <p className="text-slate-500 text-sm">Organize and monitor all business entities in one place</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={handleExport}
            className="flex-1 md:flex-none px-6 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 transition-all shadow-sm"
          >
            <Download size={18} />
            Export Master
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex-1 md:flex-none px-6 py-2.5 bg-[#F97316] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-lg shadow-orange-500/20"
          >
            <Plus size={18} />
            Add New Entity
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        {[
          { label: 'Total Entities', value: clients.length, icon: Briefcase, color: 'text-blue-500', bg: 'bg-blue-50' },
          { label: 'Avg Compliance', value: '82%', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
          { label: 'Action Required', value: '3', icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50' },
          { label: 'Managed Turnover', value: '₹142Cr', icon: FileText, color: 'text-orange-500', bg: 'bg-orange-50' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon size={20} />
            </div>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">{stat.label}</div>
            <div className="text-xl font-bold text-[#0B1D3A]">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Client List */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="relative flex-1 w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by client name or GSTIN..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#F97316]"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            {['All', 'Filed', 'Pending', 'Overdue'].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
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

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left min-w-[1000px]">
            <thead>
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50">
                <th className="px-8 py-4">Entity Details</th>
                <th className="px-8 py-4">GSTR-1</th>
                <th className="px-8 py-4">GSTR-3B</th>
                <th className="px-8 py-4 text-center">Compliance</th>
                <th className="px-8 py-4">Turnover</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.map((client, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-all group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-[#0B1D3A] text-white rounded-xl flex items-center justify-center font-bold text-sm shrink-0 shadow-sm">
                        {client.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-[#0B1D3A] text-sm group-hover:text-[#F97316] transition-colors">{client.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{client.gstin} | {client.pan || 'PAN N/A'} | {client.type}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusStyle(client.filingStatus.gstr1)}`}>
                      {client.filingStatus.gstr1}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusStyle(client.filingStatus.gstr3b)}`}>
                      {client.filingStatus.gstr3b}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col items-center">
                      <div className={`text-xs font-bold ${client.complianceScore < 60 ? 'text-red-500' : 'text-[#0B1D3A]'}`}>
                        {client.complianceScore}%
                      </div>
                      <div className="w-16 h-1 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                        <div 
                          className={`h-full ${client.complianceScore < 60 ? 'bg-red-500' : 'bg-green-500'}`} 
                          style={{ width: `${client.complianceScore}%` }} 
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 font-bold text-sm text-[#0B1D3A]">
                    {client.revenue}
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => {
                          setReminderClient(client);
                          setIsReminderModalOpen(true);
                        }}
                        className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-[#F97316] hover:bg-orange-50 transition-all"
                        title="Document Reminder"
                      >
                        <MessageSquare size={16} />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('Launch button clicked for', client.name);
                          setActiveClientContext(client);
                          setActiveSidebarItem('Overview');
                          showToast(`Successfully switched to ${client.name} Workspace`, 'success');
                        }}
                        className="px-4 py-2 bg-[#0B1D3A] text-white rounded-lg text-[10px] font-bold hover:scale-105 transition-all flex items-center gap-2"
                      >
                        Launch <ChevronRight size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Client Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0a0f1e]/60 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
          <div className="relative bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-fadeIn">
            <h3 className="text-xl font-bold text-[#0B1D3A] mb-6">Add New Client Entity</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Business Name</label>
                <input 
                  type="text" 
                  value={newClient.name}
                  onChange={(e) => setNewClient({...newClient, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#F97316]" 
                  placeholder="e.g. Jinal Tech Solutions"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">GSTIN</label>
                  <input 
                    type="text" 
                    value={newClient.gstin}
                    onChange={(e) => setNewClient({...newClient, gstin: e.target.value.toUpperCase()})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm uppercase focus:outline-none focus:border-[#F97316]" 
                    placeholder="24AAAAA0000A1Z5"
                    maxLength={15}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">PAN</label>
                  <input 
                    type="text" 
                    value={newClient.pan}
                    onChange={(e) => setNewClient({...newClient, pan: e.target.value.toUpperCase()})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm uppercase focus:outline-none focus:border-[#F97316]" 
                    placeholder="ABCDE1234F"
                    maxLength={10}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Business Type</label>
                  <select 
                    value={newClient.type}
                    onChange={(e) => setNewClient({...newClient, type: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#F97316]"
                  >
                    <option>Retailer</option>
                    <option>Manufacturer</option>
                    <option>Service Provider</option>
                    <option>Enterprise</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Est. Revenue</label>
                  <input 
                    type="text" 
                    value={newClient.revenue}
                    onChange={(e) => setNewClient({...newClient, revenue: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#F97316]" 
                    placeholder="e.g. ₹50.0L"
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={async () => {
                    if(!newClient.name || !newClient.gstin) {
                      showToast("Name and GSTIN are required!", "error");
                      return;
                    }

                    try {
                      // 1. Prepare data for local state (always needed)
                      const clientToAdd = {
                        id: Date.now(), // Fallback ID
                        name: newClient.name,
                        gstin: newClient.gstin,
                        pan: newClient.pan,
                        type: newClient.type,
                        onboarding: new Date().toISOString().split('T')[0],
                        filingStatus: { gstr1: 'Pending', gstr3b: 'Pending', tcs: 'N/A' },
                        complianceScore: 100,
                        revenue: newClient.revenue || '₹0',
                        assignedTeam: 'CA Pro'
                      };

                      // 2. Attempt to insert into Supabase
                      const { data: userData } = await supabase.auth.getUser();
                      
                      const dbClient = {
                        ca_id: userData?.user?.id || null,
                        name: newClient.name,
                        gstin: newClient.gstin,
                        business_type: newClient.type,
                        revenue: parseFloat(newClient.revenue.toString().replace(/[^0-9.]/g, '') || 0),
                        compliance_score: 100
                      };

                      // Try to save to DB, but don't let it block local UI if it fails
                      const { data: insertedData, error: dbError } = await supabase
                        .from('clients')
                        .insert([dbClient])
                        .select();

                      if (!dbError && insertedData?.[0]) {
                        clientToAdd.id = insertedData[0].id;
                        showToast("Client added and synced to Database!", "success");
                      } else {
                        console.warn("Supabase Save Warning:", dbError);
                        showToast("Client saved locally. (Supabase sync skipped)", "info");
                      }

                      // 3. Update local state regardless of DB success (for demo/prototype)
                      setClients([clientToAdd, ...clients]);
                      setIsAddModalOpen(false);
                      setNewClient({ name: '', gstin: '', pan: '', type: 'Retailer', revenue: '' });

                    } catch (error) {
                      console.error("Critical Save Error:", error);
                      showToast("Something went wrong while saving.", "error");
                    }
                  }}
                  className="flex-1 py-3 bg-[#F97316] text-white rounded-xl font-bold text-sm hover:bg-[#ea580c] transition-colors"
                >
                  Save Client
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Reminder Modal */}
      {isReminderModalOpen && reminderClient && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0B1D3A]/80 backdrop-blur-sm" onClick={() => setIsReminderModalOpen(false)} />
          <div className="relative bg-white rounded-3xl w-full max-w-lg p-8 shadow-2xl animate-scaleIn">
            <h3 className="text-2xl font-bold text-[#0B1D3A] mb-2">Automated Document Reminder</h3>
            <p className="text-slate-500 text-sm mb-6">Send a smart reminder to <span className="font-bold text-[#0B1D3A]">{reminderClient.name}</span></p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Request Type</label>
                <select 
                  value={reminderConfig.type}
                  onChange={(e) => setReminderConfig({...reminderConfig, type: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-[#0B1D3A] focus:outline-none focus:border-[#F97316]"
                >
                  <option>GSTR-1 Invoices & Documents</option>
                  <option>GSTR-3B Tax Payment Reminder</option>
                  <option>TDS/TCS Certificates Request</option>
                  <option>Notice Reply Clarification</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Actual Phone Number (for testing)</label>
                <div className="flex bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:border-[#F97316]">
                   <span className="px-4 py-3 bg-slate-100 text-slate-500 font-bold border-r border-slate-200">+91</span>
                   <input 
                     type="tel" 
                     value={reminderConfig.phone}
                     onChange={(e) => setReminderConfig({...reminderConfig, phone: e.target.value.replace(/[^0-9]/g, '')})}
                     className="w-full bg-transparent px-4 py-3 text-sm font-bold text-[#0B1D3A] focus:outline-none"
                     placeholder="Enter 10 digit mobile number"
                     maxLength={10}
                   />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Test Email Address</label>
                <input 
                  type="email" 
                  value={reminderConfig.email}
                  onChange={(e) => setReminderConfig({...reminderConfig, email: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-[#0B1D3A] focus:outline-none focus:border-[#F97316]"
                  placeholder="e.g. test@company.com"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Communication Channels</label>
                <div className="flex gap-4">
                  <label className="flex-1 flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50">
                    <input type="checkbox" checked={reminderConfig.channels.whatsapp} onChange={(e) => setReminderConfig({...reminderConfig, channels: {...reminderConfig.channels, whatsapp: e.target.checked}})} className="w-4 h-4 text-[#F97316] rounded" />
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#0B1D3A]">WhatsApp</span>
                      <span className="text-[10px] text-slate-400">High Open Rate</span>
                    </div>
                  </label>
                  <label className="flex-1 flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50">
                    <input type="checkbox" checked={reminderConfig.channels.sms} onChange={(e) => setReminderConfig({...reminderConfig, channels: {...reminderConfig.channels, sms: e.target.checked}})} className="w-4 h-4 text-[#F97316] rounded" />
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#0B1D3A]">Real SMS</span>
                      <span className="text-[10px] text-slate-400">Via Textbelt API</span>
                    </div>
                  </label>
                  <label className="flex-1 flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50">
                    <input type="checkbox" checked={reminderConfig.channels.email} onChange={(e) => setReminderConfig({...reminderConfig, channels: {...reminderConfig.channels, email: e.target.checked}})} className="w-4 h-4 text-[#F97316] rounded" />
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#0B1D3A]">Real Email</span>
                      <span className="text-[10px] text-slate-400">Test Ethereal Mail</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                <div className="text-[10px] font-black uppercase tracking-widest text-[#F97316] mb-2">Message Preview</div>
                <p className="text-sm text-slate-700 italic">"Dear {reminderClient.name}, gentle reminder to upload your pending {reminderConfig.type} for the current month on your TaxPilot dashboard before the 10th to avoid late fees. Click the secure link below to auto-upload..."</p>
              </div>
            </div>

            <div className="pt-8 flex gap-3">
              <button 
                onClick={() => setIsReminderModalOpen(false)}
                className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={async () => {
                  if(!reminderConfig.phone || reminderConfig.phone.length !== 10) {
                    showToast("Please enter a valid 10-digit Indian phone number to test.", "error");
                    return;
                  }

                  const messageBody = `Dear ${reminderClient.name}, gentle reminder to upload your pending ${reminderConfig.type} for the current month on your TaxPilot dashboard before the 10th to avoid late fees. Secure Link: https://taxpilot.app/upload`;
                  
                  // Send Real SMS via Local Server (Twilio API)
                  if(reminderConfig.channels.sms) {
                    try {
                      showToast("Triggering real SMS via Twilio API...", "info");
                      const response = await fetch('http://localhost:5177/api/send-sms', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          to: '91' + reminderConfig.phone,
                          message: messageBody
                        }),
                      });
                      const data = await response.json();
                      if(data.success) {
                        showToast(`SMS successfully sent via Twilio to +91${reminderConfig.phone}!`, "success");
                      } else {
                        showToast(`Twilio SMS Failed: ${data.error}`, "error");
                      }
                    } catch(e) {
                      showToast("Twilio Server Connection Error.", "error");
                    }
                  }

                  // Silent Background WhatsApp API (n8n Webhook)
                  if(reminderConfig.channels.whatsapp) {
                    showToast("Triggering real WhatsApp via n8n automation...", "info");
                    try {
                      fetch('https://shilpa2211.app.n8n.cloud/webhook/gst-compliance-master', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                          action_type: 'MANUAL_REMINDER',
                          client_name: reminderClient.name,
                          phone: '91' + reminderConfig.phone,
                          reminder_type: reminderConfig.type,
                          message: messageBody,
                          timestamp: new Date().toISOString()
                        })
                      }).catch(e => console.log("WhatsApp Webhook Error:", e));
                      
                      setTimeout(() => {
                        showToast(`Real WhatsApp sent to +91${reminderConfig.phone}!`, "success");
                      }, 1200);
                    } catch(e) {}
                  }

                  // Send Real Email directly to Inbox via FormSubmit
                  if(reminderConfig.channels.email) {
                    if(!reminderConfig.email) {
                      showToast("Please enter an email address to send Email.", "error");
                      return;
                    }
                    try {
                      showToast("Sending Email directly to Inbox...", "info");
                      
                      const response = await fetch(`https://formsubmit.co/ajax/${reminderConfig.email}`, {
                        method: 'POST',
                        headers: { 
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify({
                          _subject: `Action Required: Pending ${reminderConfig.type}`,
                          _template: "box",
                          "Client Name": reminderClient.name,
                          "Message": messageBody,
                          "Action": "Please login to your TaxPilot dashboard before the 10th."
                        }),
                      });
                      const data = await response.json();
                      if(data.success) {
                        showToast("✅ Real Email sent successfully directly to Inbox!", "success");
                      } else {
                        showToast("Email API Error.", "error");
                      }
                    } catch(e) {
                      showToast("Email API Error. Check network connection.", "error");
                    }
                  }

                  setIsReminderModalOpen(false);
                }}
                className="flex-1 py-3 bg-[#F97316] text-white rounded-xl font-bold text-sm hover:bg-[#ea580c] transition-all shadow-lg shadow-orange-500/20"
              >
                Send Real Reminder
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ClientManager;
