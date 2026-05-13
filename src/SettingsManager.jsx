import React, { useState } from 'react';
import { 
  Settings, User, Shield, Bell, Database, 
  Save, RefreshCw, Eye, EyeOff, Lock, 
  Smartphone, Mail, MessageSquare, Globe, 
  CreditCard, Key, ArrowLeft, FileText,
  Users, Activity, Server, CheckCircle2, AlertTriangle, Clock
} from 'lucide-react';

const SettingsManager = ({ showToast, userProfile, setUserProfile, onBack }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleInputChange = (field, value) => {
    setUserProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      showToast("Settings saved successfully!");
    }, 1500);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'team', label: 'Team & Roles', icon: Users },
    { id: 'gstn', label: 'GSTN Integration', icon: Key },
    { id: 'notifications', label: 'Alerts & Delivery', icon: Bell },
    { id: 'queue', label: 'Background Jobs', icon: Activity },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'billing', label: 'Billing & Plan', icon: CreditCard },
  ];

  return (
    <div className="space-y-8 animate-fadeIn font-['Plus_Jakarta_Sans']">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <h2 className="text-2xl font-bold text-[#0B1D3A]">Settings</h2>
            <p className="text-slate-500 text-sm">Manage your account, firm details, and GSTN connections</p>
          </div>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="px-8 py-2.5 bg-[#0B1D3A] text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg"
        >
          {isSaving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
          Save Changes
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Settings Sidebar */}
        <div className="w-full lg:w-64 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${
                activeTab === tab.id 
                  ? 'bg-[#F97316] text-white shadow-lg shadow-orange-100' 
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm min-h-[500px]">
          {activeTab === 'profile' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="flex items-center gap-6 pb-8 border-b border-slate-100">
                <div className="w-24 h-24 bg-[#0B1D3A] rounded-3xl flex items-center justify-center text-3xl font-bold text-[#F97316] shadow-xl">
                  {userProfile.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0B1D3A]">{userProfile.name}</h3>
                  <p className="text-sm text-slate-500">CA Pro Account | Member since Oct 2025</p>
                  <button className="mt-3 text-xs font-bold text-blue-600 hover:underline">Change Profile Picture</button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Full Name</label>
                  <input 
                    type="text" 
                    value={userProfile.name} 
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-[#F97316] text-sm font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Email Address</label>
                  <input 
                    type="email" 
                    value={userProfile.email} 
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-[#F97316] text-sm font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Firm Name</label>
                  <input 
                    type="text" 
                    value={userProfile.firm} 
                    onChange={(e) => handleInputChange('firm', e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-[#F97316] text-sm font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Phone Number</label>
                  <input 
                    type="tel" 
                    value={userProfile.phone} 
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-[#F97316] text-sm font-bold" 
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gstn' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="p-6 bg-orange-50 border border-orange-100 rounded-2xl flex gap-4">
                <Key className="text-[#F97316] shrink-0" size={24} />
                <div>
                  <h4 className="font-bold text-[#0B1D3A] text-sm">GSP / GSTN API Connection</h4>
                  <p className="text-xs text-slate-500 mt-1">Connect your GSTN account directly to enable one-click filing and real-time notice tracking.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">GSTN Username</label>
                  <input type="text" defaultValue="JD_TAX_2025" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-[#F97316] text-sm font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">API Key / Access Token</label>
                  <div className="relative">
                    <input 
                      type={showApiKey ? "text" : "password"} 
                      defaultValue="tp_sk_live_98h32k9jsd823hjkndf8923h" 
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-[#F97316] text-sm font-mono font-bold" 
                    />
                    <button 
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1D3A]"
                    >
                      {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button className="px-6 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all">Test Connection</button>
                <button className="px-6 py-3 bg-[#F97316] text-white rounded-xl text-xs font-bold hover:scale-105 transition-all">Renew Token</button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h3 className="text-lg font-bold text-[#0B1D3A] mb-4">Communication Channels</h3>
                <div className="space-y-4">
                  {[
                    { id: 'whatsapp_alerts', title: 'WhatsApp Auto-Reminders (CRON)', desc: 'Automatically send background deadline reminders via WhatsApp', icon: MessageSquare, enabled: localStorage.getItem('taxpilot_auto_reminders_enabled') === 'true' },
                    { id: 'email_alerts', title: 'Email Notifications', desc: 'Weekly compliance summary and notice alerts', icon: Mail, enabled: true },
                    { title: 'Browser Push', desc: 'Real-time alerts for incoming notices', icon: Globe, enabled: false },
                    { title: 'SMS Backup', desc: 'Critical alerts when email/whatsapp fails', icon: Smartphone, enabled: true },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 shadow-sm">
                          <item.icon size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-[#0B1D3A] text-sm">{item.title}</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">{item.desc}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          if(item.id === 'whatsapp_alerts') {
                            const isCurrentlyEnabled = localStorage.getItem('taxpilot_auto_reminders_enabled') === 'true';
                            localStorage.setItem('taxpilot_auto_reminders_enabled', !isCurrentlyEnabled);
                            window.dispatchEvent(new Event('storage')); // Force App to re-read
                            showToast(isCurrentlyEnabled ? "Auto-Pilot Daemon Stopped." : "Auto-Pilot Daemon Started! Reminders will now send in the background.", "info");
                          } else {
                            showToast(`${item.title} toggled.`, "info");
                          }
                        }}
                        className={`w-12 h-6 rounded-full relative p-1 transition-colors cursor-pointer ${item.enabled ? 'bg-[#F97316]' : 'bg-slate-300'}`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${item.enabled ? 'translate-x-6' : ''}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#0B1D3A]">Alerts Reliability & Logs</h3>
                    <p className="text-xs text-slate-500">Track delivery status of automated notifications</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => {
                        showToast("Sending Test Desktop & WhatsApp Alert...", "info");
                        
                        // Desktop Notification
                        if ("Notification" in window && Notification.permission === "granted") {
                          new Notification("TaxPilot Test Alert", {
                            body: "This is a real desktop notification from TaxPilot! Auto-Pilot is active.",
                            icon: "/favicon.ico"
                          });
                        } else {
                          showToast("Browser notification permission not granted.", "error");
                        }

                        // WhatsApp Trigger
                        fetch('https://shilpa2211.app.n8n.cloud/webhook/gst-compliance-master', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ 
                            action_type: 'TEST_ALERT',
                            client_name: 'TEST USER',
                            phone: '919586368319',
                            message: 'This is a test WhatsApp alert from TaxPilot System.',
                            timestamp: new Date().toISOString()
                          })
                        }).catch(() => {});

                        setTimeout(() => showToast("Test Alert Triggered!", "success"), 1000);
                      }}
                      className="text-[10px] font-bold text-[#F97316] bg-orange-50 px-4 py-2 rounded-xl hover:bg-[#F97316] hover:text-white transition-all border border-orange-100"
                    >
                      Trigger Test Real Alert
                    </button>
                    <div className="text-[10px] font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                      System Status: 99.9% Uptime
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
                      <tr>
                        <th className="px-4 py-3">Timestamp</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Recipient</th>
                        <th className="px-4 py-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {[
                        { time: '10 mins ago', type: 'WhatsApp', to: '+91 98*** **210', status: 'Delivered', icon: CheckCircle2, color: 'text-green-500' },
                        { time: '1 hour ago', type: 'Email', to: 'client@company.com', status: 'Delivered', icon: CheckCircle2, color: 'text-green-500' },
                        { time: '3 hours ago', type: 'SMS', to: '+91 91*** **800', status: 'Failed', icon: AlertTriangle, color: 'text-red-500' },
                      ].map((log, i) => (
                        <tr key={i} className="hover:bg-slate-50">
                          <td className="px-4 py-3 text-slate-500 text-xs">{log.time}</td>
                          <td className="px-4 py-3 font-bold text-slate-700">{log.type}</td>
                          <td className="px-4 py-3 text-slate-500 font-mono text-xs">{log.to}</td>
                          <td className="px-4 py-3 text-right">
                            <div className={`flex items-center justify-end gap-1.5 text-xs font-bold ${log.color}`}>
                              <log.icon size={14} />
                              {log.status}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'team' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="flex justify-between items-center bg-blue-50 p-6 rounded-2xl border border-blue-100">
                <div>
                  <h4 className="font-bold text-[#0B1D3A]">Team Members</h4>
                  <p className="text-xs text-slate-500 mt-1">Manage access control and role-based permissions</p>
                </div>
                <button className="px-4 py-2 bg-[#0B1D3A] text-white rounded-xl text-xs font-bold hover:scale-105 transition-all">
                  + Invite User
                </button>
              </div>

              <div className="space-y-4">
                {[
                  { name: userProfile.name, email: userProfile.email, role: 'Super Admin', status: 'Active' },
                  { name: 'Rahul Sharma', email: 'rahul@taxpilot.ai', role: 'Editor (Filing)', status: 'Active' },
                  { name: 'Neha Gupta', email: 'neha@taxpilot.ai', role: 'Viewer (Read-only)', status: 'Pending' },
                ].map((user, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-300 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-600">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#0B1D3A] flex items-center gap-2">
                          {user.name}
                          {user.status === 'Pending' && <span className="text-[9px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full uppercase">Pending</span>}
                        </div>
                        <div className="text-[10px] text-slate-400">{user.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <select defaultValue={user.role} className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold outline-none focus:border-[#F97316]">
                        <option>Super Admin</option>
                        <option>Editor (Filing)</option>
                        <option>Viewer (Read-only)</option>
                      </select>
                      <button className="text-slate-400 hover:text-red-500 transition-colors">
                        <AlertTriangle size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'queue' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="p-6 bg-slate-800 text-white rounded-2xl flex items-center justify-between shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-orange-400">
                    <Server size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Backend Worker Queue</h4>
                    <p className="text-xs text-slate-400 mt-1">Real-time status of heavy background processes (Filing, Bulk extraction, Portal Sync)</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-green-400">Online</div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Worker Node #1</div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#0B1D3A] ml-1">Active & Pending Jobs</h3>
                {[
                  { title: 'GSTR-1 Bulk JSON Push (Aakash Textiles)', progress: 100, status: 'Completed', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500' },
                  { title: 'GSTR-2B Fetch & Auto-Reconciliation', progress: 45, status: 'Processing...', icon: RefreshCw, color: 'text-[#F97316]', bg: 'bg-[#F97316]', spin: true },
                  { title: 'AI Invoice Extraction (142 Files)', progress: 0, status: 'Queued', icon: Clock, color: 'text-slate-400', bg: 'bg-slate-300' },
                ].map((job, i) => (
                  <div key={i} className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-3">
                        <job.icon size={18} className={`${job.color} ${job.spin ? 'animate-spin' : ''}`} />
                        <span className="font-bold text-sm text-[#0B1D3A]">{job.title}</span>
                      </div>
                      <span className={`text-xs font-bold ${job.color}`}>{job.status}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div className={`h-full ${job.bg} transition-all duration-1000 ease-in-out`} style={{ width: `${job.progress}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-8 animate-fadeIn">
               <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Current Password</label>
                  <input type="password" placeholder="••••••••" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-[#F97316]" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">New Password</label>
                  <input type="password" placeholder="Min 8 characters" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-[#F97316]" />
                </div>
              </div>
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div className="flex gap-4">
                  <Lock className="text-blue-500" />
                  <div>
                    <h4 className="font-bold text-[#0B1D3A] text-sm">Two-Factor Authentication</h4>
                    <p className="text-xs text-slate-500">Secure your account with TOTP (Google Authenticator)</p>
                  </div>
                </div>
                <button className="px-4 py-2 bg-[#0B1D3A] text-white rounded-lg text-xs font-bold">Enable</button>
              </div>
            </div>
          )}

          {activeTab === 'billing' && (
            <div className="space-y-8 animate-fadeIn">
               <div className="p-8 bg-[#0B1D3A] rounded-3xl text-white relative overflow-hidden">
                 <div className="relative z-10">
                   <h4 className="text-orange-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Current Plan</h4>
                   <h3 className="text-3xl font-bold mb-4">CA Pro Yearly</h3>
                   <div className="flex items-center gap-4 text-sm text-slate-400">
                     <span>Next Renewal: 15 Oct 2026</span>
                     <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                     <span className="text-green-500 font-bold">Active</span>
                   </div>
                 </div>
                 <div className="absolute top-0 right-0 p-8">
                   <CreditCard size={64} className="opacity-10 rotate-12" />
                 </div>
               </div>
               
               <div className="space-y-4">
                 <h4 className="font-bold text-[#0B1D3A] mb-4">Recent Invoices</h4>
                 {[
                   { id: 'INV-TP-9082', date: '15 Oct 2025', amount: '₹39,999' },
                   { id: 'INV-TP-4122', date: '15 Oct 2024', amount: '₹39,999' },
                 ].map((inv, i) => (
                   <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                     <div className="flex items-center gap-3">
                       <FileText size={18} className="text-slate-400" />
                       <div>
                         <div className="text-sm font-bold text-[#0B1D3A]">{inv.id}</div>
                         <div className="text-[10px] text-slate-400">{inv.date}</div>
                       </div>
                     </div>
                     <div className="font-bold text-sm">{inv.amount}</div>
                   </div>
                 ))}
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsManager;
