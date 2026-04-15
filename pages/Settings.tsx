
import React, { useState, useEffect, useRef } from 'react';
import { RuleOption, DeletedSecretary, SharedSecretaryData, Secretary } from '../types';
import { getCycleRules, addCycleRule, updateCycleRule, deleteCycleRule, getDeletedSecretaries, getSecretaries, getStorageUsage, getGallery } from '../services/storage';
import { Plus, Trash2, BookOpen, AlertCircle, Settings as SettingsIcon, Download, Upload, Database, AlertTriangle, UserX, Share2, Copy, Save, X, Globe, Pencil, Laptop, Code, Terminal, Play, FolderOpen, Archive, HardDrive, Loader2, Sparkles, Edit2, ShieldCheck, History, UserMinus, CheckCircle2 } from 'lucide-react';
import { compressToEncodedURIComponent } from 'lz-string';

interface SettingsProps {
  currentCycle: string;
}

const compressImageString = (base64: string, maxWidth: number, quality: number): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = base64;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            if (width > maxWidth) {
                height = Math.round((height * maxWidth) / width);
                width = maxWidth;
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            } else {
                reject(new Error("Canvas context error"));
            }
        };
        img.onerror = reject;
    });
};

const Settings: React.FC<SettingsProps> = ({ currentCycle }) => {
  const [rules, setRules] = useState<RuleOption[]>([]);
  const [deletedHistory, setDeletedHistory] = useState<DeletedSecretary[]>([]);
  const [storageStats, setStorageStats] = useState({ used: 0, total: 0, percentage: 0 });
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [newRuleLabel, setNewRuleLabel] = useState('');
  const [newRulePoints, setNewRulePoints] = useState<number | ''>('');
  const [newRuleType, setNewRuleType] = useState<'GAIN' | 'LOSS'>('GAIN');
  const [editingRule, setEditingRule] = useState<RuleOption | null>(null);
  const [publicLink, setPublicLink] = useState('');
  const [isCopying, setIsCopying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadRules();
    loadDeletedHistory();
    loadStorageStats();
  }, [currentCycle]);

  const loadStorageStats = () => { setStorageStats(getStorageUsage()); };
  const loadRules = () => { setRules(getCycleRules(currentCycle)); };
  const loadDeletedHistory = () => { setDeletedHistory(getDeletedSecretaries(currentCycle)); };

  const handleExportData = () => {
    const data: Record<string, any> = {};
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('secretaria_em_foco')) {
            const value = localStorage.getItem(key);
            if (value) {
                try { data[key] = JSON.parse(value); } catch (e) { }
            }
        }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const dateStr = new Date().toISOString().split('T')[0];
    a.download = `backup_secretaria_em_foco_${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => { fileInputRef.current?.click(); };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const content = e.target?.result as string;
            const data = JSON.parse(content);
            let validKeys = 0;
            Object.keys(data).forEach(key => { if (key.startsWith('secretaria_em_foco')) validKeys++; });
            if (validKeys === 0) { alert("Arquivo inválido."); return; }
            if (window.confirm(`Substituir dados atuais pelos do backup?`)) {
                const keysToRemove = [];
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith('secretaria_em_foco')) keysToRemove.push(key);
                }
                keysToRemove.forEach(k => localStorage.removeItem(k));
                Object.keys(data).forEach(key => {
                    if (key.startsWith('secretaria_em_foco')) localStorage.setItem(key, JSON.stringify(data[key]));
                });
                window.location.reload();
            }
        } catch (error) { alert("Erro ao importar."); }
    };
    reader.readAsText(file);
  };

  const handleOptimizeImages = async () => {
    if (!window.confirm("Otimizar imagens?")) return;
    setIsOptimizing(true);
    try {
        const gallery = getGallery(currentCycle);
        const optimizedGallery = await Promise.all(gallery.map(async (item) => {
            if (item.imageBase64 && item.imageBase64.length > 200000) {
                const compressed = await compressImageString(item.imageBase64, 800, 0.5);
                return { ...item, imageBase64: compressed };
            }
            return item;
        }));
        localStorage.setItem(`secretaria_em_foco_gallery_${currentCycle.replace('/', '_')}`, JSON.stringify(optimizedGallery));
        loadStorageStats();
        alert("Otimização concluída.");
    } catch (e) { alert("Erro."); } finally { setIsOptimizing(false); }
  };

  const handleGenerateShareLink = () => {
    const secretaries = getSecretaries(currentCycle);
    // Minify data for URL
    const minimalData: SharedSecretaryData[] = secretaries
        .filter(s => s.participates)
        .map(s => ({
            n: s.name,
            d: s.doctor,
            p: s.totalPoints
        }));
    
    const compressed = compressToEncodedURIComponent(JSON.stringify(minimalData));
    const url = `${window.location.origin}${window.location.pathname}?share=${compressed}`;
    setPublicLink(url);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicLink);
    setIsCopying(true);
    setTimeout(() => setIsCopying(false), 2000);
  };

  const handleSaveRule = () => {
    if (!newRuleLabel || newRulePoints === '') return;

    if (editingRule) {
      updateCycleRule(currentCycle, {
        ...editingRule,
        label: newRuleLabel,
        points: Number(newRulePoints),
        type: newRuleType
      });
      setEditingRule(null);
    } else {
      addCycleRule(currentCycle, {
        id: Date.now().toString(),
        label: newRuleLabel,
        points: Number(newRulePoints),
        type: newRuleType,
        category: 'OTHER' as any
      });
    }
    setNewRuleLabel('');
    setNewRulePoints('');
    loadRules();
  };

  const startEditing = (rule: RuleOption) => {
    setEditingRule(rule);
    setNewRuleLabel(rule.label);
    setNewRulePoints(rule.points);
    setNewRuleType(rule.type);
  };

  const cancelEditing = () => {
    setEditingRule(null);
    setNewRuleLabel('');
    setNewRulePoints('');
    setNewRuleType('GAIN');
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-5xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="bg-emerald-100 p-2 rounded-lg">
           <SettingsIcon className="text-emerald-700" size={24} />
        </div>
        <div>
           <h2 className="text-2xl font-bold text-gray-800">Configurações</h2>
           <p className="text-gray-500">Gestão do sistema e segurança dos dados.</p>
        </div>
      </div>

      {/* EMERGENCY BACKUP SECTION - VERY VISIBLE */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl shadow-lg p-8 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                  <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                      <Save size={32} />
                  </div>
                  <div>
                      <h3 className="text-xl font-bold mb-2">Salvar no Computador (Backup)</h3>
                      <p className="text-blue-100 text-sm max-w-md">
                        Baixe uma cópia de segurança de todos os dados (secretárias, pontos e fotos) para o seu computador. Recomendado fazer semanalmente.
                      </p>
                  </div>
              </div>
              <button 
                  onClick={handleExportData}
                  className="bg-white text-blue-800 hover:bg-blue-50 px-8 py-4 rounded-xl font-bold shadow-xl transition-all flex items-center gap-2 shrink-0"
              >
                  <Download size={20} />
                  Baixar Backup Completo
              </button>
          </div>
      </section>

      {/* SHARE RANKING SECTION */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-emerald-50/50">
            <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                <Share2 size={20} className="text-emerald-600"/> Compartilhar Ranking Atualizado
            </h3>
            <p className="text-sm text-gray-500">Gere um link público para que outras pessoas vejam o ranking atual (apenas leitura).</p>
        </div>
        <div className="p-6">
            {!publicLink ? (
                <button 
                    onClick={handleGenerateShareLink}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md"
                >
                    <Globe size={20} />
                    Gerar Link de Visualização Pública
                </button>
            ) : (
                <div className="space-y-4">
                    <div className="flex flex-col md:flex-row gap-2">
                        <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl p-3 font-mono text-xs break-all text-gray-600">
                            {publicLink}
                        </div>
                        <button 
                            onClick={handleCopyLink}
                            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shrink-0 ${
                                isCopying ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-gray-800 text-white hover:bg-gray-900'
                            }`}
                        >
                            {isCopying ? <CheckCircle2 size={18} /> : <Copy size={18} />}
                            {isCopying ? 'Copiado!' : 'Copiar Link'}
                        </button>
                    </div>
                    <div className="flex items-center gap-2 text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100">
                        <AlertCircle size={16} />
                        <p className="text-xs font-medium">O link contém uma versão compactada dos dados atuais. Se você fizer novas alterações, precisará gerar um novo link.</p>
                    </div>
                    <button 
                        onClick={() => setPublicLink('')}
                        className="text-xs text-gray-400 hover:text-gray-600 underline"
                    >
                        Limpar link
                    </button>
                </div>
            )}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Storage Stats */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
                <HardDrive className="text-emerald-600" size={20} />
                <h3 className="font-bold text-gray-800 text-lg">Memória do Sistema</h3>
            </div>
            <div className="space-y-4">
                <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Espaço Ocupado</span>
                    <span className="font-bold text-emerald-600">{storageStats.percentage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                    <div className="bg-emerald-500 h-3 rounded-full transition-all duration-1000" style={{ width: `${storageStats.percentage}%` }}></div>
                </div>
                <button onClick={handleOptimizeImages} disabled={isOptimizing} className="text-xs text-indigo-600 font-bold hover:underline flex items-center gap-1">
                    <Sparkles size={14}/> {isOptimizing ? "Otimizando..." : "Limpar e Otimizar Imagens"}
                </button>
            </div>
          </section>

          {/* Import Section */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
                <Upload className="text-amber-600" size={20} />
                <h3 className="font-bold text-gray-800 text-lg">Restaurar Dados</h3>
            </div>
            <p className="text-sm text-gray-500 mb-4">Caso precise trocar de computador, utilize o arquivo baixado para restaurar as informações.</p>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".json" />
            <button onClick={handleImportClick} className="w-full py-3 bg-amber-50 text-amber-700 border border-amber-200 font-bold rounded-xl hover:bg-amber-100 transition-colors flex items-center justify-center gap-2">
                <Upload size={18}/> Abrir Arquivo de Backup
            </button>
          </section>
      </div>

      {/* Rules Management */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                <BookOpen size={20} className="text-emerald-600"/> Tabela de Regras e Pontos
            </h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Rule Addition/Edition Form */}
            <div className="space-y-4">
                <h4 className="font-bold text-sm text-gray-500 uppercase tracking-wider">
                  {editingRule ? 'Editar Regra' : 'Nova Regra'}
                </h4>
                <input 
                  type="text" 
                  placeholder="Nome da Atividade" 
                  value={newRuleLabel} 
                  onChange={e => setNewRuleLabel(e.target.value)} 
                  className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" 
                />
                <div className="flex gap-4">
                    <input 
                      type="number" 
                      placeholder="Pontos" 
                      value={newRulePoints} 
                      onChange={e => setNewRulePoints(e.target.value === '' ? '' : Number(e.target.value))} 
                      className="flex-1 p-3 border rounded-xl outline-none" 
                    />
                    <select 
                      value={newRuleType} 
                      onChange={e => setNewRuleType(e.target.value as any)} 
                      className="flex-1 p-3 border rounded-xl outline-none bg-white"
                    >
                        <option value="GAIN">Soma (+)</option>
                        <option value="LOSS">Subtrai (-)</option>
                    </select>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleSaveRule} 
                    className={`flex-1 py-3 text-white font-bold rounded-xl shadow-md transition-colors ${editingRule ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                  >
                    {editingRule ? 'Salvar Alterações' : 'Adicionar à Tabela'}
                  </button>
                  {editingRule && (
                    <button 
                      onClick={cancelEditing} 
                      className="px-4 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
            </div>

            {/* Rules List */}
            <div className="max-h-[400px] overflow-y-auto custom-scrollbar space-y-2">
                {rules.map(rule => (
                    <div key={rule.id} className="p-3 border rounded-xl flex justify-between items-center hover:bg-gray-50 group transition-colors">
                        <span className="text-sm font-medium text-gray-700">{rule.label}</span>
                        <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold px-2 py-1 rounded-lg ${rule.type === 'GAIN' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                {rule.type === 'GAIN' ? '+' : '-'}{rule.points}
                            </span>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button 
                                  onClick={() => startEditing(rule)} 
                                  className="p-1 text-gray-400 hover:text-emerald-600"
                                  title="Editar regra"
                                >
                                    <Edit2 size={16}/>
                                </button>
                                <button 
                                  onClick={() => { if(window.confirm('Excluir regra?')) { deleteCycleRule(currentCycle, rule.id); loadRules(); } }} 
                                  className="p-1 text-gray-400 hover:text-red-500"
                                  title="Excluir regra"
                                >
                                    <Trash2 size={16}/>
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* NEW: EXCLUSION HISTORY SECTION */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50">
            <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                <History size={20} className="text-red-600"/> Histórico de Cooperados e Secretárias Removidos
            </h3>
            <p className="text-sm text-gray-500">Registro de todas as secretárias excluídas do ciclo {currentCycle}.</p>
        </div>
        <div className="p-6">
            {deletedHistory.length === 0 ? (
                <div className="text-center py-10 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl">
                    <UserMinus size={40} className="mx-auto mb-2 opacity-20" />
                    <p>Nenhum histórico de exclusão registrado para este ciclo.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {deletedHistory.map((item, idx) => (
                        <div key={idx} className="p-4 border border-red-50 rounded-xl bg-red-50/30 flex flex-col md:flex-row justify-between gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-gray-800">{item.originalData.name}</span>
                                    <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">Removida</span>
                                </div>
                                <p className="text-xs text-gray-500 mb-2"><span className="font-semibold">Médico:</span> {item.originalData.doctor}</p>
                                <div className="bg-white p-3 rounded-lg border border-red-100/50">
                                    <p className="text-[10px] text-red-400 font-bold uppercase mb-1">Motivo da Exclusão:</p>
                                    <p className="text-sm text-gray-700 italic">"{item.justification}"</p>
                                </div>
                            </div>
                            <div className="text-right shrink-0">
                                <p className="text-[10px] font-bold text-gray-400 uppercase">Data da Remoção</p>
                                <p className="text-sm font-bold text-gray-600">{new Date(item.deletionDate).toLocaleDateString('pt-BR')} às {new Date(item.deletionDate).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                                <p className="text-[10px] text-gray-400 mt-2">Pontuação Final: {item.originalData.totalPoints} pts</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </section>
    </div>
  );
};

export default Settings;
