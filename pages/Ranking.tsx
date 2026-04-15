import React, { useState } from 'react';
import { Secretary } from '../types';
import { PRIZES } from '../constants';
import { Trophy, Medal, Award, Crown, Printer, Lock } from 'lucide-react';

interface RankingProps {
  secretaries: Secretary[];
}

const Ranking: React.FC<RankingProps> = ({ secretaries }) => {
  // State to track which cards are revealed
  const [revealed, setRevealed] = useState([false, false, false]);

  const toggleReveal = (index: number) => {
    const newRevealed = [...revealed];
    newRevealed[index] = !newRevealed[index];
    setRevealed(newRevealed);
  };

  // Sort by points descending, then by name
  const sortedSecretaries = [...secretaries]
    .filter(s => s.participates !== false)
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return a.name.localeCompare(b.name);
    });

  const top3 = sortedSecretaries.filter(s => s.totalPoints > 0).slice(0, 3);
  const hasPoints = top3.length > 0;

  // Helper to render the masked content
  const renderContent = (index: number, colorClass: string) => {
    const isRevealed = revealed[index];
    const data = top3[index];

    if (!isRevealed) {
      return (
        <div className="flex flex-col items-center justify-center h-full animate-fade-in py-8">
          <div className="bg-gray-100 p-4 rounded-full mb-2">
            <Lock className="text-gray-400" size={32} />
          </div>
          <span className="text-gray-400 font-medium text-sm">Clique para revelar</span>
        </div>
      );
    }

    return (
      <div className="opacity-100 relative z-0 w-full animate-fade-in flex flex-col items-center justify-center h-full">
        <h3 className={`text-xl font-bold line-clamp-2 min-h-[3.5rem] px-2 flex items-center justify-center text-center ${
          data?.participates !== false ? 'text-emerald-700' : 'text-red-700'
        }`}>
            {data?.name || '-'}
        </h3>
        <div className={`text-4xl font-bold ${colorClass} my-4`}>
            {data?.totalPoints || 0} <span className="text-base font-medium text-gray-400">pts</span>
        </div>
        <p className={`text-sm mb-4 line-clamp-2 px-4 text-center ${
          data?.participates !== false ? 'text-emerald-600/70' : 'text-red-600/70'
        }`}>{data?.doctor}</p>
      </div>
    );
  };

  // Special renderer for 1st place due to different sizes
  const renderContentFirstPlace = (index: number) => {
    const isRevealed = revealed[index];
    const data = top3[index];

    if (!isRevealed) {
        return (
          <div className="flex flex-col items-center justify-center h-full animate-fade-in py-10">
            <div className="bg-yellow-100 p-6 rounded-full mb-4">
              <Lock className="text-yellow-600" size={48} />
            </div>
            <span className="text-yellow-700/60 font-bold uppercase tracking-widest text-sm">Revelar Campeã</span>
          </div>
        );
      }
  
      return (
        <div className="opacity-100 w-full relative z-0 animate-fade-in flex flex-col items-center justify-center h-full">
          <h3 className={`text-2xl font-bold line-clamp-2 min-h-[4rem] px-2 leading-tight text-center flex items-center justify-center ${
            data?.participates !== false ? 'text-emerald-800' : 'text-red-800'
          }`}>
            {data?.name}
          </h3>
          <div className="text-6xl font-extrabold text-emerald-600 my-4 drop-shadow-sm">
            {data?.totalPoints} <span className="text-xl font-medium text-gray-400">pts</span>
          </div>
          <p className={`text-sm mb-6 line-clamp-2 px-4 text-center ${
            data?.participates !== false ? 'text-emerald-600/70' : 'text-red-600/70'
          }`}>{data?.doctor}</p>
        </div>
      );
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-3xl font-bold text-gray-800 mb-2">Ranking Oficial</h2>
           <p className="text-gray-500">Pódio das melhores colocadas no ciclo atual.</p>
        </div>
        <button 
            onClick={() => window.print()} 
            className="no-print flex items-center space-x-2 text-gray-500 hover:text-emerald-600 transition-colors bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm"
        >
            <Printer size={18} />
            <span>Imprimir</span>
        </button>
      </div>

      {!hasPoints ? (
        <div className="bg-white rounded-2xl p-16 shadow-sm border border-gray-100 text-center flex flex-col items-center justify-center">
          <div className="bg-gray-50 p-6 rounded-full mb-6">
            <Trophy className="w-16 h-16 text-gray-300" />
          </div>
          <h3 className="text-2xl font-bold text-gray-700 mb-2">Ranking Indisponível</h3>
          <p className="text-gray-400 max-w-lg mx-auto">
            O pódio será formado assim que as primeiras pontuações forem registradas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end relative mt-12 min-h-[500px]">
          
          {/* 2nd Place */}
          <div 
            onClick={() => toggleReveal(1)}
            className="order-2 md:order-1 relative transform transition-all duration-300 hover:scale-[1.02] cursor-pointer print:transform-none translate-y-0 h-full"
          >
            <div className="bg-white rounded-3xl pt-6 px-6 pb-0 shadow-xl border-t-8 border-gray-300 flex flex-col items-center text-center relative overflow-hidden h-[420px] transition-all duration-500 print:bg-white print:border-gray-300">
              
              {/* Header - Always Visible */}
              <div className="flex-none flex flex-col items-center">
                <div className="mb-4 bg-gray-50 p-4 rounded-full shadow-inner mt-2 relative z-0">
                    <Medal className="w-10 h-10 text-gray-400" />
                </div>
                <div className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-2 relative z-0">2º Lugar</div>
              </div>

              {/* Maskable Content */}
              <div className="flex-1 w-full flex flex-col justify-center">
                 {renderContent(1, 'text-gray-800')}
              </div>

              {/* Prize - Always visible (z-20) */}
              <div className="flex-none w-full py-4 border-t border-gray-100 relative z-20 bg-inherit mt-auto">
                 <span className="text-base font-bold text-gray-500 block">{PRIZES[1]?.value}</span>
              </div>
            </div>
          </div>

          {/* 1st Place */}
          <div 
            onClick={() => toggleReveal(0)}
            className="order-1 md:order-2 relative transform transition-all duration-300 hover:scale-[1.02] cursor-pointer z-10 -mt-12 md:-mt-0 print:mt-0 print:transform-none h-full"
          >
             {/* Crown Icon floating */}
            <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 print:hidden animate-bounce-slow">
                <Crown size={48} className="text-yellow-400 fill-yellow-400" />
            </div>

            <div className="bg-gradient-to-b from-white to-yellow-50/30 rounded-3xl pt-8 px-8 pb-0 shadow-2xl border-t-8 border-yellow-400 flex flex-col items-center text-center relative overflow-hidden h-[480px] transition-all duration-500 print:bg-none print:bg-white print:h-[480px]">
              
              {/* Header - Always Visible */}
              <div className="flex-none flex flex-col items-center">
                <div className="mb-6 bg-yellow-50 p-5 rounded-full border-4 border-yellow-100 shadow-inner mt-2 relative z-0">
                    <Trophy className="w-12 h-12 text-yellow-500" />
                </div>
                <div className="text-base font-bold uppercase tracking-wider text-yellow-600 mb-2 relative z-0">1º Lugar</div>
              </div>
              
              {/* Maskable Content */}
              <div className="flex-1 w-full flex flex-col justify-center">
                {renderContentFirstPlace(0)}
              </div>

              {/* Prize - Always visible (z-20) */}
              <div className="flex-none w-[120%] -ml-[10%] py-6 border-t border-yellow-100 bg-yellow-50/50 relative z-20 print:bg-white print:border-t print:border-gray-100 mt-auto">
                 <span className="text-2xl font-bold text-yellow-700 block">{PRIZES[0]?.value}</span>
              </div>
            </div>
          </div>

          {/* 3rd Place */}
          <div 
            onClick={() => toggleReveal(2)}
            className="order-3 relative transform transition-all duration-300 hover:scale-[1.02] cursor-pointer print:transform-none h-full"
          >
            <div className="bg-white rounded-3xl pt-6 px-6 pb-0 shadow-xl border-t-8 border-amber-700 flex flex-col items-center text-center relative overflow-hidden h-[420px] transition-all duration-500 print:bg-white">
              
              {/* Header - Always Visible */}
              <div className="flex-none flex flex-col items-center">
                <div className="mb-4 bg-gray-50 p-4 rounded-full shadow-inner mt-2 relative z-0">
                    <Award className="w-10 h-10 text-amber-700" />
                </div>
                <div className="text-sm font-bold uppercase tracking-wider text-amber-800 mb-2 relative z-0">3º Lugar</div>
              </div>
              
              {/* Maskable Content */}
              <div className="flex-1 w-full flex flex-col justify-center">
                {renderContent(2, 'text-gray-800')}
              </div>

              {/* Prize - Always visible (z-20) */}
              <div className="flex-none w-full py-4 border-t border-gray-100 relative z-20 bg-inherit mt-auto">
                 <span className="text-base font-bold text-gray-500 block">{PRIZES[2]?.value}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ranking;