
import React, { useState, useEffect, useRef } from 'react';
import { Secretary, RuleOption, HistoryLog } from '../types';
import { getCycleRules, updateSecretaryPoints, deleteSecretaryPoint, editSecretaryPoint, updateSecretaryProfile } from '../services/storage';
import { ArrowLeft, PlusCircle, AlertCircle, History, Calendar, MessageSquare, Printer, Trash2, Pencil, XCircle, Save, User, X, Paperclip, FileText, Eye, AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';

interface SecretaryDetailProps {
  secretary: Secretary;
  currentCycle: string;
  onBack: () => void;
  onUpdate: () => void;
}

const SecretaryDetail: React.FC<SecretaryDetailProps> = ({ secretary, currentCycle, onBack, onUpdate }) => {
  const [selectedRuleId, setSelectedRuleId] = useState<string>('');
  const [customPoints, setCustomPoints] = useState<number | ''>('');
  const [customDescription, setCustomDescription] = useState('');
  const [activityDate, setActivityDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [observation, setObservation] = useState<string>('');
  const [attachment, setAttachment] = useState<{ fileName: string; fileType: string; data: string; } | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [viewAttachment, setViewAttachment] = useState<{ fileName: string; fileType: string; data: string; } | null>(null);
  const [isManual, setIsManual] = useState(false);
  const [availableRules, setAvailableRules] = useState<RuleOption[]>([]);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const formTopRef = useRef<HTMLDivElement>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDoctors, setEditDoctors] = useState<string[]>([]);
  const [editParticipates, setEditParticipates] = useState(true);
  const [editHasNoSecretary, setEditHasNoSecretary] = useState(false);

  const [deletePointModal, setDeletePointModal] = useState<{
    isOpen: boolean;
    logId: string | null;
    description: string;
    points: number;
    type: 'GAIN' | 'LOSS';
  }>({ isOpen: false, logId: null, description: '', points: 0, type: 'GAIN' });
  const [deletePointJustification, setDeletePointJustification] = useState('');

  useEffect(() => {
    setAvailableRules(getCycleRules(currentCycle));
  }, [currentCycle]);

  const handleApplyPoints = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    let points = 0;
    let description = '';
    let type: 'GAIN' | 'LOSS' = 'GAIN';

    if (isManual) {
      if (!customPoints || !customDescription) { setIsSaving(false); return; }
      points = Math.abs(Number(customPoints));
      type = Number(customPoints) >= 0 ? 'GAIN' : 'LOSS';
      description = customDescription;
    } else {
      const rule = availableRules.find(r => r.id === selectedRuleId);
      if (!rule) { setIsSaving(false); return; }
      points = rule.points;
      description = rule.label;
      type = rule.type;
    }

    let success = false;
    if (editingLogId) {
        success = editSecretaryPoint(currentCycle, secretary.id, editingLogId, points, description, type, activityDate, observation, attachment);
    } else {
        success = updateSecretaryPoints(currentCycle, secretary.id, points, description, type, activityDate, observation, attachment);
    }

    if (success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        if (editingLogId) setEditingLogId(null);
        resetForm();
        onUpdate();
    } else {
        alert("Erro ao salvar no navegador. O espaço pode estar cheio.");
    }
    setIsSaving(false);
  };

  const resetForm = () => {
    setSelectedRuleId(''); setCustomPoints(''); setCustomDescription(''); setObservation('');
    setActivityDate(new Date().toISOString().split('T')[0]); setIsManual(false); setAttachment(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startEditing = (log: HistoryLog) => {
      setEditingLogId(log.id); setIsManual(true);
      setCustomDescription(log.description);
      setCustomPoints(log.type === 'LOSS' ? -log.points : log.points);
      setActivityDate(log.activityDate ? log.activityDate.split('T')[0] : log.date.split('T')[0]);
      setObservation(log.observation || ''); setAttachment(log.attachment);
      formTopRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const confirmDeletePoint = () => {
    if (deletePointModal.logId && deletePointJustification.trim()) {
        const success = deleteSecretaryPoint(currentCycle, secretary.id, deletePointModal.logId, deletePointJustification);
        if (success) {
            setDeletePointModal({ isOpen: false, logId: null, description: '', points: 0, type: 'GAIN' });
            setDeletePointJustification('');
            onUpdate();
        }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1 * 1024 * 1024) {
        alert("Arquivo muito grande. O limite é 1MB para garantir o salvamento no navegador.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachment({
          fileName: file.name,
          fileType: file.type,
          data: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <div className="flex justify-between items-center no-print">
        <button onClick={onBack} className="flex items-center text-gray-500 hover:text-emerald-600 transition-colors">
            <ArrowLeft size={18} className="mr-1" /> Voltar
        </button>
        <div className="flex gap-2 items-center">
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">Ciclo: {currentCycle}</span>
            <button onClick={() => window.print()} className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-lg transition-colors border border-emerald-100 flex items-center gap-2 font-bold text-xs">
                <Printer size={16} /> Imprimir Extrato
            </button>
        </div>
      </div>

      {/* Profile Card */}
      <div className={`rounded-2xl p-6 shadow-sm border flex flex-col md:flex-row justify-between items-center gap-6 ${
        secretary.participates !== false ? 'bg-white border-gray-200' : 'bg-red-50 border-red-200'
      }`}>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h1 className={`text-3xl font-bold ${secretary.participates !== false ? 'text-gray-900' : 'text-red-900'}`}>{secretary.name}</h1>
            <button onClick={() => { 
                setEditName(secretary.name); 
                setEditDoctors(secretary.doctor.split(' / ')); 
                setEditParticipates(secretary.participates ?? true);
                setEditHasNoSecretary(secretary.name === '(Sem Secretária)');
                setIsEditingProfile(true); 
            }} className={`p-1 no-print ${secretary.participates !== false ? 'text-gray-400 hover:text-emerald-600' : 'text-red-400 hover:text-red-600'}`}><Pencil size={20} /></button>
          </div>
          <p className={`${secretary.participates !== false ? 'text-gray-500' : 'text-red-700/70'} text-sm`}><span className="font-semibold mr-2">Médico(a):</span> {secretary.doctor}</p>
        </div>
        <div className={`flex flex-col items-center px-8 py-4 rounded-xl border ${
            secretary.participates !== false ? 'bg-emerald-50 border-emerald-100' : 'bg-white border-red-100'
        }`}>
          <span className={`text-sm font-semibold uppercase tracking-wide ${secretary.participates !== false ? 'text-emerald-800' : 'text-red-800'}`}>Total Acumulado</span>
          <span className={`text-5xl font-bold ${secretary.participates !== false ? 'text-emerald-600' : 'text-red-600'}`}>{secretary.totalPoints} <span className="text-xl font-normal opacity-50">pts</span></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Column */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 h-fit no-print" ref={formTopRef}>
          <div className="flex justify-between items-start mb-4">
             <h3 className="text-lg font-bold text-gray-800 flex items-center">
                {editingLogId ? <Pencil className="mr-2 text-amber-600" size={20}/> : <PlusCircle className="mr-2 text-emerald-600" size={20}/>}
                {editingLogId ? "Editar Lançamento" : "Lançar Pontos"}
            </h3>
            {editingLogId && <button onClick={() => setEditingLogId(null)} className="text-gray-400 hover:text-gray-600 text-sm">Cancelar</button>}
          </div>
          
          <form onSubmit={handleApplyPoints} className="space-y-4">
            {saveSuccess && (
                <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg border border-emerald-200 flex items-center gap-2 animate-fade-in">
                    <CheckCircle2 size={18} />
                    <span className="text-sm font-bold">Lançamento salvo com sucesso!</span>
                </div>
            )}

            <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Data da Atividade</label>
                <input type="date" className="w-full p-3 border border-gray-200 rounded-xl outline-none text-sm" value={activityDate} onChange={e => setActivityDate(e.target.value)} required />
            </div>

            <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Tipo de Lançamento</label>
                <div className="flex bg-gray-100 p-1 rounded-xl mb-3">
                    <button type="button" onClick={() => setIsManual(false)} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${!isManual ? 'bg-white shadow text-emerald-700' : 'text-gray-500'}`}>Tabela de Regras</button>
                    <button type="button" onClick={() => setIsManual(true)} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${isManual ? 'bg-white shadow text-emerald-700' : 'text-gray-500'}`}>Valor Manual</button>
                </div>

                {!isManual ? (
                  <select className="w-full p-3 border border-gray-200 rounded-xl outline-none text-sm bg-white" value={selectedRuleId} onChange={(e) => setSelectedRuleId(e.target.value)} required>
                    <option value="">Selecione a regra...</option>
                    {availableRules.map(r => (
                        <option key={r.id} value={r.id}>({r.type === 'GAIN' ? '+' : '-'}{r.points}) {r.label}</option>
                    ))}
                  </select>
                ) : (
                  <div className="space-y-3">
                    <input type="text" className="w-full p-3 border border-gray-200 rounded-xl outline-none text-sm" placeholder="Descrição da atividade" value={customDescription} onChange={e => setCustomDescription(e.target.value)} required />
                    <input type="number" className="w-full p-3 border border-gray-200 rounded-xl outline-none text-sm" placeholder="Pontos (use negativo para perda)" value={customPoints} onChange={e => setCustomPoints(Number(e.target.value))} required />
                  </div>
                )}
            </div>

            <textarea className="w-full p-3 border border-gray-200 rounded-xl outline-none text-sm" rows={2} placeholder="Observações ou número da guia..." value={observation} onChange={e => setObservation(e.target.value)} />

            <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Certificado / Comprovante</label>
                <div className="flex items-center gap-3">
                    <button 
                        type="button" 
                        onClick={() => fileInputRef.current?.click()}
                        className={`flex-1 flex items-center justify-center gap-2 p-3 border-2 border-dashed rounded-xl transition-all ${attachment ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-emerald-300 hover:text-emerald-600'}`}
                    >
                        {attachment ? <CheckCircle2 size={18} /> : <Paperclip size={18} />}
                        <span className="text-xs font-bold truncate max-w-[200px]">{attachment ? attachment.fileName : 'Anexar Certificado (PDF/IMG)'}</span>
                    </button>
                    {attachment && (
                        <button 
                            type="button" 
                            onClick={() => {
                                setAttachment(undefined);
                                if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                            className="p-3 text-red-500 hover:bg-red-50 rounded-xl border border-red-100"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*,.pdf" 
                    onChange={handleFileChange} 
                />
            </div>

            <button type="submit" disabled={isSaving} className={`w-full py-4 text-white font-bold rounded-xl shadow-lg flex justify-center items-center gap-2 transition-all active:scale-95 ${editingLogId ? 'bg-amber-600' : 'bg-emerald-600'}`}>
              {isSaving ? <Loader2 className="animate-spin" /> : <Save size={20}/>}
              {editingLogId ? "Salvar Alterações" : "Confirmar e Gravar Pontos"}
            </button>
          </form>
        </div>

        {/* List Column */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 flex flex-col h-[600px] print:h-auto">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center border-b pb-3"><History className="mr-2 text-gray-400" size={20}/> Histórico Detalhado</h3>
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar print:overflow-visible">
            {secretary.history.length === 0 ? <p className="text-center text-gray-400 mt-10">Nenhum lançamento registrado.</p> : (
                <ul className="divide-y divide-gray-100">
                {secretary.history.map((log) => (
                    <li key={log.id} className="py-4 hover:bg-gray-50 transition-colors rounded-lg px-2 break-inside-avoid">
                    <div className="flex justify-between items-start">
                        <div className="flex-1">
                            <p className="text-[10px] font-bold text-gray-400 uppercase">{new Date(log.activityDate || log.date).toLocaleDateString('pt-BR')}</p>
                            <p className="text-sm font-bold text-gray-800">{log.description}</p>
                            {log.observation && <p className="text-xs text-gray-500 italic mt-1 bg-gray-50 p-1.5 rounded">{log.observation}</p>}
                            {log.attachment && (
                                <button 
                                    onClick={() => setViewAttachment(log.attachment!)}
                                    className="mt-2 flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded hover:bg-emerald-100 transition-colors no-print"
                                >
                                    <FileText size={12} /> Ver Certificado
                                </button>
                            )}
                        </div>
                        <div className="flex items-center gap-3 ml-4">
                            <span className={`px-2 py-1 rounded-lg text-xs font-bold ${log.type === 'GAIN' ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
                                {log.type === 'GAIN' ? '+' : '-'}{log.points}
                            </span>
                            <div className="flex gap-1 no-print">
                                <button onClick={() => startEditing(log)} className="text-gray-300 hover:text-amber-500 p-1"><Pencil size={14}/></button>
                                <button onClick={() => setDeletePointModal({ isOpen: true, logId: log.id, description: log.description, points: log.points, type: log.type })} className="text-gray-300 hover:text-red-500 p-1"><Trash2 size={14}/></button>
                            </div>
                        </div>
                    </div>
                    </li>
                ))}
                </ul>
            )}
          </div>
        </div>
      </div>

      {/* Profile Edit Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
                <h3 className="text-lg font-bold flex items-center gap-2"><User className="text-emerald-600" /> Editar Dados do Cadastro</h3>
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Nome da Secretária</label>
                            <label className="flex items-center gap-1 cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={editHasNoSecretary}
                                    onChange={e => {
                                        setEditHasNoSecretary(e.target.checked);
                                        if (e.target.checked) {
                                            setEditName('(Sem Secretária)');
                                            setEditParticipates(false);
                                        } else {
                                            setEditName('');
                                            setEditParticipates(true);
                                        }
                                    }}
                                    className="w-3 h-3 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                                />
                                <span className="text-[10px] font-bold text-gray-500 uppercase">Não possui secretária</span>
                            </label>
                        </div>
                        <input 
                            type="text" 
                            className={`w-full p-3 border rounded-xl ${editHasNoSecretary ? 'bg-gray-100 text-gray-500 italic' : 'bg-white'}`} 
                            value={editName} 
                            onChange={e => setEditName(e.target.value)} 
                            placeholder={editHasNoSecretary ? '(Sem Secretária)' : "Nome da Secretária"} 
                            disabled={editHasNoSecretary}
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Médico(s) / Consultório</label>
                        {editDoctors.map((doc, index) => (
                            <div key={index} className="flex gap-2">
                                <input 
                                    type="text" 
                                    className="flex-1 p-3 border rounded-xl" 
                                    value={doc} 
                                    onChange={e => {
                                        const newDocs = [...editDoctors];
                                        newDocs[index] = e.target.value;
                                        setEditDoctors(newDocs);
                                    }} 
                                    placeholder="Nome do Médico" 
                                />
                                {editDoctors.length > 1 && (
                                    <button 
                                        onClick={() => setEditDoctors(editDoctors.filter((_, i) => i !== index))}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                    >
                                        <X size={20} />
                                    </button>
                                )}
                            </div>
                        ))}
                        <button 
                            onClick={() => setEditDoctors([...editDoctors, ''])}
                            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                        >
                            <PlusCircle size={14} /> Adicionar outro médico
                        </button>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Participa do Programa?</label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input 
                                    type="radio" 
                                    name="editParticipates" 
                                    checked={editParticipates === true} 
                                    onChange={() => setEditParticipates(true)}
                                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="text-sm text-emerald-700 font-bold">Sim (Verde)</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input 
                                    type="radio" 
                                    name="editParticipates" 
                                    checked={editParticipates === false} 
                                    onChange={() => setEditParticipates(false)}
                                    className="w-4 h-4 text-red-600 focus:ring-red-500"
                                />
                                <span className="text-sm text-red-700 font-bold">Não (Vermelho)</span>
                            </label>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3 pt-2">
                    <button onClick={() => setIsEditingProfile(false)} className="flex-1 py-3 bg-gray-100 font-bold rounded-xl">Cancelar</button>
                    <button onClick={() => { 
                        const finalDoctorString = editDoctors.filter(d => d.trim()).join(' / ');
                        if(updateSecretaryProfile(currentCycle, secretary.id, editName, finalDoctorString, editParticipates)) { 
                            onUpdate(); 
                            setIsEditingProfile(false); 
                        } 
                    }} className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg">Salvar Alterações</button>
                </div>
            </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletePointModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl border-t-4 border-red-500">
                <h3 className="text-lg font-bold text-red-700 flex items-center gap-2"><AlertTriangle /> Cancelar Lançamento</h3>
                <p className="text-sm text-gray-600">Para cancelar o lançamento de <strong>{deletePointModal.points} pts</strong> ({deletePointModal.description}), justifique o motivo:</p>
                <textarea className="w-full p-3 border rounded-xl text-sm" placeholder="Motivo do cancelamento..." rows={3} value={deletePointJustification} onChange={e => setDeletePointJustification(e.target.value)} />
                <div className="flex gap-3">
                    <button onClick={() => setDeletePointModal({ ...deletePointModal, isOpen: false })} className="flex-1 py-3 bg-gray-100 font-bold rounded-xl">Voltar</button>
                    <button onClick={confirmDeletePoint} disabled={!deletePointJustification.trim()} className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl shadow-lg disabled:opacity-50">Excluir Registro</button>
                </div>
            </div>
        </div>
      )}

      {/* Attachment Viewer Modal */}
      {viewAttachment && (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 no-print animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[95vh]">
                <div className="p-4 border-b flex justify-between items-center">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <FileText className="text-emerald-600" /> {viewAttachment.fileName}
                    </h3>
                    <button onClick={() => setViewAttachment(null)} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>
                <div className="flex-1 overflow-auto p-4 bg-gray-100 flex justify-center items-start">
                    {viewAttachment.fileType.includes('image') ? (
                        <img src={viewAttachment.data} alt="Certificado" className="max-w-full shadow-lg rounded" />
                    ) : (
                        <iframe src={viewAttachment.data} className="w-full h-[70vh] rounded shadow-lg" title="PDF Viewer" />
                    )}
                </div>
                <div className="p-4 border-t flex justify-end gap-3">
                    <a 
                        href={viewAttachment.data} 
                        download={viewAttachment.fileName}
                        className="px-6 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                    >
                        Baixar Arquivo
                    </a>
                    <button onClick={() => setViewAttachment(null)} className="px-6 py-2 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200 transition-colors">
                        Fechar
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default SecretaryDetail;
