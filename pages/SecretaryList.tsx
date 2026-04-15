
import React, { useState } from 'react';
import { Secretary } from '../types';
import { Search, ChevronRight, User, Stethoscope, Plus, Trash2, X, Printer, AlertTriangle } from 'lucide-react';

interface SecretaryListProps {
  secretaries: Secretary[];
  onSelect: (id: string) => void;
}

const SecretaryList: React.FC<SecretaryListProps> = ({ secretaries: initialSecretaries, onSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Add Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [entries, setEntries] = useState([{ name: '', doctors: [''], participates: true, hasNoSecretary: false }]);

  const addEntryRow = () => {
    const lastDoctors = entries.length > 0 ? [...entries[entries.length - 1].doctors] : [''];
    setEntries([...entries, { name: '', doctors: lastDoctors, participates: true, hasNoSecretary: false }]);
  };

  const removeEntryRow = (index: number) => {
    if (entries.length > 1) {
      setEntries(entries.filter((_, i) => i !== index));
    }
  };

  const updateEntry = (index: number, field: 'name' | 'participates' | 'hasNoSecretary', value: any) => {
    const newEntries = [...entries];
    if (field === 'hasNoSecretary' && value === true) {
        newEntries[index] = { ...newEntries[index], [field]: value, name: '(Sem Secretária)', participates: false };
    } else if (field === 'hasNoSecretary' && value === false) {
        newEntries[index] = { ...newEntries[index], [field]: value, name: '', participates: true };
    } else {
        newEntries[index] = { ...newEntries[index], [field]: value };
    }
    setEntries(newEntries);
  };

  const addDoctorToEntry = (entryIndex: number) => {
    const newEntries = [...entries];
    newEntries[entryIndex].doctors.push('');
    setEntries(newEntries);
  };

  const removeDoctorFromEntry = (entryIndex: number, doctorIndex: number) => {
    const newEntries = [...entries];
    if (newEntries[entryIndex].doctors.length > 1) {
      newEntries[entryIndex].doctors.splice(doctorIndex, 1);
      setEntries(newEntries);
    }
  };

  const updateDoctorInEntry = (entryIndex: number, doctorIndex: number, value: string) => {
    const newEntries = [...entries];
    newEntries[entryIndex].doctors[doctorIndex] = value;
    setEntries(newEntries);
  };

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string | null; name: string }>({
    isOpen: false,
    id: null,
    name: ''
  });
  const [deleteJustification, setDeleteJustification] = useState('');
  
  const secretaries = initialSecretaries;

  // 1. Filter
  const filtered = secretaries.filter(
    s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
         s.doctor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 2. Group by Doctor
  const groupedByDoctor = filtered.reduce((acc, secretary) => {
    const doc = secretary.doctor;
    if (!acc[doc]) {
      acc[doc] = [];
    }
    acc[doc].push(secretary);
    return acc;
  }, {} as Record<string, Secretary[]>);

  // 3. Sort doctors alphabetically
  const sortedDoctors = Object.keys(groupedByDoctor).sort((a, b) => a.localeCompare(b));

  const handleDeleteClick = (id: string, name: string) => {
      setDeleteModal({ isOpen: true, id, name });
      setDeleteJustification('');
  };

  const confirmDelete = () => {
    if (deleteModal.id && deleteJustification.trim()) {
        const event = new CustomEvent('deleteSecretary', { 
            detail: { 
                id: deleteModal.id, 
                justification: deleteJustification 
            } 
        });
        window.dispatchEvent(event);
        setDeleteModal({ isOpen: false, id: null, name: '' });
        setDeleteJustification('');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header displayed ONLY when printing */}
      <div className="hidden print:block mb-8 border-b border-gray-300 pb-4">
          <h1 className="text-2xl font-bold text-gray-900">Relatório Geral de Cooperados e Secretárias</h1>
          <p className="text-sm text-gray-500">Unimed Dracena - Secretária em Foco</p>
          <p className="text-xs text-gray-400 mt-1">Gerado em: {new Date().toLocaleDateString('pt-BR')}</p>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
        <div>
            <h2 className="text-2xl font-bold text-gray-800">Cooperados e secretárias</h2>
            <p className="text-gray-500 text-sm">Gerencie o cadastro e a pontuação.</p>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto items-center">
             <div className="relative flex-1 md:w-64 no-print">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                    type="text"
                    placeholder="Buscar..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            
            <button 
                onClick={() => window.print()} 
                className="no-print bg-white hover:bg-gray-50 text-gray-600 border border-gray-200 p-2 rounded-lg flex items-center justify-center transition-colors shadow-sm"
                title="Imprimir Lista"
            >
                <Printer size={24} />
            </button>

            <button 
                onClick={() => setIsAddModalOpen(true)}
                className="no-print bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-lg flex items-center justify-center transition-colors shadow-sm"
                title="Adicionar Participante"
            >
                <Plus size={24} />
            </button>
        </div>
      </div>

      <div className="space-y-6">
        {sortedDoctors.length === 0 ? (
           <div className="bg-white rounded-xl p-12 text-center text-gray-500 border border-gray-200 flex flex-col items-center">
             <User size={48} className="text-gray-300 mb-4" />
             <p className="mb-4">Nenhuma participante encontrada.</p>
             <button 
                onClick={() => setIsAddModalOpen(true)}
                className="text-emerald-600 font-bold hover:underline no-print"
             >
                Cadastrar nova secretária
             </button>
           </div>
        ) : (
          sortedDoctors.map((doctor) => (
            <div key={doctor} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden break-inside-avoid print:shadow-none print:border-x-0 print:border-t-0 print:border-b print:border-gray-300 print:rounded-none">
              {/* Doctor Header */}
              <div className={`px-6 py-3 border-b flex items-center print:bg-gray-100 print:border-gray-200 ${
                groupedByDoctor[doctor].some(s => s.participates) 
                ? 'bg-emerald-50/50 border-emerald-100' 
                : 'bg-red-50/50 border-red-100'
              }`}>
                <Stethoscope size={18} className={`${
                  groupedByDoctor[doctor].some(s => s.participates) ? 'text-emerald-600' : 'text-red-600'
                } mr-2 print:text-black`} />
                <h3 className={`font-bold text-sm md:text-base print:text-black ${
                  groupedByDoctor[doctor].some(s => s.participates) ? 'text-emerald-900' : 'text-red-900'
                }`}>{doctor}</h3>
              </div>
              
              {/* Secretaries List */}
              <div className="divide-y divide-gray-100 print:divide-gray-200">
                {groupedByDoctor[doctor].sort((a, b) => a.name.localeCompare(b.name)).map((sec) => (
                  <div 
                    key={sec.id} 
                    className={`flex items-center justify-between p-4 transition-colors group break-inside-avoid print:p-2 ${
                      sec.participates ? 'hover:bg-emerald-50/30' : 'hover:bg-red-50/30'
                    }`}
                  >
                    <div 
                        className="flex items-center space-x-3 cursor-pointer flex-1"
                        onClick={() => onSelect(sec.id)}
                    >
                      <div className={`p-2 rounded-full transition-colors no-print ${
                        sec.participates 
                        ? 'bg-emerald-100 text-emerald-600 group-hover:bg-emerald-200' 
                        : 'bg-red-100 text-red-600 group-hover:bg-red-200'
                      }`}>
                        <User size={16} />
                      </div>
                      <span className={`font-medium print:text-black ${
                        sec.participates 
                        ? 'text-emerald-700 group-hover:text-emerald-800' 
                        : 'text-red-700 group-hover:text-red-800'
                      }`}>{sec.name}</span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <span 
                            onClick={() => onSelect(sec.id)}
                            className={`cursor-pointer inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold ${
                            sec.totalPoints > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'
                        } print:border print:border-gray-300 print:bg-white print:text-black`}>
                          {sec.totalPoints} pts
                        </span>
                        
                        <div className="flex items-center gap-2 no-print">
                             <button 
                                onClick={() => onSelect(sec.id)}
                                className="text-gray-300 hover:text-emerald-600 p-1"
                            >
                                <ChevronRight size={18} />
                            </button>
                             <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteClick(sec.id, sec.name);
                                }}
                                className="text-gray-300 hover:text-red-500 p-1"
                                title="Remover"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 no-print">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl animate-fade-in flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center shrink-0">
                    <h3 className="text-lg font-bold text-gray-800">Novo Cadastro</h3>
                    <button onClick={() => { setIsAddModalOpen(false); setEntries([{ name: '', doctors: [''], participates: true, hasNoSecretary: false }]); }} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
                    {entries.map((entry, entryIndex) => (
                        <div key={entryIndex} className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-4 relative group/row">
                            {entries.length > 1 && (
                                <button 
                                    onClick={() => removeEntryRow(entryIndex)}
                                    className="absolute -top-2 -right-2 bg-white text-red-500 border border-red-100 rounded-full p-1 shadow-sm hover:bg-red-50 transition-colors"
                                    title="Remover linha"
                                >
                                    <X size={14} />
                                </button>
                            )}
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Nome da Secretária</label>
                                        <label className="flex items-center gap-1 cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                checked={entry.hasNoSecretary}
                                                onChange={e => updateEntry(entryIndex, 'hasNoSecretary', e.target.checked)}
                                                className="w-3 h-3 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                                            />
                                            <span className="text-[10px] font-bold text-gray-500 uppercase">Não possui secretária</span>
                                        </label>
                                    </div>
                                    <input 
                                        type="text" 
                                        className={`w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm ${entry.hasNoSecretary ? 'bg-gray-100 text-gray-500 italic' : 'bg-white'}`}
                                        placeholder={entry.hasNoSecretary ? '(Sem Secretária)' : "Nome completo"}
                                        value={entry.name}
                                        onChange={e => updateEntry(entryIndex, 'name', e.target.value)}
                                        disabled={entry.hasNoSecretary}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Médico(s) / Consultório</label>
                                    {entry.doctors.map((doc, docIndex) => (
                                        <div key={docIndex} className="flex gap-2">
                                            <input 
                                                type="text" 
                                                className="flex-1 p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-sm"
                                                placeholder="Nome do médico ou clínica"
                                                value={doc}
                                                onChange={e => updateDoctorInEntry(entryIndex, docIndex, e.target.value)}
                                            />
                                            {entry.doctors.length > 1 && (
                                                <button 
                                                    onClick={() => removeDoctorFromEntry(entryIndex, docIndex)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    <button 
                                        onClick={() => addDoctorToEntry(entryIndex)}
                                        className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                                    >
                                        <Plus size={12} /> Adicionar outro médico
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Participa do Programa?</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name={`participates-${entryIndex}`} 
                                            checked={entry.participates === true} 
                                            onChange={() => updateEntry(entryIndex, 'participates', true)}
                                            className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                                        />
                                        <span className="text-xs text-emerald-700 font-bold">Sim</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name={`participates-${entryIndex}`} 
                                            checked={entry.participates === false} 
                                            onChange={() => updateEntry(entryIndex, 'participates', false)}
                                            className="w-4 h-4 text-red-600 focus:ring-red-500"
                                        />
                                        <span className="text-xs text-red-700 font-bold">Não</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    ))}

                    <button 
                        onClick={addEntryRow}
                        className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 font-bold hover:border-emerald-300 hover:text-emerald-600 hover:bg-emerald-50 transition-all flex items-center justify-center gap-2"
                    >
                        <Plus size={18} />
                        Adicionar outra linha
                    </button>
                </div>

                <div className="p-6 border-t border-gray-100 shrink-0">
                    <button 
                        onClick={() => {
                            const validEntries = entries.filter(e => e.name && e.doctors.some(d => d.trim()));
                            if (validEntries.length > 0) {
                                validEntries.forEach(entry => {
                                    const event = new CustomEvent('addSecretary', { 
                                        detail: { 
                                            name: entry.name, 
                                            doctor: entry.doctors.filter(d => d.trim()).join(' / '),
                                            participates: entry.participates
                                        } 
                                    });
                                    window.dispatchEvent(event);
                                });
                                setIsAddModalOpen(false);
                                setEntries([{ name: '', doctors: [''], participates: true, hasNoSecretary: false }]);
                            }
                        }}
                        disabled={!entries.some(e => e.name && e.doctors.some(d => d.trim()))}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-bold rounded-lg transition-colors shadow-lg"
                    >
                        Finalizar Cadastro ({entries.filter(e => e.name && e.doctors.some(d => d.trim())).length})
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Delete Justification Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 no-print">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-fade-in border-t-4 border-red-500">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-red-700 flex items-center">
                        <AlertTriangle size={20} className="mr-2" />
                        Excluir Participante
                    </h3>
                    <button onClick={() => setDeleteModal({ isOpen: false, id: null, name: '' })} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    <p className="text-gray-600">
                        Você está prestes a excluir <strong>{deleteModal.name}</strong>. Esta ação não pode ser desfeita facilmente e será registrada no histórico de exclusões.
                    </p>
                    
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">
                            Justificativa da Exclusão <span className="text-red-500">*</span>
                        </label>
                        <textarea 
                            className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-red-500"
                            placeholder="Descreva o motivo (ex: Desligamento, Erro de cadastro...)"
                            rows={3}
                            value={deleteJustification}
                            onChange={e => setDeleteJustification(e.target.value)}
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button 
                            onClick={() => setDeleteModal({ isOpen: false, id: null, name: '' })}
                            className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            onClick={confirmDelete}
                            disabled={!deleteJustification.trim()}
                            className="flex-1 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white font-bold rounded-lg transition-colors flex items-center justify-center"
                        >
                            <Trash2 size={18} className="mr-2" />
                            Confirmar Exclusão
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default SecretaryList;
