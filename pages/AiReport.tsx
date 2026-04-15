import React, { useState } from 'react';
import { Secretary } from '../types';
import { generatePerformanceReport } from '../services/geminiService';
import { Sparkles, Loader2, FileText, Printer } from 'lucide-react';

interface AiReportProps {
  secretaries: Secretary[];
}

const AiReport: React.FC<AiReportProps> = ({ secretaries }) => {
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    const result = await generatePerformanceReport(secretaries);
    setReport(result);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-end mb-4 no-print">
         {report && (
            <button 
                onClick={() => window.print()}
                className="flex items-center space-x-2 text-gray-500 hover:text-emerald-600 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm transition-colors"
            >
                <Printer size={18} />
                <span>Imprimir Relatório</span>
            </button>
         )}
      </div>

      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden no-print">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Sparkles className="text-yellow-300" /> Relatório Inteligente
          </h2>
          <p className="text-emerald-50 mb-6 max-w-xl">
            Utilize a inteligência artificial para analisar o desempenho do programa, 
            identificar as líderes e gerar mensagens motivacionais para a equipe.
          </p>
          
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="bg-white text-emerald-700 font-bold py-3 px-6 rounded-lg shadow-md hover:bg-emerald-50 transition-all flex items-center disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin mr-2" /> Analisando Dados...
              </>
            ) : (
              <>
                <FileText className="mr-2" /> Gerar Relatório Agora
              </>
            )}
          </button>
        </div>
        
        {/* Decorative circle */}
        <div className="absolute -right-10 -bottom-20 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
      </div>

      {report && (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 animate-fade-in print:shadow-none print:border-none">
          <div className="print:hidden mb-4 text-xs text-gray-400 uppercase tracking-widest font-bold border-b border-gray-100 pb-2">
              Pré-visualização do Relatório
          </div>
          <div className="prose prose-emerald max-w-none">
            {/* Simple markdown rendering without external lib heavy dep if possible, but standard is fine */}
             <div className="whitespace-pre-line leading-relaxed text-gray-700">
                {report.split('\n').map((line, i) => {
                  if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-gray-900 mt-4 mb-2">{line.replace('# ', '')}</h1>
                  if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-bold text-gray-800 mt-4 mb-2">{line.replace('## ', '')}</h2>
                  if (line.startsWith('* ') || line.startsWith('- ')) return <li key={i} className="ml-4">{line.replace(/[*|-] /, '')}</li>
                  return <p key={i} className="mb-2">{line}</p>
                })}
             </div>
          </div>
          <div className="mt-8 pt-4 border-t border-gray-100 text-center text-gray-400 text-xs hidden print:block">
             Relatório gerado automaticamente pelo sistema Secretária em Foco - Unimed Dracena
          </div>
        </div>
      )}
    </div>
  );
};

export default AiReport;