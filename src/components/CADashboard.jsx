import React, { useMemo, useState } from 'react';
import { 
  Users, Download, Plus, Search, Filter, Clock, AlertCircle, TrendingUp
} from 'lucide-react';

const CADashboard = ({ 
  setActivePage, showToast, setShowModal, 
  handleDownload, clients, setClients, 
  caFilter, setCaFilter, setActiveClientContext
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const visibleClients = useMemo(() => {
    return clients.filter((client) => {
      const clientStatus = client.status || client.filingStatus?.gstr1 || 'Pending';
      const filterMatch = caFilter === 'All Clients' || caFilter === 'All' || clientStatus === caFilter;
      const q = searchQuery.trim().toLowerCase();
      const searchMatch = !q || client.name?.toLowerCase().includes(q) || client.gstin?.toLowerCase().includes(q);
      return filterMatch && searchMatch;
    });
  }, [clients, caFilter, searchQuery]);

  const dashboardStats = useMemo(() => {
    const totalClients = clients.length;
    const filingsDue = clients.filter((c) => (c.status || c.filingStatus?.gstr1 || 'Pending') !== 'Filed').length;
    const riskAmount = filingsDue * 4500;
    const onTimeCount = clients.filter((c) => (c.status || c.filingStatus?.gstr1 || 'Pending') === 'Filed').length;
    const onTimeRate = totalClients ? Math.round((onTimeCount / totalClients) * 100) : 0;
    return {
      totalClients,
      filingsDue,
      riskAmount,
      onTimeRate
    };
  }, [clients]);

  return (
    <div className="min-h-screen bg-[#F8F9FC] font-['Plus_Jakarta_Sans'] p-4 md:p-8 overflow-y-auto">
      <header className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6 mb-10">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-[#0B1D3A] tracking-tight">CA Command Center</h1>
          <p className="text-slate-500 mt-1 text-sm md:text-base font-medium">Real-time compliance intelligence across {dashboardStats.totalClients} organizations.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => handleDownload('Clients.csv', 'Name,GSTIN,Status\n' + clients.map(c => `${c.name},${c.gstin},${c.status}`).join('\n'), 'text/csv')}
            className="flex-1 sm:flex-none px-6 py-3 bg-white border border-slate-200 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-all text-sm"
          >
            <Download size={18} /> Export All
          </button>
          <button 
            onClick={() => setShowModal('addClient')}
            className="flex-1 sm:flex-none px-6 py-3 bg-[var(--secondary)] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-lg shadow-orange-500/20 text-sm"
          >
            <Plus size={18} /> Add Client
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[
          { label: 'Total Clients', value: dashboardStats.totalClients, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
          { label: 'Filings Due', value: dashboardStats.filingsDue, icon: Clock, color: 'text-orange-500', bg: 'bg-orange-50' },
          { label: 'Risk Amount', value: `₹${dashboardStats.riskAmount.toLocaleString('en-IN')}`, icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50' },
          { label: 'On-Time Rate', value: `${dashboardStats.onTimeRate}%`, icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-6">
            <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}><stat.icon size={24} /></div>
            <div>
              <div className="text-slate-400 text-xs font-bold uppercase mb-1">{stat.label}</div>
              <div className="text-2xl font-bold text-[#0B1D3A]">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row items-center gap-4">
           <div className="relative flex-1 max-w-md w-full">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
             <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} type="text" placeholder="Search by client..." className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[var(--secondary)]" />
           </div>
           <select 
             value={caFilter}
             onChange={(e) => setCaFilter(e.target.value)}
             className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none"
           >
             <option>All Clients</option>
             <option>Pending</option>
             <option>Overdue</option>
             <option>Filed</option>
           </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[1000px]">
            <thead>
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50">
                <th className="px-6 py-4">Client Name</th>
                <th className="px-6 py-4">GSTIN</th>
                <th className="px-6 py-4">Next Due</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleClients.map((client, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4 font-bold text-[#0B1D3A]">{client.name}</td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-400">{client.gstin}</td>
                  <td className="px-6 py-4 text-sm font-bold">{client.nextDue || '11 May 2026'}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                      (client.status || client.filingStatus?.gstr1) === 'Filed' ? 'bg-green-100 text-green-600' :
                      (client.status || client.filingStatus?.gstr1) === 'Pending' ? 'bg-orange-100 text-orange-600' :
                      'bg-red-100 text-red-600'
                    }`}>
                      {client.status || client.filingStatus?.gstr1 || 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => {
                        setActiveClientContext(client);
                        setActivePage('dashboard');
                        showToast(`Successfully switched to ${client.name} Workspace`, 'success');
                      }}
                      className="px-4 py-2 bg-slate-100 text-[#0B1D3A] rounded-lg font-bold text-xs group-hover:bg-[#0B1D3A] group-hover:text-white transition-all whitespace-nowrap"
                    >
                      View Dashboard
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CADashboard;
