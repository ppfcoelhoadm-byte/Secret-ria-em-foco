
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Users, Trophy, Sparkles, Menu, X, Crown, CalendarRange, Settings, Download, Eye, Image, ShieldCheck, Database, CalendarDays, Save, CheckCircle2 } from 'lucide-react';
import { TabView } from '../types';
import { PRIZES, AVAILABLE_CYCLES } from '../constants';
import { exportAllData } from '../services/storage';

interface LayoutProps {
  currentTab: TabView;
  setCurrentTab: (tab: TabView) => void;
  currentCycle: string;
  setCurrentCycle: (cycle: string) => void;
  children: React.ReactNode;
  isSharedMode?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ currentTab, setCurrentTab, currentCycle, setCurrentCycle, children, isSharedMode = false }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showSaveFeedback, setShowSaveFeedback] = useState(false);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleSaveNow = () => {
    setShowSaveFeedback(true);
    setTimeout(() => setShowSaveFeedback(false), 2000);
  };

  const handleInstallClick = () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult: any) => {
      setDeferredPrompt(null);
    });
  };

  const NavItem = ({ tab, icon: Icon, label }: { tab: TabView; icon: any; label: string }) => (
    <button
      onClick={() => {
        setCurrentTab(tab);
        setIsMobileMenuOpen(false);
      }}
      className={`flex items-center space-x-3 w-full p-3 rounded-lg transition-colors ${
        currentTab === tab
          ? 'bg-emerald-600 text-white shadow-md'
          : 'text-gray-600 hover:bg-emerald-50 hover:text-emerald-700'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50 text-gray-800">
      {/* Mobile Header */}
      <div className="md:hidden bg-white shadow-sm p-4 flex justify-between items-center z-20 no-print sticky top-0 gap-3">
        <div className="flex flex-col items-start shrink-0">
             <div className="bg-[#00965e] rounded px-2 py-1.5 flex flex-col items-end shadow-sm mb-1">
                 <div className="border border-white/50 rounded-[2px] px-1.5 py-0.5 flex flex-col items-end">
                    <img 
                        src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Unimed_Logo.svg/2560px-Unimed_Logo.svg.png" 
                        alt="Unimed" 
                        className="h-5 w-auto brightness-0 invert object-contain" 
                    />
                    <span className="text-white font-bold text-[8px] tracking-wider uppercase leading-none -mt-0.5">Dracena</span>
                 </div>
             </div>
        </div>

        <div className="flex-1 max-w-[160px]">
             <select
                value={currentCycle}
                onChange={(e) => setCurrentCycle(e.target.value)}
                disabled={isSharedMode}
                className="block w-full px-2 py-1.5 text-xs font-bold rounded-lg outline-none bg-emerald-50 text-emerald-900 border border-emerald-100"
             >
                {AVAILABLE_CYCLES.map(cycle => (
                    <option key={cycle} value={cycle}>Ciclo {cycle}</option>
                ))}
             </select>
        </div>

        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="shrink-0 text-gray-500 p-1">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky md:top-0 inset-y-0 left-0 bg-white border-r border-gray-200 w-64 transform ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 transition-transform duration-200 ease-in-out z-10 flex flex-col h-screen no-print pt-[88px] md:pt-0`}
      >
        <div className="p-6 border-b border-gray-100 hidden md:flex flex-col gap-4">
          <div className="bg-[#00965e] rounded-lg p-1.5 shadow-md inline-block self-start">
              <div className="border border-white/90 rounded-[4px] px-4 py-2 flex flex-col items-end">
                  <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Unimed_Logo.svg/2560px-Unimed_Logo.svg.png" 
                      alt="Unimed" 
                      className="h-10 w-auto brightness-0 invert object-contain" 
                  />
                  <span className="text-white font-bold text-[10px] tracking-widest uppercase leading-none -mt-1 mr-0.5">Dracena</span>
              </div>
          </div>
          
          <div className="space-y-1">
              <h1 className="text-xl font-bold text-gray-800 leading-tight">
                Secretária <span className="text-emerald-600">em Foco</span>
              </h1>
              
              {/* DESKTOP CYCLE SELECTOR */}
              <div className="mt-4">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Trocar Ciclo / Ano</label>
                <div className="relative group">
                    <CalendarDays size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 pointer-events-none" />
                    <select
                        value={currentCycle}
                        onChange={(e) => setCurrentCycle(e.target.value)}
                        disabled={isSharedMode}
                        className="w-full pl-9 pr-4 py-2 text-sm font-bold bg-emerald-50 text-emerald-900 border border-emerald-100 rounded-xl outline-none appearance-none hover:bg-emerald-100 transition-colors cursor-pointer"
                    >
                        {AVAILABLE_CYCLES.map(cycle => (
                            <option key={cycle} value={cycle}>{cycle}</option>
                        ))}
                    </select>
                </div>
              </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          <NavItem tab={TabView.DASHBOARD} icon={LayoutDashboard} label="Visão Geral" />
          <NavItem tab={TabView.RANKING} icon={Crown} label="Ranking" />
          {!isSharedMode && (
              <>
                <NavItem tab={TabView.LIST} icon={Users} label="Cooperados e secretárias" />
                <NavItem tab={TabView.GALLERY} icon={Image} label="Galeria" />
                <NavItem tab={TabView.AI_REPORT} icon={Sparkles} label="Relatório IA" />
                <NavItem tab={TabView.SETTINGS} icon={Settings} label="Configurações" />
              </>
          )}
        </nav>

        <div className="p-4 space-y-3">
          {/* Persistence Feedback */}
          {!isSharedMode && (
            <div className="space-y-2">
                <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 flex items-center gap-3">
                    <div className="bg-blue-600 p-1.5 rounded-lg text-white">
                        <ShieldCheck size={16} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-blue-800 uppercase tracking-tight leading-none mb-1">Dados Protegidos</p>
                        <p className="text-[10px] text-blue-600 leading-tight">Salvamento automático no dispositivo.</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <button 
                        onClick={handleSaveNow}
                        className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50 transition-all group relative"
                    >
                        {showSaveFeedback ? (
                            <>
                                <CheckCircle2 size={18} className="text-emerald-600 animate-bounce" />
                                <span className="text-[9px] font-bold text-emerald-700 mt-1">Salvo!</span>
                            </>
                        ) : (
                            <>
                                <Save size={18} className="text-gray-400 group-hover:text-emerald-600" />
                                <span className="text-[9px] font-bold text-gray-500 group-hover:text-emerald-700 mt-1">Salvar Agora</span>
                            </>
                        )}
                    </button>
                    <button 
                        onClick={exportAllData}
                        className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all group"
                    >
                        <Download size={18} className="text-gray-400 group-hover:text-blue-600" />
                        <span className="text-[9px] font-bold text-gray-500 group-hover:text-blue-700 mt-1">Baixar Backup</span>
                    </button>
                </div>
            </div>
          )}

          <div className="bg-emerald-50 p-4 rounded-xl">
            <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wide mb-2 flex items-center">
              <Trophy size={14} className="mr-1" /> Premiação
            </h3>
            <div className="space-y-1">
              {PRIZES.map((prize) => (
                <div key={prize.rank} className="flex justify-between items-center text-[11px]">
                  <span className="text-emerald-700">{prize.label}</span>
                  <span className="font-bold text-emerald-900">{prize.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen relative">
        {children}
      </main>
      
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-0 md:hidden no-print" onClick={() => setIsMobileMenuOpen(false)} />
      )}
    </div>
  );
};

export default Layout;
