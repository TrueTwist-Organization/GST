import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, X, Sparkles, ArrowRight, Upload, ShieldCheck, 
  AlertCircle, AlertTriangle, Clock, Check, Play,
  Link2, CheckCircle2, Bell, Database, Globe, ChevronDown
} from 'lucide-react';


import ThreeMeshBackground from './ThreeMeshBackground';
import DeadlineTicker from './DeadlineTicker';

const FadeIn = ({ children, delay = 0, className = "" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div 
      ref={ref}
      className={`will-change-transform transition-all duration-[800ms] cubic-bezier(0.34, 1.56, 0.64, 1) ${isVisible ? 'opacity-100 translate-y-0 rotate-0 scale-100' : 'opacity-0 translate-y-[100px] rotate-X-12 scale-90'} ${className}`}
      style={{ transitionDelay: `${delay}ms`, perspective: '1000px', transformStyle: 'preserve-3d' }}
    >
      {children}
    </div>
  );
};

const SectionHeading = ({ title, subtext, className = "" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const words = title.split(' ');

  return (
    <div ref={ref} className={`text-center mb-16 relative ${className}`}>
      <h2 className="text-2xl md:text-5xl font-black mb-4 text-white tracking-tight flex flex-wrap justify-center gap-x-2">
        {words.map((word, i) => (
          <span key={i} className="overflow-hidden inline-block">
            <span 
              className={`inline-block transition-transform duration-[400ms] ease-out ${isVisible ? 'translate-y-0' : 'translate-y-full'}`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              {word}
            </span>
          </span>
        ))}
      </h2>
      <div className={`w-16 md:w-20 h-1 md:h-1.5 bg-[var(--primary)] mx-auto rounded-full transition-all duration-[400ms] ease-out origin-left ${isVisible ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`} style={{ transitionDelay: `${words.length * 100}ms` }} />
      {subtext && (
        <p className={`mt-4 md:mt-6 text-slate-400 text-sm md:text-lg px-4 transition-opacity duration-[400ms] ${isVisible ? 'opacity-100' : 'opacity-0'}`} style={{ transitionDelay: `${words.length * 100 + 300}ms` }}>
          {subtext}
        </p>
      )}
    </div>
  );
};

const Button = ({ children, className = "", onClick }) => {
  return (
    <button onClick={onClick} className={`relative overflow-hidden group px-6 py-2.5 rounded-full font-black text-sm transition-all bg-white/5 border border-white/10 text-white hover:border-[var(--primary)]/50 ${className}`}>
      <span className="absolute inset-0 w-0 bg-[var(--primary)] transition-all duration-[400ms] ease-out group-hover:w-full z-0" />
      <span className="relative z-10 transition-colors duration-[300ms]">{children}</span>
    </button>
  );
};


const FlipStat = ({ value, label, prefix = "", suffix = "", delay = 0 }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    let current = 0;
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    const stepTime = duration / steps;

    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        current += increment;
        if (current >= value) {
          setDisplayValue(value);
          clearInterval(interval);
        } else {
          setDisplayValue(value % 1 !== 0 ? current.toFixed(1) : Math.floor(current));
          setIsFlipping(true);
          setTimeout(() => setIsFlipping(false), 50);
        }
      }, stepTime);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(timer);
  }, [isVisible, value, delay]);

  return (
    <div ref={ref}>
      <div className={`bg-[#0F172A] p-8 rounded-2xl border border-white/5 hover:border-[var(--primary)]/50 transition-all duration-300 hover:-translate-y-1 flex flex-col items-center justify-center`}>
        <div className="relative mb-4 flex items-center justify-center scale-110">
          <div className="text-4xl md:text-5xl font-black text-white flex items-center gap-1 font-mono tracking-tighter">
            <span className="text-[var(--primary)]">{prefix}</span>
            <div className="relative inline-block h-16 w-max overflow-hidden">
              <div className={`transition-transform duration-[400ms] ease-out ${isFlipping ? 'scale-110' : 'scale-100'}`}>
                {displayValue.toLocaleString('en-IN')}
              </div>
            </div>
            <span className="text-[var(--primary)]">{suffix}</span>
          </div>
        </div>
        <div className="text-[12px] text-slate-400 font-black uppercase tracking-[0.2em] text-center">{label}</div>
      </div>
    </div>
  );
};


const CircularProgress = ({ targetValue = 65, label = "businesses" }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);
  const circumference = 251;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    let startTime = null;
    const duration = 1500;
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easedProgress * targetValue));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isVisible, targetValue]);

  return (
    <div ref={ref} className="flex justify-center mb-10 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140px] h-[140px] bg-[var(--primary)]/[0.04] rounded-full blur-2xl pointer-events-none" />
      <div className={`relative rounded-full flex items-center justify-center`}>
        <svg width="120" height="120" viewBox="0 0 100 100" className="relative z-10">
          <circle cx="50" cy="50" r="40" fill="none" stroke="#f3f4f6" strokeWidth="8" strokeOpacity="0.05" />
          <circle 
            cx="50" cy="50" r="40" fill="none" stroke="var(--primary)" strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={isVisible ? circumference - (circumference * targetValue / 100) : circumference}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
            className="transition-all duration-[1000ms] ease-out"
          />
          <text x="50" y="46" textAnchor="middle" fontSize="22" fontWeight="900" fill="var(--primary)">{count}%</text>
          <text x="50" y="62" textAnchor="middle" fontSize="9" fill="#9ca3af" fontWeight="700" className="uppercase tracking-widest">{label}</text>
        </svg>
      </div>
    </div>
  );
};


const StackedInvoiceUpload = ({ onUpload }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const handleFileChange = (e) => {
    setIsFlying(true);
    setTimeout(() => {
      setIsFlying(false);
      onUpload(e);
    }, 800);
  };
  return (
    <div className="relative py-12 flex items-center justify-center" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      <input type="file" id="invoice-upload-3d-landing" className="hidden" onChange={handleFileChange} accept=".pdf,.png,.jpg,.jpeg,.csv" />
      <div className="relative w-48 h-64 transition-all duration-700 cursor-pointer" style={{ perspective: '800px', transformStyle: 'preserve-3d' }} onClick={() => document.getElementById('invoice-upload-3d-landing').click()}>
        <div className={`absolute inset-0 bg-white border border-slate-200 rounded-xl shadow-2xl z-[50] transition-all duration-700 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] ${isFlying ? 'translate-y-0 opacity-100 rotate-0 scale-100' : '-translate-y-[200%] opacity-0 -rotate-12 scale-50'}`}>
          <div className="p-4 border-b border-slate-100 flex justify-between items-center"><div className="w-8 h-2 bg-slate-100 rounded" /><div className="w-2 h-2 rounded-full bg-blue-500" /></div>
          <div className="p-4 space-y-2"><div className="w-full h-2 bg-slate-50 rounded" /><div className="w-2/3 h-2 bg-slate-50 rounded" /><div className="w-full h-8 bg-slate-50 rounded mt-4" /></div>
        </div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="absolute inset-0 bg-white border border-slate-200 rounded-xl shadow-xl transition-all duration-500 flex flex-col" style={{ transform: `rotateX(20deg) rotateY(-15deg) translateZ(${-i * 15}px) translateX(${isHovered ? (i - 2) * 50 : i * 8}px) translateY(${isHovered ? (i - 2) * 10 : i * 8}px) scale(${1 - (i * 0.05)})`, opacity: 1 - (i * 0.15), zIndex: 10 - i }}>
            <div className="p-3 border-b border-slate-50 flex justify-between items-center"><div className="w-6 h-1.5 bg-slate-100 rounded" /><div className="w-1.5 h-1.5 rounded-full bg-slate-200" /></div>
            <div className="p-3 flex-1 flex flex-col justify-center gap-2">
              <div className="w-full h-1 bg-slate-50 rounded" /><div className="w-3/4 h-1 bg-slate-50 rounded" />
              {i === 0 && <div className="mt-4 flex flex-col items-center gap-2"><Upload size={24} className="text-[var(--secondary)] animate-bounce" /><span className="text-[10px] font-bold text-slate-400">UPLOAD INVOICE</span></div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const HeroTextReveal = ({ children, delay = 0, className = "" }) => {
  const isString = typeof children === 'string';
  const words = isString ? children.split(' ') : [children];
  
  return (
    <span className={`flex flex-wrap justify-center lg:justify-start gap-y-1 sm:gap-y-2 ${className}`}>
      {words.map((word, i) => (
        <span key={i} className="inline-block mr-[0.15em] py-1 -my-1">
          <span 
            className="inline-block animate-[reveal_1s_cubic-bezier(0.16,1,0.3,1)_forwards]"
            style={{ 
              animationDelay: `${delay + (i * 80)}ms`, 
              transform: 'translateY(110%)',
              opacity: 0
            }}
          >
            <span 
              className="inline-block"
              style={{ 
                animation: `float 3s ease-in-out infinite, textGlow 4s ease-in-out infinite`,
                animationDelay: `${(i * 150)}ms, ${(i * 100)}ms` 
              }}
            >
              {word}
            </span>
          </span>
        </span>
      ))}
    </span>
  );
};



const TiltCard = ({ children, className }) => {
  const [style, setStyle] = useState({
    transform: `perspective(1200px) rotateX(5deg) rotateY(-5deg) scale3d(1, 1, 1)`,
    transition: 'transform 1s cubic-bezier(0.23, 1, 0.32, 1)'
  });
  const cardRef = useRef(null);

  useEffect(() => {
    // Flatten the card on mobile for better readability and performance
    if (window.innerWidth < 1024) {
      setStyle({ transform: 'none', transition: 'none' });
    }
  }, []);

  const handleMouseMove = (e) => {
    if (!cardRef.current || window.innerWidth < 1024) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    const y = (e.clientY - top) / height;
    
    // Smooth tilt effect
    const rotateY = (x - 0.5) * 20 - 5; 
    const rotateX = (y - 0.5) * -20 + 5;

    setStyle({
      transform: `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: 'all 0.1s ease'
    });
  };

  const handleMouseLeave = () => {
    if (window.innerWidth < 1024) return;
    setStyle({
      transform: `perspective(1200px) rotateX(5deg) rotateY(-5deg) scale3d(1, 1, 1)`,
      transition: 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)'
    });
  };

  return (
    <div 
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{ ...style, transformStyle: window.innerWidth < 1024 ? 'flat' : 'preserve-3d' }}
    >
      {children}
    </div>
  );
};

const Hover3DCard = ({ children, className = "" }) => {
  const [style, setStyle] = useState({
    transform: `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
    transition: 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)'
  });
  const cardRef = useRef(null);

  useEffect(() => {
    if (window.innerWidth < 768) {
      setStyle({ transform: 'none', transition: 'none' });
    }
  }, []);

  const handleMouseMove = (e) => {
    if (!cardRef.current || window.innerWidth < 768) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    const y = (e.clientY - top) / height;
    
    const rotateY = (x - 0.5) * 25; 
    const rotateX = (y - 0.5) * -25;

    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: 'all 0.1s ease'
    });
  };

  const handleMouseLeave = () => {
    if (window.innerWidth < 768) return;
    setStyle({
      transform: `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
      transition: 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)'
    });
  };

  return (
    <div 
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{ ...style, transformStyle: window.innerWidth < 768 ? 'flat' : 'preserve-3d' }}
    >
      {children}
    </div>
  );
};

const LandingPage = ({ setActivePage, isAuthenticated, scrolled, isMobileMenuOpen, setIsMobileMenuOpen, activeTab, setActiveTab, billingCycle, setBillingCycle, openFaq, setOpenFaq, faqs, handleFileUpload }) => {
  const isMobile = window.innerWidth < 768;

  return (
    <div className="bg-[#0A0F1E] font-['Plus_Jakarta_Sans'] text-white selection:bg-[var(--primary)] selection:text-white relative overflow-hidden">
      {/* GLOBAL 3D BACKGROUND */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
        <ThreeMeshBackground />
      </div>

      <DeadlineTicker />
      <nav className={`fixed w-full z-[100] transition-all duration-500 ${scrolled ? 'bg-[#0A0F1E]/80 backdrop-blur-xl border-b border-white/5 py-3 sm:py-4 top-0' : 'bg-transparent py-4 sm:py-6 top-0 sm:top-12'}`}>


        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setActivePage('landing')}>
            <div className="bg-[var(--primary)] w-10 h-10 rounded-xl flex items-center justify-center font-['Playfair_Display'] text-white text-2xl font-bold group-hover:rotate-[360deg] transition-transform duration-700 shadow-lg shadow-orange-600/20">T</div>
            <span className="font-['Playfair_Display'] text-2xl font-bold tracking-tight">TaxPilot</span>
          </div>
          <div className="hidden lg:flex items-center gap-10">
            <button onClick={() => setActivePage('dashboard')} className="px-6 py-2.5 bg-white text-[#0A0F1E] rounded-full text-sm font-black hover:bg-[var(--primary)] hover:text-white transition-all shadow-xl active:scale-95">
              {isAuthenticated ? 'Go to Dashboard' : 'Sign In'}
            </button>
          </div>
          <button className="lg:hidden text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[72px] bg-[#0A0F1E]/95 backdrop-blur-2xl z-[90] animate-fadeIn p-6 flex flex-col gap-8">
          <div className="flex flex-col gap-4 pt-6 border-t border-white/10">
            <button onClick={() => { setActivePage('dashboard'); setIsMobileMenuOpen(false); }} className="w-full py-4 border border-white/20 rounded-xl font-bold text-white">
              {isAuthenticated ? 'Go to Dashboard' : 'Login'}
            </button>
            {!isAuthenticated && (
              <button onClick={() => { setActivePage('dashboard'); setIsMobileMenuOpen(false); }} className="w-full py-4 bg-[var(--primary)] text-white rounded-xl font-bold shadow-lg shadow-orange-600/30">Start Free Trial</button>
            )}
          </div>
        </div>
      )}

      <section className="relative pt-24 sm:pt-32 lg:pt-48 pb-20 lg:pb-32 px-4 sm:px-6 overflow-hidden min-h-[100dvh] lg:min-h-[800px] flex items-center">
        {/* Local background removed to use global fixed one */}
        <div className="absolute top-1/4 -right-20 w-[300px] lg:w-[600px] h-[300px] lg:h-[600px] bg-orange-600/10 rounded-full blur-[100px] lg:blur-[150px] animate-pulse pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-[300px] lg:w-[500px] h-[300px] lg:h-[500px] bg-blue-600/5 rounded-full blur-[100px] lg:blur-[150px] pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-2 gap-12 lg:gap-12 items-center">
          <div className="text-center lg:text-left relative z-10 mt-10 lg:mt-0 w-full max-w-full">
            <div className="inline-flex items-center justify-center max-w-full gap-2 px-3 lg:px-4 py-1.5 lg:py-2 rounded-full bg-orange-500/10 border border-orange-500/20 text-[var(--primary)] text-[10px] font-black uppercase tracking-wider lg:tracking-[0.2em] mb-6 lg:mb-8 animate-bounce">
              <Sparkles size={14} className="shrink-0" /> <span className="truncate">Next-Gen Tax Intelligence</span>
            </div>
            <h1 className="text-[28px] sm:text-5xl md:text-6xl lg:text-8xl font-black mb-4 sm:mb-8 leading-[1.1] sm:leading-[0.9] tracking-tighter text-center lg:text-left px-2">
              <HeroTextReveal>The Future of Tax Orchestration.</HeroTextReveal>
            </h1>
            <p className="text-orange-400 text-[11px] sm:text-lg lg:text-xl font-bold mb-4 opacity-0 animate-[fadeIn_1s_ease-out_0.8s_forwards] text-center lg:text-left">
              Bharat's most advanced AI tax engine — <br className="sm:hidden" /> <span className="text-white underline decoration-orange-500 decoration-2 sm:decoration-4">Scale without compliance fear.</span>
            </p>
            <p className="text-[11px] sm:text-lg lg:text-xl text-slate-400 mb-6 sm:mb-12 max-w-xl mx-auto lg:mx-0 leading-relaxed opacity-0 animate-[fadeIn_1s_ease-out_1s_forwards] text-center lg:text-left">
              Eliminate manual data entry, reclaim hidden ITC, and never pay a late fee again. TaxPilot automates the complex so you can focus on growth.
            </p>
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 sm:gap-4 opacity-0 animate-[fadeIn_1s_ease-out_1.2s_forwards] w-full max-w-[260px] sm:max-w-none mx-auto mb-10 lg:mb-0">
              <button onClick={() => setActivePage('dashboard')} className="w-full sm:w-auto px-6 sm:px-10 py-3.5 sm:py-5 bg-[var(--primary)] text-white rounded-xl sm:rounded-2xl font-black text-xs sm:text-lg flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-xl lg:shadow-2xl shadow-orange-600/40 group">Get Started Now <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" /></button>
              <button onClick={() => { if(!isAuthenticated) setShowModal('auth'); else setActivePage('dashboard'); }} className="w-full sm:w-auto px-6 sm:px-10 py-3.5 sm:py-5 bg-white/5 border border-white/10 text-white rounded-xl sm:rounded-2xl font-black text-xs sm:text-lg flex items-center justify-center gap-3 hover:bg-white/10 transition-all">Sign In</button>
            </div>
          </div>
          <div className="flex justify-center items-center relative group scale-[0.8] sm:scale-100 origin-center lg:origin-left px-2 sm:px-0" style={{ perspective: '1200px' }}>
            <div className="absolute -top-10 lg:-top-20 -right-10 lg:-right-20 w-[150px] lg:w-[400px] h-[150px] lg:h-[400px] bg-orange-600/10 rounded-full blur-[60px] lg:blur-[120px] animate-pulse" />
            <div className="absolute -bottom-10 lg:-bottom-20 -left-10 lg:-left-20 w-[150px] lg:w-[400px] h-[150px] lg:h-[400px] bg-blue-600/10 rounded-full blur-[60px] lg:blur-[120px] animate-pulse" />
            <TiltCard className="relative z-10 w-full max-w-[320px] sm:max-w-[700px] bg-[#1a1f35]/90 backdrop-blur-xl rounded-[1.2rem] lg:rounded-[2rem] p-2 sm:p-3 border border-white/10 shadow-[0_0_40px_rgba(255,107,53,0.15)] overflow-hidden group">
              {/* Shine effect */}
              <div className="absolute inset-0 w-[200%] h-full bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 transform -translate-x-full group-hover:translate-x-0 pointer-events-none z-20" />
              
              <div className="w-full h-full bg-[#0A0E1A]/80 backdrop-blur-2xl rounded-[1rem] lg:rounded-[1.5rem] border border-white/5 relative flex flex-col p-4 sm:p-6" style={{ transform: 'translateZ(30px)' }}>
                {/* Top Bar */}
                <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
                      <div className="w-4 h-4 bg-[var(--secondary)] rounded-sm" />
                    </div>
                    <h3 className="text-white font-bold text-lg tracking-tight">GST Dashboard</h3>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold shadow-[0_0_10px_rgba(34,197,94,0.2)]">
                    <CheckCircle2 size={14} /> All Compliant
                  </div>
                </div>

                {/* 3 Stat Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                  <div className="bg-[#1a1f35]/60 border border-white/5 rounded-xl p-3 sm:p-4 flex flex-col justify-center relative overflow-hidden transition-all hover:bg-white/5 hover:border-white/10">
                    <div className="absolute -right-4 -top-4 w-12 h-12 bg-green-500/10 rounded-full blur-xl pointer-events-none" />
                    <span className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-wider">ITC Matched</span>
                    <div className="flex items-end justify-between">
                      <span className="text-white text-base sm:text-xl font-black">₹2.8L</span>
                      <span className="hidden sm:flex text-green-400 text-[10px] font-bold items-center bg-green-500/10 px-1.5 py-0.5 rounded shadow-sm"><ArrowRight size={10} className="-rotate-45 mr-0.5"/> 98%</span>
                    </div>
                  </div>
                  <div className="bg-[#1a1f35]/60 border border-white/5 rounded-xl p-3 sm:p-4 flex flex-col justify-center relative overflow-hidden transition-all hover:bg-white/5 hover:border-white/10">
                    <div className="absolute -right-4 -top-4 w-12 h-12 bg-blue-500/10 rounded-full blur-xl pointer-events-none" />
                    <span className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-wider">Returns</span>
                    <div className="flex items-end justify-between">
                      <span className="text-white text-base sm:text-xl font-black tracking-tight">12/12</span>
                      <CheckCircle2 size={14} className="text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]" />
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1 bg-[#1a1f35]/60 border border-[var(--secondary)]/30 rounded-xl p-3 sm:p-4 flex flex-col justify-center relative overflow-hidden shadow-[inset_0_0_15px_rgba(255,107,53,0.1)] transition-all hover:border-[var(--secondary)]/50">
                    <div className="absolute -right-4 -top-4 w-12 h-12 bg-orange-500/20 rounded-full blur-xl pointer-events-none" />
                    <span className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-wider">Next Due</span>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock size={14} className="text-[var(--secondary)] animate-pulse" />
                      <span className="text-white text-xs sm:text-sm font-black tracking-tight">May 20</span>
                    </div>
                  </div>
                </div>

                {/* Middle Section: Bar Chart & Pie Chart */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 flex-1 min-h-[140px]">
                  {/* Bar Chart */}
                  <div className="sm:col-span-2 bg-[#1a1f35]/40 border border-white/5 rounded-xl p-4 flex flex-col shadow-[inset_0_0_20px_rgba(0,0,0,0.2)]">
                    <span className="text-slate-400 text-xs font-bold mb-4 uppercase tracking-wider">Filing History (6 mo)</span>
                    <div className="flex-1 flex items-end justify-between gap-2 h-full px-2">
                      {[40, 65, 45, 80, 55, 95].map((h, i) => (
                        <div key={i} className="relative flex-1 group flex justify-center h-full items-end">
                          <div className="absolute -top-6 text-[9px] text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity bg-[#1a1f35] px-1.5 py-0.5 rounded shadow-lg z-10 border border-white/10">₹{(h*12).toFixed(0)}k</div>
                          <div className="w-full max-w-[24px] bg-gradient-to-t from-[var(--secondary)]/10 to-[var(--secondary)] rounded-t-md transition-all duration-500 hover:brightness-125 shadow-[0_0_10px_rgba(255,107,53,0.3)]" style={{ height: `${h}%` }} />
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Pie Chart Mockup */}
                  <div className="bg-[#1a1f35]/40 border border-white/5 rounded-xl p-4 flex flex-col items-center justify-center shadow-[inset_0_0_20px_rgba(0,0,0,0.2)] relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-50" />
                    <span className="text-slate-400 text-xs font-bold mb-3 w-full text-left uppercase tracking-wider relative z-10">Tax Breakdown</span>
                    <div className="relative w-[72px] h-[72px] rounded-full border-[6px] border-[#0A0E1A] flex items-center justify-center shadow-[0_0_15px_rgba(0,0,0,0.5)] z-10" 
                         style={{ background: 'conic-gradient(var(--secondary) 0% 45%, #3B82F6 45% 85%, #10B981 85% 100%)' }}>
                      <div className="w-[44px] h-[44px] bg-[#1a1f35] rounded-full absolute flex items-center justify-center shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]">
                        <span className="text-white text-[9px] font-black tracking-widest">IGST</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invoice Row Table */}
                <div className="bg-[#1a1f35]/60 border border-white/5 rounded-xl p-3 shadow-lg">
                  <div className="flex justify-between items-center px-2 mb-2">
                    <span className="text-slate-500 text-[9px] font-black uppercase tracking-wider w-1/4">Invoice No</span>
                    <span className="text-slate-500 text-[9px] font-black uppercase tracking-wider w-1/3">Vendor</span>
                    <span className="text-slate-500 text-[9px] font-black uppercase tracking-wider w-1/4 text-right">Amount</span>
                    <span className="text-slate-500 text-[9px] font-black uppercase tracking-wider w-1/4 text-right">Status</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/5 border border-white/5 rounded-lg px-2 py-2.5 hover:bg-white/10 hover:border-white/10 transition-all cursor-pointer">
                    <span className="text-slate-300 text-xs font-bold w-1/4 tracking-tight">INV-2026/04</span>
                    <span className="text-white text-xs font-bold w-1/3 truncate">TechFlow Solutions</span>
                    <span className="text-white text-xs font-black w-1/4 text-right tracking-tight">₹45,200</span>
                    <div className="w-1/4 flex justify-end">
                      <span className="bg-green-500/10 text-green-400 border border-green-500/20 text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-[0_0_5px_rgba(34,197,94,0.2)]">
                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"/> Matched
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>



      <section className="relative py-24 bg-transparent px-6 overflow-hidden" style={{ perspective: '2000px' }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--primary)]/[0.04] blur-[150px] rounded-full pointer-events-none z-0" />
        
        {/* Floating Ambient Objects */}
        <div className="absolute top-20 right-[10%] w-32 h-32 bg-[var(--primary)]/10 rounded-full blur-2xl animate-float pointer-events-none" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-20 left-[5%] w-24 h-24 bg-blue-600/10 rounded-full blur-2xl animate-float pointer-events-none" style={{ animationDelay: '3s' }} />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-8"><CircularProgress targetValue={65} label="businesses" /></div>
          <SectionHeading title="Why 65% of Indian businesses still pay penalties" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: AlertCircle, title: 'Hidden Penalty Drain', desc: 'Over ₹15,000 Cr in late fees are paid annually by Indian SMEs due to missed filing windows.', delay: 0 },
              { icon: AlertTriangle, title: 'Unclaimed ITC Leakage', desc: 'Average firms lose 15% of their profits because of vendor mismatches and poor 2B reconciliation.', delay: 100 },
              { icon: Clock, title: 'The Manual Burden', desc: 'CAs spend 70% of their time on data entry instead of strategic advisory. We solve that.', delay: 200 }
            ].map((item, i) => (
              <FadeIn key={i} delay={item.delay} className="h-full">
                <Hover3DCard className="h-full">
                  <div className="h-full p-8 sm:p-10 bg-gradient-to-br from-[#1E293B]/80 to-[#0F172A] backdrop-blur-xl border border-white/5 border-t-white/10 rounded-3xl hover:border-[var(--primary)]/50 hover:shadow-[0_0_40px_rgba(255,107,0,0.15)] transition-all duration-500 flex flex-col items-center text-center group" style={{ transform: 'translateZ(20px)' }}>
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center mb-6 sm:mb-8 bg-gradient-to-br from-white/10 to-white/5 border border-white/10 group-hover:scale-110 group-hover:bg-[var(--primary)]/10 group-hover:border-[var(--primary)]/30 transition-all duration-500 shadow-lg shadow-black/20">
                      <item.icon size={isMobile ? 28 : 36} className="text-[var(--primary)] group-hover:animate-pulseGlow" />
                    </div>
                    <h3 className="text-2xl font-black mb-4 text-white tracking-tight">{item.title}</h3>
                    <p className="text-slate-400 text-base leading-relaxed">{item.desc}</p>
                    <div className="w-full mt-auto pt-8">
                      <div className="w-full bg-black/40 p-5 rounded-2xl border border-white/5 text-left shadow-inner">
                        <div className="flex justify-between items-center mb-3"><span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Risk Impact</span><span className="text-[11px] font-black uppercase text-[#ef4444] animate-pulse">Critical</span></div>
                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-[var(--primary)] to-[#ef4444] w-[85%]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Hover3DCard>
              </FadeIn>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <FlipStat value={10000} suffix="+" label="Businesses Onboarded" delay={0} />
            <FlipStat value={500} suffix="+" label="CA Firms Partnered" delay={100} />
            <FlipStat value={2.3} prefix="₹" suffix="Cr" label="Taxes Saved YTD" delay={200} />
          </div>
        </div>
      </section>

      <section className="py-24 bg-transparent relative overflow-hidden" style={{ perspective: '2000px' }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--primary)]/[0.04] blur-[150px] rounded-full pointer-events-none z-0" />
        
        {/* Additional 3D Floating Bits */}
        <div className="absolute top-1/4 right-[5%] w-16 h-16 bg-[var(--primary)]/20 rounded-lg blur-xl animate-float pointer-events-none rotate-12" />
        <div className="absolute bottom-1/4 left-[10%] w-20 h-20 bg-blue-600/10 rounded-full blur-xl animate-float pointer-events-none" style={{ animationDelay: '2s' }} />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <SectionHeading title="The 3-Step Compliance Engine" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16 relative">
            <div className="hidden md:block absolute top-10 left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            {[
              { step: '01', title: 'Connect Data', desc: 'Sync with your ERP or upload raw invoices directly via WhatsApp.', icon: Link2, delay: 0 },
              { step: '02', title: 'AI Cleaning', desc: 'Our engine extracts data and validates every GSTIN instantly.', icon: Sparkles, delay: 100 },
              { step: '03', title: 'One-Click File', desc: 'Review auto-filled returns and hit "File". Mission accomplished.', icon: CheckCircle2, delay: 200 }
            ].map((item, i) => (
              <FadeIn key={i} delay={item.delay} className="h-full">
                <Hover3DCard className="h-full">
                  <div className="h-full p-8 sm:p-10 bg-gradient-to-b from-[#1E293B]/60 to-[#0A0F1E] backdrop-blur-2xl border border-white/10 rounded-[2.5rem] flex flex-col items-center text-center group relative hover:border-[var(--primary)]/50 hover:shadow-[0_20px_40px_rgba(255,107,0,0.1)] transition-all duration-500" style={{ transform: 'translateZ(30px)' }}>
                    <div className={`w-20 h-20 sm:w-28 sm:h-28 bg-gradient-to-br from-white/10 to-transparent rounded-2xl sm:rounded-[2.5rem] flex items-center justify-center mb-8 sm:mb-10 border border-white/10 group-hover:border-[var(--primary)]/50 group-hover:bg-[var(--primary)]/10 transition-all duration-500 relative shadow-2xl shadow-black/50`}>
                      <item.icon size={isMobile ? 32 : 48} className="text-slate-300 group-hover:text-[var(--primary)] transition-colors duration-500 group-hover:scale-110" />
                      <div className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 bg-gradient-to-r from-[var(--primary)] to-[#ff9a6c] border border-white/20 text-white text-[10px] sm:text-sm font-black px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl shadow-lg" style={{ transform: 'translateZ(20px)' }}>{item.step}</div>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-black mb-4 sm:mb-6 text-white tracking-tight" style={{ transform: 'translateZ(10px)' }}>{item.title}</h3>
                    <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-[280px]">{item.desc}</p>
                  </div>
                </Hover3DCard>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="py-32 bg-transparent px-6 border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--primary)]/[0.04] blur-[150px] rounded-full pointer-events-none z-0" />
        <div className="max-w-7xl mx-auto relative z-10">
          <SectionHeading title="Built for the Modern CA." subtext="A comprehensive suite of tools designed to eliminate compliance friction." />
          <FadeIn delay={100}>
            <div className="flex flex-nowrap sm:flex-wrap justify-start sm:justify-center gap-3 mb-16 overflow-x-auto no-scrollbar pb-4">
              {['deadlines', 'invoice', 'ca', 'sync'].map((t) => (
                <button key={t} onClick={() => setActiveTab(t)} className={`px-8 py-4 rounded-2xl font-black text-sm transition-all duration-300 whitespace-nowrap border ${activeTab === t ? 'bg-white/10 text-white border-[var(--primary)]/50 -translate-y-1' : 'bg-white/5 text-slate-400 border-transparent hover:border-[var(--primary)]/30 hover:-translate-y-1'}`}>
                  {t === 'deadlines' && 'Intelligent Alerts'}{t === 'invoice' && 'AI Extraction'}{t === 'ca' && 'Command Center'}{t === 'sync' && 'Direct Sync'}
                </button>
              ))}
            </div>
          </FadeIn>
          <FadeIn delay={200}>
            <div className="bg-[#0F172A] max-w-4xl mx-auto rounded-[3rem] p-8 lg:p-20 border border-white/5 flex flex-col items-center text-center overflow-hidden hover:border-[var(--primary)]/30 transition-all duration-300 hover:-translate-y-1">
              <div className="flex-1 relative z-10 flex flex-col items-center">
                {activeTab === 'deadlines' && (<div className="flex flex-col items-center animate-fadeIn"><div className="w-20 h-20 bg-[var(--primary)]/10 text-[var(--primary)] rounded-2xl flex items-center justify-center mb-8 border border-[var(--primary)]/20 shadow-[0_0_30px_rgba(255,107,0,0.2)]"><Bell size={32} /></div><h3 className="text-4xl md:text-5xl font-black mb-8 text-white leading-tight">Stay ahead of <br className="hidden md:block"/>every deadline.</h3><p className="text-slate-400 text-lg mb-10 leading-relaxed max-w-lg">Receive AI-triggered alerts via WhatsApp and Email before the penalty clock starts ticking.</p></div>)}
                {activeTab === 'invoice' && (<div className="flex flex-col items-center animate-fadeIn"><div className="w-20 h-20 bg-[var(--primary)]/10 text-[var(--primary)] rounded-2xl flex items-center justify-center mb-8 border border-[var(--primary)]/20 shadow-[0_0_30px_rgba(255,107,0,0.2)]"><Upload size={32} /></div><h3 className="text-4xl md:text-5xl font-black mb-8 text-white leading-tight">Zero Manual <br className="hidden md:block"/>Data Entry.</h3><p className="text-slate-400 text-lg mb-10 leading-relaxed max-w-lg">Dump raw PDFs or blurred photos. Our proprietary AI extracts line items with 99.9% precision.</p></div>)}
                {activeTab === 'ca' && (<div className="flex flex-col items-center animate-fadeIn"><div className="w-20 h-20 bg-[var(--primary)]/10 text-[var(--primary)] rounded-2xl flex items-center justify-center mb-8 border border-[var(--primary)]/20 shadow-[0_0_30px_rgba(255,107,0,0.2)]"><Menu size={32} /></div><h3 className="text-4xl md:text-5xl font-black mb-8 text-white leading-tight">One View. <br className="hidden md:block"/>Total Control.</h3><p className="text-slate-400 text-lg mb-10 leading-relaxed max-w-lg">Manage 100+ clients from a single, high-performance dashboard. Track status in real-time.</p></div>)}
                {activeTab === 'sync' && (<div className="flex flex-col items-center animate-fadeIn"><div className="w-20 h-20 bg-[var(--primary)]/10 text-[var(--primary)] rounded-2xl flex items-center justify-center mb-8 border border-[var(--primary)]/20 shadow-[0_0_30px_rgba(255,107,0,0.2)]"><Database size={32} /></div><h3 className="text-4xl md:text-5xl font-black mb-8 text-white leading-tight">Direct GSTN <br className="hidden md:block"/>Orchestration.</h3><p className="text-slate-400 text-lg mb-10 leading-relaxed max-w-lg">No more portal logins. Securely push data and fetch 2A/2B records via encrypted API bridge.</p></div>)}
                <div className="mt-4"><Button onClick={() => setActivePage('ca-dashboard')}>Experience it Now</Button></div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <section id="pricing" className="py-32 bg-transparent px-6 relative overflow-hidden border-t border-white/5" style={{ perspective: '2000px' }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--primary)]/[0.04] blur-[150px] rounded-full pointer-events-none z-0" />
        <div className="max-w-7xl mx-auto relative z-10">
          <SectionHeading title="Choose your Growth Plan." />
          <FadeIn delay={100}>
            <div className="text-center mb-16">
              <div className="flex items-center justify-center gap-6"><span className={`text-xs font-black tracking-[0.3em] ${billingCycle === 'monthly' ? 'text-white' : 'text-slate-500'}`}>MONTHLY</span><button onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')} className="w-20 h-10 bg-[#0F172A] rounded-full relative p-1.5 transition-all border border-white/5"><div className={`w-6 h-6 bg-[var(--primary)] rounded-full transition-transform duration-[400ms] ease-out ${billingCycle === 'annual' ? 'translate-x-10' : ''}`} /></button><span className={`text-xs font-black tracking-[0.3em] ${billingCycle === 'annual' ? 'text-white' : 'text-slate-500'}`}>ANNUAL <span className="text-[var(--primary)] ml-2">(-20%)</span></span></div>
            </div>
          </FadeIn>
          <div className="grid md:grid-cols-3 gap-8">
            {[{ name: 'Starter', price: billingCycle === 'monthly' ? '499' : '399', features: ['GST Returns Filing', 'Basic ITC Check', 'Email Alerts'] }, { name: 'Business Pro', price: billingCycle === 'monthly' ? '1499' : '1199', features: ['All Starter Features', 'Advanced AI OCR', 'WhatsApp Support'], popular: true }, { name: 'CA Enterprise', price: billingCycle === 'monthly' ? '4999' : '3999', features: ['All Pro Features', 'Multi-Client Dashboard', 'Dedicated RM'] }].map((plan, i) => (
              <FadeIn key={plan.name} delay={i * 100} className="h-full">
                <Hover3DCard className="h-full">
                  <div className={`h-full p-8 sm:p-12 rounded-[2.5rem] transition-all duration-500 border relative overflow-hidden ${plan.popular ? 'bg-gradient-to-b from-[var(--primary)]/20 to-[#0F172A] border-[var(--primary)]/50 shadow-[0_20px_50px_rgba(255,107,0,0.2)]' : 'bg-[#0F172A] border-white/10 hover:border-white/30 hover:bg-[#1E293B]'}`} style={{ transform: 'translateZ(30px)' }}>
                    {plan.popular && <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[var(--primary)] to-transparent" />}
                    {plan.popular && <div className="absolute -top-12 -right-12 w-40 h-40 bg-[var(--primary)]/30 blur-[50px] rounded-full" />}
                    
                    <div className="mb-8 sm:mb-12 relative z-10" style={{ transform: 'translateZ(10px)' }}>
                      {plan.popular && <div className="mb-4 sm:mb-6 inline-block bg-[var(--primary)]/10 border border-[var(--primary)]/30 text-[var(--primary)] text-[10px] font-black tracking-widest px-4 py-1.5 rounded-full uppercase">Most Popular</div>}
                      <h3 className={`text-xl sm:text-2xl font-bold mb-3 sm:mb-4 ${plan.popular ? 'text-white' : 'text-slate-400'}`}>{plan.name}</h3>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl sm:text-6xl font-black text-white tracking-tighter">₹<span className={plan.popular ? 'text-white' : 'text-[var(--primary)]'}>{plan.price}</span></span>
                        <span className="text-slate-500 text-[10px] sm:text-sm font-black uppercase">/mo</span>
                      </div>
                    </div>
                    <ul className="space-y-6 mb-16 relative z-10" style={{ transform: 'translateZ(15px)' }}>
                      {plan.features.map((f, j) => (
                        <li key={j} className="flex items-center gap-4 text-white text-base font-medium">
                          <div className={`p-1.5 rounded-full ${plan.popular ? 'bg-[var(--primary)] text-white shadow-[0_0_15px_rgba(255,107,0,0.5)]' : 'bg-white/10 border border-white/10 text-[var(--primary)]'}`}>
                            <Check size={14} strokeWidth={3} />
                          </div>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="relative z-10 mt-auto" style={{ transform: 'translateZ(25px)' }}>
                      <Button className={`w-full py-4 text-base ${plan.popular ? 'shadow-[0_10px_25px_rgba(255,107,0,0.4)]' : ''}`} onClick={() => setActivePage('dashboard')}>
                        Get Started Now
                      </Button>
                    </div>
                  </div>
                </Hover3DCard>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="py-32 bg-transparent px-6 border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--primary)]/[0.04] blur-[150px] rounded-full pointer-events-none z-0" />
        <div className="max-w-4xl mx-auto relative z-10">
          <SectionHeading title="Common Questions" />
          <div className="grid gap-6">
            {faqs.map((faq, i) => (
              <FadeIn key={i} delay={i * 100}>
                <div className="group">
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className={`w-full p-6 sm:p-8 flex items-center justify-between font-black text-left transition-all duration-500 rounded-3xl border hover:-translate-y-2 hover:shadow-[0_15px_30px_rgba(0,0,0,0.2)] ${openFaq === i ? 'bg-gradient-to-r from-white/10 to-white/5 border-[var(--primary)]/50 shadow-lg' : 'bg-[#0F172A] border-white/10 hover:border-[var(--primary)]/40 hover:bg-[#1E293B]/80'}`}>
                    <span className={`text-lg md:text-2xl tracking-tight transition-colors duration-300 ${openFaq === i ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>{faq.q}</span>
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shrink-0 ${openFaq === i ? 'bg-[var(--primary)] text-white rotate-180 shadow-[0_0_20px_rgba(255,107,0,0.4)]' : 'bg-white/10 text-slate-400 group-hover:bg-[var(--primary)]/20 group-hover:text-[var(--primary)]'}`}>
                      <ChevronDown size={isMobile ? 20 : 24} />
                    </div>
                  </button>
                  {openFaq === i && (
                    <div className="p-8 pt-6 text-slate-300 text-lg leading-relaxed bg-white/5 mt-2 rounded-3xl border border-white/5 animate-fadeIn">
                      {faq.a}
                    </div>
                  )}
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <footer className="relative bg-transparent pt-32 pb-12 px-6 border-t border-white/5 z-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-20 mb-24">
          <div className="md:col-span-2">
            <FadeIn delay={0}>
              <div className="flex items-center gap-3 mb-10"><div className="bg-[var(--primary)] w-12 h-12 rounded-2xl flex items-center justify-center font-['Playfair_Display'] text-white text-3xl font-black italic">T</div><span className="font-['Playfair_Display'] text-3xl font-black text-white italic tracking-tighter">TaxPilot</span></div>
              <p className="text-slate-500 text-xl leading-relaxed max-w-md font-medium">Revolutionizing <span className="text-[var(--primary)]">GST compliance</span> for the next generation of Indian enterprises. <span className="text-white italic">Built for the 1%.</span></p>
            </FadeIn>
          </div>
          <div className="grid grid-cols-2 gap-12 md:col-span-2">
            <FadeIn delay={100}>
              <div><h4 className="text-white font-black text-xs uppercase tracking-[0.3em] mb-10">Platform</h4><ul className="space-y-6">{['Features', 'Pricing', 'AI Engine', 'Security'].map(item => (<li key={item}><a href="#" className="text-slate-500 hover:text-[var(--primary)] font-bold transition-colors">{item}</a></li>))}</ul></div>
            </FadeIn>
            <FadeIn delay={200}>
              <div><h4 className="text-white font-black text-xs uppercase tracking-[0.3em] mb-10">Company</h4><ul className="space-y-6">{['About', 'Careers', 'Contact', 'Privacy'].map(item => (<li key={item}><a href="#" className="text-slate-500 hover:text-[var(--primary)] font-bold transition-colors">{item}</a></li>))}</ul></div>
            </FadeIn>
          </div>
        </div>
          <div className="max-w-7xl mx-auto pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex flex-col items-center md:items-start gap-2">
              <p className="text-slate-600 font-black text-[10px] uppercase tracking-widest">© 2026 TaxPilot Intelligence Systems Pvt Ltd.</p>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-6 text-slate-600 font-black text-[10px] uppercase tracking-widest">
              <p>Designed By <a href="https://truetwist.in/" target="_blank" rel="noopener noreferrer" className="text-white hover:text-[var(--primary)] transition-colors">TruTwist</a></p>
              <p>Marketing By <a href="https://369network.com/" target="_blank" rel="noopener noreferrer" className="text-white hover:text-[var(--primary)] transition-colors">369 Network</a></p>
              <div className="flex gap-6">
                <button className="text-slate-600 hover:text-[var(--primary)] transition-colors"><Globe size={20} /></button>
              </div>
            </div>
          </div>
      </footer>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes flap {
          0% { transform: rotateX(0deg); }
          50% { transform: rotateX(-90deg); }
          100% { transform: rotateX(0deg); }
        }
        @keyframes reveal {
          0% { transform: translateY(110%); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeIn { 
          from { opacity: 0; transform: translateY(10px); } 
          to { opacity: 1; transform: translateY(0); } 
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(2deg); }
        }
        @keyframes sweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 10px rgba(255,107,0,0.2); }
          50% { box-shadow: 0 0 30px rgba(255,107,0,0.6); }
        }
        @keyframes textGlow {
          0%, 100% { color: #ffffff; text-shadow: 0 0 10px rgba(255,107,0,0); }
          50% { color: var(--primary); text-shadow: 0 0 20px rgba(255,107,0,0.5); }
        }
        .rotate-X-12 { transform: rotateX(-15deg) translateY(100px); }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out forwards; }
      `}} />
    </div>
  );
};

export default LandingPage;
