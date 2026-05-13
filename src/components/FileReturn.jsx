import React, { useState } from 'react';
import { 
  ChevronRight, CheckCircle2, AlertCircle, AlertTriangle, 
  Download, FileText, Upload, Database, ArrowRight,
  ShieldCheck, Smartphone, Check
} from 'lucide-react';

const FileReturn = ({ onBack, showToast, handleDownload }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedReturn, setSelectedReturn] = useState('GSTR-1');
  const [isSuccess, setIsSuccess] = useState(false);

  const steps = [
    "Select Return",
    "Review Data",
    "Validate",
    "Preview",
    "File"
  ];

  const returnTypes = [
    { id: 'GSTR-1', title: 'GSTR-1', desc: 'Outward supplies (Sales)', color: 'blue' },
    { id: 'GSTR-3B', title: 'GSTR-3B', desc: 'Summary return & tax payment', color: 'orange' },
    { id: 'GSTR-9', title: 'GSTR-9', desc: 'Annual return', color: 'green' },
  ];

  const handleDownloadJSON = () => {
    const mockData = {
      arn: "AA270526001245P",
      return_type: selectedReturn,
      status: "FILED",
      timestamp: new Date().toISOString(),
      data: {
        total_sales: "₹16,95,000",
        total_tax: "₹3,05,100"
      }
    };
    handleDownload(`filed_return_${selectedReturn.toLowerCase()}.json`, JSON.stringify(mockData, null, 2));
    showToast("JSON Data Downloaded Successfully!");
  };

  const handleDownloadPDF = () => {
    showToast("Preparing Acknowledgement PDF...", "info");
    setTimeout(() => {
      handleDownload(`acknowledgement_${selectedReturn.toLowerCase()}.pdf`, "Mock PDF Content - TaxPilot Acknowledgement", "application/pdf");
      showToast("Acknowledgement PDF Downloaded!");
    }, 1500);
  };

  const renderStepHeader = () => (
    <div className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowRight className="rotate-180 text-slate-500" size={20} />
          </button>
          <h1 className="text-xl font-bold text-[#0B1D3A]">File New Return</h1>
        </div>
        <div className="flex items-center gap-2">
          {steps.map((step, i) => (
            <React.Fragment key={i}>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${currentStep > i + 1 ? 'bg-green-500 text-white' : currentStep === i + 1 ? 'bg-[#FF6B00] text-white shadow-lg shadow-orange-500/20' : 'bg-slate-100 text-slate-400'}`}>
                  {currentStep > i + 1 ? <Check size={14} /> : i + 1}
                </div>
                <span className={`text-sm font-semibold hidden md:block ${currentStep === i + 1 ? 'text-[#0B1D3A]' : 'text-slate-400'}`}>{step}</span>
              </div>
              {i < steps.length - 1 && <ChevronRight size={16} className="text-slate-300 mx-2" />}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSelectReturn = () => (
    <div className="space-y-8 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {returnTypes.map((type) => (
          <button 
            key={type.id}
            onClick={() => setSelectedReturn(type.id)}
            className={`p-6 rounded-2xl border-2 text-left transition-all ${selectedReturn === type.id ? 'border-[#FF6B00] bg-orange-50/50 shadow-md' : 'border-slate-100 bg-white hover:border-slate-200'}`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${selectedReturn === type.id ? 'bg-[#FF6B00] text-white' : 'bg-slate-100 text-slate-500'}`}>
              <FileText size={24} />
            </div>
            <h3 className="text-lg font-bold text-[#0B1D3A] mb-1">{type.title}</h3>
            <p className="text-sm text-slate-500 font-medium">{type.desc}</p>
          </button>
        ))}
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-slate-400">Select GSTIN</label>
          <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-[#0B1D3A] focus:outline-none focus:border-[#FF6B00]">
            <option>27AAAAA0000A1Z5 - TechFlow</option>
            <option>27BBBBB1111B2Z6 - CloudWorks</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-slate-400">Financial Year</label>
          <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-[#0B1D3A] focus:outline-none focus:border-[#FF6B00]">
            <option>2025-26</option>
            <option>2024-25</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-slate-400">Filing Month</label>
          <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-[#0B1D3A] focus:outline-none focus:border-[#FF6B00]">
            <option>April 2026</option>
            <option>March 2026</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={() => setCurrentStep(2)} className="px-10 py-4 bg-[#FF6B00] text-white rounded-2xl font-black shadow-lg shadow-orange-500/30 flex items-center gap-3 hover:scale-105 active:scale-95 transition-all">
          Continue <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );

  const renderReviewData = () => (
    <div className="space-y-8 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-50 text-blue-500 rounded-xl"><Database size={24} /></div>
            <h4 className="font-bold text-[#0B1D3A]">Invoices Module</h4>
          </div>
          <p className="text-sm text-slate-500 mb-4">Directly pulled from your internal sales records.</p>
          <div className="text-2xl font-black text-[#0B1D3A]">142 Invoices</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-50 text-green-500 rounded-xl"><Download size={24} /></div>
            <h4 className="font-bold text-[#0B1D3A]">GSTR-2B Sync</h4>
          </div>
          <p className="text-sm text-slate-500 mb-4">Automated reconciliation with portal data.</p>
          <div className="text-2xl font-black text-[#0B1D3A]">₹1,24,500 ITC</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 border-dashed flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-50 transition-colors">
          <Upload className="text-slate-300 mb-2" size={32} />
          <p className="text-sm font-bold text-slate-500">Upload Excel / JSON</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <h3 className="font-black text-[#0B1D3A] mb-6 flex items-center gap-2">Data Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
          <div><div className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Total Sales</div><div className="text-2xl font-black text-[#0B1D3A]">142 Invoices</div></div>
          <div><div className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Total Purchases</div><div className="text-2xl font-black text-[#0B1D3A]">96 Invoices</div></div>
          <div><div className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">ITC Matched</div><div className="text-2xl font-black text-green-500">₹1,24,500</div></div>
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={() => setCurrentStep(1)} className="px-8 py-4 border border-slate-200 text-slate-500 rounded-2xl font-bold hover:bg-slate-50 transition-all">Back</button>
        <button onClick={() => setCurrentStep(3)} className="px-10 py-4 bg-[#FF6B00] text-white rounded-2xl font-black shadow-lg shadow-orange-500/30 flex items-center gap-3 hover:scale-105 active:scale-95 transition-all">
          Review Data <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );

  const renderValidate = () => (
    <div className="space-y-8 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <AlertCircle className="text-red-500" size={20} />
            <h3 className="font-black text-[#0B1D3A]">Errors Found (7)</h3>
          </div>
          <div className="space-y-4">
            {[
              { title: 'Invalid GSTIN', count: 2, color: 'red' },
              { title: 'Tax Mismatch', count: 1, color: 'red' },
              { title: 'Missing HSN', count: 4, color: 'red' },
            ].map((err, i) => (
              <div key={i} className="flex justify-between items-center p-4 bg-red-50 rounded-xl border border-red-100">
                <span className="font-bold text-red-900">{err.title}</span>
                <span className="bg-red-500 text-white text-xs font-black px-2 py-1 rounded-lg">{err.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <AlertTriangle className="text-yellow-500" size={20} />
            <h3 className="font-black text-[#0B1D3A]">Warnings (2)</h3>
          </div>
          <div className="space-y-4">
            {[
              { title: 'ITC mismatch with 2B', amount: '₹12,500', color: 'yellow' },
              { title: 'Duplicate invoice detected', amount: 'INV-04', color: 'yellow' },
            ].map((warn, i) => (
              <div key={i} className="flex justify-between items-center p-4 bg-yellow-50 rounded-xl border border-yellow-100">
                <span className="font-bold text-yellow-900">{warn.title}</span>
                <span className="text-yellow-700 font-black text-sm">{warn.amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center bg-[#0B1D3A] p-6 rounded-2xl text-white">
        <p className="font-medium text-slate-300">Errors must be resolved before proceeding to filing.</p>
        <button className="px-6 py-2 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20">Fix Issues</button>
      </div>

      <div className="flex justify-between">
        <button onClick={() => setCurrentStep(2)} className="px-8 py-4 border border-slate-200 text-slate-500 rounded-2xl font-bold hover:bg-slate-50 transition-all">Back</button>
        <button onClick={() => setCurrentStep(4)} className="px-10 py-4 bg-[#FF6B00] text-white rounded-2xl font-black shadow-lg shadow-orange-500/30 flex items-center gap-3 hover:scale-105 active:scale-95 transition-all">
          Proceed to Preview <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );

  const renderPreview = () => (
    <div className="space-y-8 animate-fadeIn">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-8 py-4 border-b border-slate-100 flex gap-8">
          {selectedReturn === 'GSTR-1' ? (
            ['B2B', 'B2C', 'HSN Summary'].map(tab => (
              <button key={tab} className={`text-sm font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${tab === 'B2B' ? 'border-[#FF6B00] text-[#FF6B00]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>{tab}</button>
            ))
          ) : (
            ['Output Tax', 'ITC', 'Cash Payable'].map(tab => (
              <button key={tab} className={`text-sm font-black uppercase tracking-widest pb-2 border-b-2 transition-all ${tab === 'Output Tax' ? 'border-[#FF6B00] text-[#FF6B00]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>{tab}</button>
            ))
          )}
        </div>
        <div className="p-8">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="pb-4 font-black text-xs text-slate-400 uppercase tracking-widest">Section</th>
                <th className="pb-4 font-black text-xs text-slate-400 uppercase tracking-widest text-right">Taxable Value</th>
                <th className="pb-4 font-black text-xs text-slate-400 uppercase tracking-widest text-right">IGST</th>
                <th className="pb-4 font-black text-xs text-slate-400 uppercase tracking-widest text-right">CGST</th>
                <th className="pb-4 font-black text-xs text-slate-400 uppercase tracking-widest text-right">SGST</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {[
                { label: 'Outward Taxable Supplies (B2B)', val: '₹12,45,000', i: '₹2,24,100', c: '₹0', s: '₹0' },
                { label: 'Outward Taxable Supplies (B2C)', val: '₹4,50,000', i: '₹81,000', c: '₹0', s: '₹0' },
                { label: 'Zero Rated Supplies', val: '₹2,00,000', i: '₹0', c: '₹0', s: '₹0' },
              ].map((row, i) => (
                <tr key={i} className="group hover:bg-slate-50 transition-colors">
                  <td className="py-4 font-bold text-[#0B1D3A]">{row.label}</td>
                  <td className="py-4 font-bold text-[#0B1D3A] text-right">{row.val}</td>
                  <td className="py-4 font-bold text-[#0B1D3A] text-right">{row.i}</td>
                  <td className="py-4 font-bold text-[#0B1D3A] text-right">{row.c}</td>
                  <td className="py-4 font-bold text-[#0B1D3A] text-right">{row.s}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-orange-50 p-8 rounded-3xl border border-orange-100 flex flex-col md:flex-row justify-between items-center gap-8">
        <div>
          <h3 className="text-xl font-black text-[#0B1D3A] mb-2">Tax Liability Summary</h3>
          <p className="text-slate-500 font-medium">Final calculated tax based on your data review.</p>
        </div>
        <div className="flex gap-12 text-center">
          <div><div className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Output Tax</div><div className="text-2xl font-black text-[#0B1D3A]">₹2,10,000</div></div>
          <div><div className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">ITC</div><div className="text-2xl font-black text-[#0B1D3A]">₹1,24,500</div></div>
          <div className="p-3 bg-white rounded-2xl shadow-sm border border-orange-200">
            <div className="text-orange-500 text-xs font-black uppercase tracking-widest mb-1">Cash Payable</div>
            <div className="text-2xl font-black text-[#FF6B00]">₹85,500</div>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={() => setCurrentStep(3)} className="px-8 py-4 border border-slate-200 text-slate-500 rounded-2xl font-bold hover:bg-slate-50 transition-all">Back</button>
        <button onClick={() => setCurrentStep(5)} className="px-10 py-4 bg-[#FF6B00] text-white rounded-2xl font-black shadow-lg shadow-orange-500/30 flex items-center gap-3 hover:scale-105 active:scale-95 transition-all">
          Proceed to File <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );

  const renderFile = () => (
    <div className="max-w-3xl mx-auto space-y-8 animate-fadeIn">
      {isSuccess ? (
        <div className="bg-white p-12 rounded-[3rem] border border-green-100 shadow-2xl text-center space-y-8">
          <div className="w-24 h-24 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto shadow-xl shadow-green-500/30">
            <CheckCircle2 size={48} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-[#0B1D3A] mb-2">Filed Successfully ✅</h2>
            <p className="text-slate-500 font-bold">Your return has been processed and successfully filed with the GSTN portal.</p>
          </div>
          
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
            <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">ARN Number</div>
            <div className="text-xl font-mono font-black text-[#0B1D3A]">AA270526001245P</div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={handleDownloadJSON}
              className="p-4 bg-white border border-slate-200 rounded-2xl flex flex-col items-center gap-2 hover:bg-slate-50 hover:border-[#FF6B00]/30 hover:scale-[1.02] active:scale-95 transition-all group"
            >
              <Download size={24} className="text-[#FF6B00] group-hover:bounce" />
              <span className="text-xs font-black text-[#0B1D3A]">Filed JSON</span>
            </button>
            <button 
              onClick={handleDownloadPDF}
              className="p-4 bg-white border border-slate-200 rounded-2xl flex flex-col items-center gap-2 hover:bg-slate-50 hover:border-blue-500/30 hover:scale-[1.02] active:scale-95 transition-all group"
            >
              <FileText size={24} className="text-blue-500" />
              <span className="text-xs font-black text-[#0B1D3A]">Acknowledgement PDF</span>
            </button>
          </div>

          <button onClick={onBack} className="w-full py-5 bg-[#0B1D3A] text-white rounded-2xl font-black hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-[#0B1D3A]/20">Return to Dashboard</button>
        </div>
      ) : (
        <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-xl space-y-10">
          <div className="text-center">
            <h3 className="text-2xl font-black text-[#0B1D3A] mb-4">Authentication</h3>
            <p className="text-slate-500 font-medium">Select a method to authenticate and sign your return.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button className="p-8 rounded-2xl border-2 border-slate-100 hover:border-[#FF6B00] hover:bg-orange-50 transition-all flex flex-col items-center text-center gap-4 group">
              <div className="p-4 bg-slate-100 rounded-2xl group-hover:bg-[#FF6B00] group-hover:text-white transition-all"><ShieldCheck size={32} /></div>
              <div>
                <h4 className="font-black text-[#0B1D3A]">File using DSC</h4>
                <p className="text-xs text-slate-500 font-bold mt-1">Digital Signature Certificate</p>
              </div>
            </button>
            <button className="p-8 rounded-2xl border-2 border-[#FF6B00] bg-orange-50 transition-all flex flex-col items-center text-center gap-4 group">
              <div className="p-4 bg-[#FF6B00] text-white rounded-2xl"><Smartphone size={32} /></div>
              <div>
                <h4 className="font-black text-[#0B1D3A]">File using EVC</h4>
                <p className="text-xs text-slate-500 font-bold mt-1">OTP based Authentication</p>
              </div>
            </button>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center"><span className="text-slate-500 font-bold">Total Cash Payable</span><span className="text-2xl font-black text-[#0B1D3A]">₹85,500</span></div>
            <div className="h-px bg-slate-200 w-full" />
            <div className="flex items-center gap-3"><CheckCircle2 className="text-green-500" size={18} /><span className="text-sm font-bold text-slate-600">All data validated & verified</span></div>
          </div>

          <button onClick={() => setIsSuccess(true)} className="w-full py-6 bg-[#FF6B00] text-white rounded-[2rem] font-black text-xl hover:scale-[1.02] active:scale-95 transition-all shadow-[0_20px_50px_rgba(255,107,0,0.3)]">File Return Now</button>
          
          <button onClick={() => setCurrentStep(4)} className="w-full text-slate-400 font-bold hover:text-slate-600 transition-colors">Back to Preview</button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FC] font-['Plus_Jakarta_Sans'] pb-20 overflow-y-auto">
      {renderStepHeader()}
      <div className="max-w-5xl mx-auto px-6 py-12">
        {currentStep === 1 && renderSelectReturn()}
        {currentStep === 2 && renderReviewData()}
        {currentStep === 3 && renderValidate()}
        {currentStep === 4 && renderPreview()}
        {currentStep === 5 && renderFile()}
      </div>
    </div>
  );
};

export default FileReturn;
