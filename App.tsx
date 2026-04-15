
import React, { useState, useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import Layout from './components/Layout';
import { TabView, Secretary, SharedSecretaryData } from './types';
import { getSecretaries, addSecretary, deleteSecretary } from './services/storage';
import { DEFAULT_CYCLE } from './constants';
import Dashboard from './pages/Dashboard';
import Ranking from './pages/Ranking';
import SecretaryList from './pages/SecretaryList';
import SecretaryDetail from './pages/SecretaryDetail';
import AiReport from './pages/AiReport';
import Settings from './pages/Settings';
import Gallery from './pages/Gallery';
import { decompressFromEncodedURIComponent } from 'lz-string';

function App() {
  const [currentTab, setCurrentTab] = useState<TabView>(TabView.DASHBOARD);
  const [currentCycle, setCurrentCycle] = useState<string>(DEFAULT_CYCLE);
  const [secretaries, setSecretaries] = useState<Secretary[]>([]);
  const [selectedSecretaryId, setSelectedSecretaryId] = useState<string | null>(null);
  
  // Shared Mode State
  const [isSharedMode, setIsSharedMode] = useState(false);
  const [sharedData, setSharedData] = useState<Secretary[]>([]);

  useEffect(() => {
    // Check for shared data in URL query params
    const params = new URLSearchParams(window.location.search);
    const shareParam = params.get('share');

    if (shareParam) {
        try {
            const decompressed = decompressFromEncodedURIComponent(shareParam);
            if (decompressed) {
                const parsed: SharedSecretaryData[] = JSON.parse(decompressed);
                
                // Convert minimal shared data to full Secretary object structure (with empty history)
                const reconstructed: Secretary[] = parsed.map((s, index) => ({
                    id: `shared-${index}`,
                    name: s.n,
                    doctor: s.d,
                    totalPoints: s.p,
                    history: [],
                    participates: true
                }));

                setSharedData(reconstructed);
                setIsSharedMode(true);
                setCurrentTab(TabView.RANKING); // Default to Ranking for shared view
                return; // Stop normal data loading
            }
        } catch (e) {
            console.error("Failed to parse shared data", e);
        }
    }

    // Normal load
    refreshData();
  }, [currentCycle]);

  useEffect(() => {
    if (!isSharedMode) {
        refreshData();
    }
    
    // Reset selection if switching cycles
    setSelectedSecretaryId(null);
    if (currentTab === TabView.DETAILS) {
        setCurrentTab(TabView.LIST);
    }
  }, [currentCycle]);

  // Event Listeners for CRUD operations from child components
  useEffect(() => {
    if (isSharedMode) return; // Disable event listeners in shared mode

    const handleAdd = (e: Event) => {
        const detail = (e as CustomEvent).detail;
        addSecretary(currentCycle, detail.name, detail.doctor, detail.participates);
        refreshData();
    };

    const handleDelete = (e: Event) => {
        const detail = (e as CustomEvent).detail;
        deleteSecretary(currentCycle, detail.id, detail.justification);
        refreshData();
        if (selectedSecretaryId === detail.id) {
            setSelectedSecretaryId(null);
            setCurrentTab(TabView.LIST);
        }
    };

    window.addEventListener('addSecretary', handleAdd);
    window.addEventListener('deleteSecretary', handleDelete);

    return () => {
        window.removeEventListener('addSecretary', handleAdd);
        window.removeEventListener('deleteSecretary', handleDelete);
    };
  }, [currentCycle, selectedSecretaryId, isSharedMode]);

  const refreshData = () => {
    if (isSharedMode) return;
    const data = getSecretaries(currentCycle);
    setSecretaries(data);
  };

  const handleSelectSecretary = (id: string) => {
    // Disable selection in shared mode if desired, or allow limited view
    if (isSharedMode) return;
    setSelectedSecretaryId(id);
    setCurrentTab(TabView.DETAILS);
  };

  const activeSecretaries = isSharedMode ? sharedData : secretaries;

  const renderContent = () => {
    switch (currentTab) {
      case TabView.DASHBOARD:
        return <Dashboard secretaries={activeSecretaries} currentCycle={currentCycle} />;
      case TabView.RANKING:
        return <Ranking secretaries={activeSecretaries} />;
      case TabView.LIST:
        return isSharedMode ? null : <SecretaryList secretaries={activeSecretaries} onSelect={handleSelectSecretary} />;
      case TabView.DETAILS:
        if (isSharedMode) return null;
        if (!selectedSecretaryId) return <SecretaryList secretaries={activeSecretaries} onSelect={handleSelectSecretary} />;
        const selected = activeSecretaries.find(s => s.id === selectedSecretaryId);
        if (!selected) return <div>Secretária não encontrada.</div>;
        return (
          <SecretaryDetail 
            secretary={selected} 
            currentCycle={currentCycle}
            onBack={() => setCurrentTab(TabView.LIST)}
            onUpdate={refreshData}
          />
        );
      case TabView.AI_REPORT:
        return isSharedMode ? null : <AiReport secretaries={activeSecretaries} />;
      case TabView.GALLERY:
        return isSharedMode ? null : <Gallery currentCycle={currentCycle} />;
      case TabView.SETTINGS:
        return isSharedMode ? null : <Settings currentCycle={currentCycle} />;
      default:
        return <Dashboard secretaries={activeSecretaries} currentCycle={currentCycle} />;
    }
  };

  return (
    <HashRouter>
      <Layout 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab}
        currentCycle={currentCycle}
        setCurrentCycle={setCurrentCycle}
        isSharedMode={isSharedMode}
      >
        {isSharedMode && (
             <div className="bg-blue-600 text-white text-center py-2 px-4 mb-6 rounded-lg shadow-md animate-fade-in no-print">
                 <p className="text-sm font-bold flex items-center justify-center gap-2">
                    <span>👀</span> Você está visualizando um ranking compartilhado. Os dados são apenas para leitura.
                 </p>
             </div>
        )}
        {renderContent()}
      </Layout>
    </HashRouter>
  );
}

export default App;
