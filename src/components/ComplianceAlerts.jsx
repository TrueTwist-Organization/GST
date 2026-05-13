import React from 'react';
import { AlertTriangle, Bell, CheckCircle, Clock, Info, ShieldAlert } from 'lucide-react';
import { generateComplianceData } from '../utils/complianceEngine';

const ComplianceAlerts = ({ clientData }) => {
  const compliance = generateComplianceData(clientData);

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'critical': return 'bg-red-50 border-red-200 text-red-700';
      case 'high': return 'bg-orange-50 border-orange-200 text-orange-700';
      case 'medium': return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      default: return 'bg-blue-50 border-blue-200 text-blue-700';
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'GST': return <Bell size={16} />;
      case 'TDS': return <Clock size={16} />;
      case 'ITC_MISMATCH': return <AlertTriangle size={16} />;
      case 'CANCELLATION': return <ShieldAlert size={16} />;
      case 'STATUS': return <CheckCircle size={16} />;
      default: return <Info size={16} />;
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Reminders & Risk Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Bell size={18} className="text-[#FF6B00]" />
            Upcoming Reminders
          </h3>
          <div className="space-y-3">
            {compliance.reminders.length > 0 ? compliance.reminders.map((r, i) => (
              <div key={i} className={`p-3 rounded-xl border ${getPriorityColor(r.priority)} flex gap-3 items-start`}>
                <div className="mt-0.5">{getIcon(r.type)}</div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider">{r.title}</div>
                  <div className="text-xs mt-0.5 opacity-90">{r.message}</div>
                </div>
              </div>
            )) : (
              <div className="text-center py-6 text-slate-400 text-xs italic">No pending reminders for today.</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <ShieldAlert size={18} className="text-red-500" />
            Risk Alerts & Mismatches
          </h3>
          <div className="space-y-3">
            {compliance.risk_alerts.length > 0 ? compliance.risk_alerts.map((a, i) => (
              <div key={i} className={`p-3 rounded-xl border ${getPriorityColor(a.severity)} flex gap-3 items-start`}>
                <div className="mt-0.5">{getIcon(a.type)}</div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider">{a.title}</div>
                  <div className="text-xs mt-0.5 opacity-90">{a.message}</div>
                </div>
              </div>
            )) : (
              <div className="text-center py-6 text-green-500 text-xs flex flex-col items-center gap-2 font-medium">
                <CheckCircle size={24} />
                No high-risk compliance issues detected.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notice Response Tracker */}
      {compliance.notices.length > 0 && (
        <div className="bg-[#0B1D3A] rounded-2xl p-5 shadow-xl border border-white/10 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl" />
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2 relative z-10">
            <AlertTriangle size={18} className="text-orange-400" />
            Notice Response Deadlines
          </h3>
          <div className="space-y-3 relative z-10">
            {compliance.notices.map((n, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-3 flex justify-between items-center hover:bg-white/10 transition-all cursor-pointer group">
                <div className="flex gap-3 items-center">
                  <div className="w-8 h-8 bg-orange-500/20 text-orange-400 rounded-lg flex items-center justify-center font-bold text-[10px]">{n.code}</div>
                  <div>
                    <div className="text-xs font-bold">{n.title}</div>
                    <div className="text-[10px] text-slate-400">{n.message}</div>
                  </div>
                </div>
                <div className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${n.urgency === 'Critical' ? 'bg-red-500' : 'bg-orange-500'} group-hover:scale-105 transition-transform`}>
                  {n.urgency}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Compliance Checklist */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
          <CheckCircle size={18} className="text-green-500" />
          Filing Checklist
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {compliance.checklist.map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-300 transition-all cursor-pointer group">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${item.status === 'Filed' ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 group-hover:border-slate-400'}`}>
                {item.status === 'Filed' && <CheckCircle size={12} />}
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-700 leading-tight">{item.task}</div>
                <div className="text-[9px] text-slate-400 mt-0.5 font-medium">{item.status} {item.deadline ? `• Due ${item.deadline}` : ''}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ComplianceAlerts;
