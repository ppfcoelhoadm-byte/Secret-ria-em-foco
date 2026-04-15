
import React, { useMemo, useState } from 'react';
import { Secretary } from '../types';
import { POINT_RULES, AVAILABLE_CYCLES } from '../constants';
import { getSecretaries } from '../services/storage';
import { CheckCircle, AlertCircle, Users, BarChart3, TrendingDown, TrendingUp, Printer, ArrowRight, ArrowUpRight, ArrowDownRight, Activity, X, Calendar, BookOpen, Stethoscope, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  secretaries: Secretary[];
  currentCycle: string;
}

interface ActivityDetail {
  secretaryName: string;
  doctor: string;
  date: string;
  points: number;
  observation?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ secretaries, currentCycle }) => {
  // Modal State
  const [selectedActivity, setSelectedActivity] = useState<{
    name: string;
    type: 'GAIN' | 'LOSS';
    details: ActivityDetail[];
  } | null>(null);

  const [selectedOverview, setSelectedOverview] = useState<{
    title: string;
    items: { name: string; subtext?: string }[];
    icon: React.ReactNode;
    colorClass: string;
  } | null>(null);

  // Sort by points descending, then by name
  const sortedSecretaries = [...secretaries]
    .filter(s => s.participates !== false)
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return a.name.localeCompare(b.name);
    });

  const hasPoints = sortedSecretaries.some(s => s.totalPoints !== 0);
  const gainsRules = POINT_RULES.filter(r => r.type === 'GAIN');
  const lossesRules = POINT_RULES.filter(r => r.type === 'LOSS');

  // --- DOCTOR RANKING LOGIC ---
  const doctorRanking = useMemo(() => {
    const doctorEventsMap = new Map<string, Map<string, number>>();
    const courseRules = POINT_RULES.filter(r => r.category === 'COURSE_VIRTUAL' || r.category === 'COURSE_PRESENTIAL');
    const courseDescriptions = new Set(courseRules.map(r => r.label));

    secretaries.forEach(sec => {
      // Split doctors by " / "
      const doctors = sec.doctor.split('/').map(d => d.trim()).filter(d => d !== '');
      
      sec.history.forEach(log => {
        if (courseDescriptions.has(log.description)) {
          doctors.forEach(doc => {
            if (!doctorEventsMap.has(doc)) {
              doctorEventsMap.set(doc, new Map<string, number>());
            }
            const events = doctorEventsMap.get(doc)!;
            // Rule: 10 points per event, take highest if multiple secretaries (though here it's usually fixed)
            // We'll store 10 as the value for each unique event
            events.set(log.description, 10);
          });
        }
      });
    });

    const ranking = Array.from(doctorEventsMap.entries()).map(([name, events]) => {
      const totalPoints = Array.from(events.values()).reduce((sum, p) => sum + p, 0);
      
      // Find top secretary for this doctor
      const doctorSecretaries = secretaries.filter(s => 
        s.doctor.split('/').map(d => d.trim()).includes(name)
      );
      const topSecretary = doctorSecretaries.length > 0 
        ? doctorSecretaries.sort((a, b) => b.totalPoints - a.totalPoints)[0].name 
        : '-';

      return { name, totalPoints, eventCount: events.size, topSecretary };
    });

    return ranking.sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      const cleanName = (name: string) => name.replace(/^(Dr\.|Dra\.|Dr|Dra)\s+/i, '').trim();
      return cleanName(a.name).localeCompare(cleanName(b.name));
    });
  }, [secretaries]);

  // --- OVERVIEW STATS ---
  const overviewStats = useMemo(() => {
    const realSecretaries = secretaries.filter(s => s.name !== '(Sem Secretária)');
    const totalSecretariesList = realSecretaries.map(s => ({ name: s.name, subtext: s.doctor })).sort((a, b) => a.name.localeCompare(b.name));
    const participatingList = realSecretaries.filter(s => s.participates !== false).map(s => ({ name: s.name, subtext: s.doctor })).sort((a, b) => a.name.localeCompare(b.name));
    const nonParticipatingList = realSecretaries.filter(s => s.participates === false).map(s => ({ name: s.name, subtext: s.doctor })).sort((a, b) => a.name.localeCompare(b.name));
    
    const doctorSet = new Set<string>();
    secretaries.forEach(s => {
      s.doctor.split('/').forEach(d => {
        const trimmed = d.trim();
        if (trimmed) doctorSet.add(trimmed);
      });
    });
    const doctorsList = Array.from(doctorSet).map(name => {
        const rankInfo = doctorRanking.find(r => r.name === name);
        return { 
            name, 
            subtext: rankInfo ? `Top Secretária: ${rankInfo.topSecretary}` : 'Sem pontuação'
        };
    }).sort((a, b) => {
      const cleanName = (name: string) => name.replace(/^(Dr\.|Dra\.|Dr|Dra)\s+/i, '').trim();
      return cleanName(a.name).localeCompare(cleanName(b.name));
    });

    const totalDoctorPoints = doctorRanking.reduce((sum, doc) => sum + doc.totalPoints, 0);

    return {
      totalSecretaries: totalSecretariesList.length,
      totalSecretariesList,
      participating: participatingList.length,
      participatingList,
      nonParticipating: nonParticipatingList.length,
      nonParticipatingList,
      totalDoctors: doctorsList.length,
      doctorsList,
      totalDoctorPoints
    };
  }, [secretaries, doctorRanking]);

  // --- COMPARATIVE LOGIC ---
  const { prevCycleLabel, comparisonData } = useMemo(() => {
    const currentIndex = AVAILABLE_CYCLES.indexOf(currentCycle);
    const prevCycle = currentIndex > 0 ? AVAILABLE_CYCLES[currentIndex - 1] : null;
    
    if (!prevCycle) {
        return { prevCycleLabel: null, comparisonData: null };
    }

    const prevSecretaries = getSecretaries(prevCycle);
    
    // 1. Participant Count Comparison
    const currentCount = secretaries.filter(s => s.participates !== false).length;
    const prevCount = prevSecretaries.filter(s => s.participates !== false).length;
    const countDiff = currentCount - prevCount;
    
    // 2. Top Activity Logic (Helper)
    const getTopActivity = (secs: Secretary[], type: 'GAIN' | 'LOSS') => {
        const map = new Map<string, number>();
        secs.filter(s => s.participates !== false).forEach(s => s.history.forEach(h => {
            if (h.type === type) {
                const current = map.get(h.description) || 0;
                map.set(h.description, current + Math.abs(h.points));
            }
        }));
        if (map.size === 0) return { name: '-', value: 0 };
        const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
        return { name: sorted[0][0], value: sorted[0][1] };
    };

    const currentTopGain = getTopActivity(secretaries, 'GAIN');
    const prevTopGain = getTopActivity(prevSecretaries, 'GAIN');
    
    const currentTopLoss = getTopActivity(secretaries, 'LOSS');
    const prevTopLoss = getTopActivity(prevSecretaries, 'LOSS');

    return {
        prevCycleLabel: prevCycle,
        comparisonData: {
            participants: { current: currentCount, prev: prevCount, diff: countDiff },
            topGain: { current: currentTopGain, prev: prevTopGain },
            topLoss: { current: currentTopLoss, prev: prevTopLoss }
        }
    };
  }, [currentCycle, secretaries]);


  // --- CHART LOGIC ---
  // Chart Data: Top 10 Secretaries
  const chartDataTop = sortedSecretaries
    .slice(0, 10)
    .map(s => ({
      name: s.name.split(' ')[0], // First name for x-axis
      fullName: s.name,
      doctor: s.doctor, // Added doctor name
      points: s.totalPoints
    }));

  // Aggregation Logic for Current Charts
  const gainCountMap = new Map<string, number>();
  const lossCountMap = new Map<string, number>();
  
  // New Map for Participant Counts (Quantity of UNIQUE people)
  const participationMap = new Map<string, Set<string>>();

  secretaries.filter(s => s.participates !== false).forEach(sec => {
    sec.history.forEach(h => {
        if(h.type === 'GAIN') {
            // Points sum
            const currentPoints = gainCountMap.get(h.description) || 0;
            gainCountMap.set(h.description, currentPoints + h.points);
            
            // Unique Participants Set
            if (!participationMap.has(h.description)) {
                participationMap.set(h.description, new Set());
            }
            participationMap.get(h.description)?.add(sec.name);

        } else if (h.type === 'LOSS') {
            const current = lossCountMap.get(h.description) || 0;
            // Store absolute value for the chart
            lossCountMap.set(h.description, current + Math.abs(h.points));
        }
    });
  });

  // Chart Data: Top Activities (Points Generated)
  const chartDataGains = Array.from(gainCountMap.entries())
    .map(([name, value]) => ({ 
        name: name.length > 20 ? name.substring(0, 20) + '...' : name, 
        fullName: name, 
        value 
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Chart Data: Participant Counts (All Courses)
  const chartDataParticipation = Array.from(participationMap.entries())
    .map(([name, set]) => ({
        name: name,
        shortName: name.length > 35 ? name.substring(0, 35) + '...' : name,
        value: set.size
    }))
    .sort((a, b) => b.value - a.value);

  // Chart Data: Top Penalties (Losses)
  const chartDataLosses = Array.from(lossCountMap.entries())
    .map(([name, value]) => ({ 
        name: name.length > 20 ? name.substring(0, 20) + '...' : name, 
        fullName: name, 
        value 
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      // Determine chart type based on data keys
      const isTopChart = payload[0].payload.doctor !== undefined;
      const isParticipationChart = payload[0].payload.shortName !== undefined;
      const isInteractive = !isTopChart; 

      return (
        <div className="bg-white p-3 border border-gray-100 shadow-lg rounded-lg text-sm z-50 max-w-xs">
          <p className="font-bold text-gray-800">
             {isParticipationChart ? payload[0].payload.name : payload[0].payload.fullName}
          </p>
          
          {/* Show Doctor Name only for the Top 10 Chart */}
          {isTopChart && (
            <p className="text-xs text-gray-500 mb-2 pb-2 border-b border-gray-50">
                {payload[0].payload.doctor}
            </p>
          )}

          <p className={`font-medium ${!isTopChart ? 'mt-1' : ''}`} style={{ color: payload[0].color }}>
            {payload[0].value} {isParticipationChart ? 'participantes' : `pontos ${payload[0].dataKey === 'points' ? '' : 'acumulados'}`}
          </p>
          
          {isInteractive && (
             <p className="text-xs text-emerald-600 font-bold mt-2 border-t border-gray-50 pt-1 flex items-center animate-pulse">
                 <Users size={12} className="mr-1"/> 
                 {isParticipationChart ? 'Clique na barra para ver lista' : 'Clique para ver detalhes'}
             </p>
          )}
        </div>
      );
    }
    return null;
  };

  const handleBarClick = (data: any, type: 'GAIN' | 'LOSS') => {
      if (!data) return;
      // Handle both shortName (Participation Chart) and fullName (Other charts) structures
      // Note: In Participation chart, `name` is full name. In Gains chart, `fullName` is full name.
      const activityName = data.fullName || data.name;
      
      const details: ActivityDetail[] = [];
      secretaries.forEach(sec => {
          sec.history.forEach(h => {
              if (h.description === activityName && h.type === type) {
                  details.push({
                      secretaryName: sec.name,
                      doctor: sec.doctor,
                      date: h.activityDate || h.date,
                      points: h.points,
                      observation: h.observation
                  });
              }
          });
      });

      setSelectedActivity({
          name: activityName,
          type,
          details: details.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      });
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Painel de Controle</h2>
          <p className="text-gray-500">Indicadores de desempenho do ciclo {currentCycle}.</p>
        </div>
        <button 
            onClick={() => window.print()} 
            className="no-print flex items-center space-x-2 text-gray-500 hover:text-emerald-600 transition-colors bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm"
        >
            <Printer size={18} />
            <span>Imprimir</span>
        </button>
      </div>

      {/* Overview Stats Section */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 no-print">
          <div 
            onClick={() => setSelectedOverview({
                title: 'Médicos Cooperados',
                items: overviewStats.doctorsList,
                icon: <Stethoscope size={24} />,
                colorClass: 'text-blue-600 bg-blue-50'
            })}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 flex items-center gap-4 cursor-pointer hover:border-blue-200 hover:shadow-md transition-all group"
          >
              <div className="bg-blue-50 p-3 rounded-xl text-blue-600 group-hover:scale-110 transition-transform">
                  <Stethoscope size={24} />
              </div>
              <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Médicos Cooperados</p>
                  <h3 className="text-2xl font-bold text-gray-800">{overviewStats.totalDoctors}</h3>
              </div>
          </div>
          <div 
            onClick={() => setSelectedOverview({
                title: 'Total de Secretárias',
                items: overviewStats.totalSecretariesList,
                icon: <Users size={24} />,
                colorClass: 'text-emerald-600 bg-emerald-50'
            })}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 flex items-center gap-4 cursor-pointer hover:border-emerald-200 hover:shadow-md transition-all group"
          >
              <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600 group-hover:scale-110 transition-transform">
                  <Users size={24} />
              </div>
              <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Secretárias</p>
                  <h3 className="text-2xl font-bold text-gray-800">{overviewStats.totalSecretaries}</h3>
              </div>
          </div>
          <div 
            onClick={() => setSelectedOverview({
                title: 'Secretárias Participantes',
                items: overviewStats.participatingList,
                icon: <CheckCircle size={24} />,
                colorClass: 'text-emerald-700 bg-emerald-100'
            })}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 flex items-center gap-4 cursor-pointer hover:border-emerald-300 hover:shadow-md transition-all group"
          >
              <div className="bg-emerald-100 p-3 rounded-xl text-emerald-700 group-hover:scale-110 transition-transform">
                  <CheckCircle size={24} />
              </div>
              <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Secretárias Participantes</p>
                  <h3 className="text-2xl font-bold text-emerald-700">{overviewStats.participating}</h3>
              </div>
          </div>
          <div 
            onClick={() => setSelectedOverview({
                title: 'Secretárias Não Participantes',
                items: overviewStats.nonParticipatingList,
                icon: <X size={24} />,
                colorClass: 'text-red-600 bg-red-50'
            })}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 flex items-center gap-4 cursor-pointer hover:border-red-200 hover:shadow-md transition-all group"
          >
              <div className="bg-red-50 p-3 rounded-xl text-red-600 group-hover:scale-110 transition-transform">
                  <X size={24} />
              </div>
              <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Secretárias Não Participantes</p>
                  <h3 className="text-2xl font-bold text-red-600">{overviewStats.nonParticipating}</h3>
              </div>
          </div>
          <div 
            onClick={() => setSelectedOverview({
                title: 'Pontuação cooperado participativo',
                items: doctorRanking.map(d => ({ 
                    name: d.name, 
                    subtext: `Pontos: ${d.totalPoints} | Top Secretária: ${d.topSecretary}` 
                })),
                icon: <Award size={24} />,
                colorClass: 'text-blue-700 bg-blue-100'
            })}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 flex items-center gap-4 cursor-pointer hover:border-blue-300 hover:shadow-md transition-all group"
          >
              <div className="bg-blue-100 p-3 rounded-xl text-blue-700 group-hover:scale-110 transition-transform">
                  <Award size={24} />
              </div>
              <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cooperado Participativo</p>
                  <h3 className="text-2xl font-bold text-blue-700">{overviewStats.totalDoctorPoints}</h3>
              </div>
          </div>
      </section>

      {/* Overview Stats Section (Print Version) */}
      <section className="hidden print:grid grid-cols-5 gap-4">
          <div className="border border-gray-200 p-4 rounded-xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Médicos Cooperados</p>
              <h3 className="text-xl font-bold">{overviewStats.totalDoctors}</h3>
          </div>
          <div className="border border-gray-200 p-4 rounded-xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Total Secretárias</p>
              <h3 className="text-xl font-bold">{overviewStats.totalSecretaries}</h3>
          </div>
          <div className="border border-gray-200 p-4 rounded-xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Secretárias Participantes</p>
              <h3 className="text-xl font-bold">{overviewStats.participating}</h3>
          </div>
          <div className="border border-gray-200 p-4 rounded-xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Secretárias Não Participantes</p>
              <h3 className="text-xl font-bold">{overviewStats.nonParticipating}</h3>
          </div>
          <div className="border border-gray-200 p-4 rounded-xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Cooperado Participativo</p>
              <h3 className="text-xl font-bold">{overviewStats.totalDoctorPoints}</h3>
          </div>
      </section>

      {/* Comparison Section - Show if previous cycle exists */}
      {comparisonData && prevCycleLabel && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 break-inside-avoid">
            {/* Participants Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 relative overflow-hidden">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Inscritas no Ciclo Atual vs Ciclos Anteriores</p>
                        <h3 className="text-3xl font-bold text-gray-800 mt-1">{comparisonData.participants.current}</h3>
                    </div>
                    <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600">
                        <Users size={24} />
                    </div>
                </div>
                <div className="flex items-center text-sm">
                    {comparisonData.participants.diff > 0 ? (
                        <ArrowUpRight size={16} className="text-emerald-500 mr-1" />
                    ) : comparisonData.participants.diff < 0 ? (
                        <ArrowDownRight size={16} className="text-red-500 mr-1" />
                    ) : (
                        <ArrowRight size={16} className="text-gray-400 mr-1" />
                    )}
                    <span className={comparisonData.participants.diff > 0 ? 'text-emerald-600 font-bold' : 'text-gray-500 font-medium'}>
                        {comparisonData.participants.diff > 0 ? '+' : ''}{comparisonData.participants.diff} 
                    </span>
                    <span className="text-gray-400 ml-1">vs ciclo {prevCycleLabel} ({comparisonData.participants.prev})</span>
                </div>
            </div>

            {/* Top Activity Comparison */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 relative overflow-hidden">
                <div className="flex justify-between items-start mb-2">
                     <div>
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Maior Engajamento</p>
                    </div>
                    <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                        <Activity size={24} />
                    </div>
                </div>
                
                <div className="space-y-3 mt-2">
                    <div className="relative pl-3 border-l-2 border-blue-500">
                        <p className="text-xs text-blue-600 font-bold mb-0.5">{currentCycle}</p>
                        <p className="text-sm font-medium text-gray-800 truncate" title={comparisonData.topGain.current.name}>
                            {comparisonData.topGain.current.name}
                        </p>
                        <p className="text-xs text-gray-400">{comparisonData.topGain.current.value} pts gerados</p>
                    </div>
                    <div className="relative pl-3 border-l-2 border-gray-200">
                         <p className="text-xs text-gray-400 font-bold mb-0.5">{prevCycleLabel}</p>
                         <p className="text-sm font-medium text-gray-500 truncate" title={comparisonData.topGain.prev.name}>
                             {comparisonData.topGain.prev.name}
                         </p>
                         <p className="text-xs text-gray-400">{comparisonData.topGain.prev.value} pts gerados</p>
                    </div>
                </div>
            </div>

            {/* Top Penalty Comparison */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 relative overflow-hidden">
                <div className="flex justify-between items-start mb-2">
                     <div>
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Principal Penalidade</p>
                    </div>
                    <div className="bg-red-50 p-2 rounded-lg text-red-600">
                        <AlertCircle size={24} />
                    </div>
                </div>
                
                <div className="space-y-3 mt-2">
                    <div className="relative pl-3 border-l-2 border-red-500">
                        <p className="text-xs text-red-600 font-bold mb-0.5">{currentCycle}</p>
                        <p className="text-sm font-medium text-gray-800 truncate" title={comparisonData.topLoss.current.name}>
                            {comparisonData.topLoss.current.name}
                        </p>
                        <p className="text-xs text-gray-400">{comparisonData.topLoss.current.value} pts perdidos</p>
                    </div>
                    <div className="relative pl-3 border-l-2 border-gray-200">
                         <p className="text-xs text-gray-400 font-bold mb-0.5">{prevCycleLabel}</p>
                         <p className="text-sm font-medium text-gray-500 truncate" title={comparisonData.topLoss.prev.name}>
                             {comparisonData.topLoss.prev.name}
                         </p>
                         <p className="text-xs text-gray-400">{comparisonData.topLoss.prev.value} pts perdidos</p>
                    </div>
                </div>
            </div>
        </section>
      )}

      {/* Charts Section - Only visible if there are points */}
      <section>
        {!hasPoints ? (
             <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center flex flex-col items-center justify-center mt-6">
                <div className="bg-gray-50 p-6 rounded-full mb-4">
                    <BarChart3 className="w-12 h-12 text-gray-300" />
                </div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">Aguardando Início das Pontuações</h3>
                <p className="text-gray-400 max-w-lg mx-auto">
                    Os gráficos e o ranking serão gerados automaticamente assim que as atividades começarem a ser pontuadas.
                </p>
            </div>
        ) : (
            <div className="space-y-8">
                {/* Row 1: Top 10 Secretaries (Full Width) */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 break-inside-avoid">
                    <div className="flex items-center mb-6 border-b border-gray-100 pb-4">
                        <div className="bg-emerald-100 p-2 rounded-lg mr-3">
                            <BarChart3 className="text-emerald-700" size={20} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">Ranking Atual (Top 10)</h3>
                            <p className="text-xs text-gray-400">Secretárias com maior pontuação acumulada</p>
                        </div>
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartDataTop} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f0fdf4' }} />
                                <Bar dataKey="points" radius={[4, 4, 0, 0]}>
                                    {chartDataTop.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index < 3 ? '#fbbf24' : '#10b981'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* NEW CHART: Full Participation List (Quantity) */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 break-inside-avoid">
                    <div className="flex items-center mb-6 border-b border-gray-100 pb-4">
                        <div className="bg-indigo-100 p-2 rounded-lg mr-3">
                            <BookOpen className="text-indigo-700" size={20} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">Adesão aos Cursos e Eventos</h3>
                            <p className="text-xs text-gray-400">Quantidade total de participantes em cada atividade realizada (Lista Completa). <br/><span className="text-indigo-600 font-bold">Clique na barra para ver os nomes.</span></p>
                        </div>
                    </div>
                    {/* Dynamic Height based on number of items to prevent squishing */}
                    <div style={{ height: `${Math.max(400, chartDataParticipation.length * 40)}px` }} className="w-full">
                         {chartDataParticipation.length > 0 ? (
                             <ResponsiveContainer width="100%" height="100%">
                                <BarChart 
                                    data={chartDataParticipation} 
                                    layout="vertical" 
                                    margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                                    <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
                                    <YAxis 
                                        dataKey="shortName" 
                                        type="category" 
                                        width={250} 
                                        tick={{ fontSize: 11, fill: '#4b5563', fontWeight: 500 }} 
                                        axisLine={false} 
                                        tickLine={false} 
                                    />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#e0e7ff' }} />
                                    <Bar 
                                        dataKey="value" 
                                        fill="#6366f1" 
                                        radius={[0, 4, 4, 0]} 
                                        barSize={20} 
                                        cursor="pointer"
                                        onClick={(data) => handleBarClick(data, 'GAIN')}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                         ) : (
                            <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                                Nenhuma atividade registrada ainda.
                            </div>
                         )}
                    </div>
                </div>

                {/* Row 2: Gains vs Losses (Points View) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Top Activities Chart (Points) */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 break-inside-avoid">
                        <div className="flex items-center mb-6 border-b border-gray-100 pb-4">
                            <div className="bg-blue-100 p-2 rounded-lg mr-3">
                                <TrendingUp className="text-blue-700" size={20} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">Pontuação Gerada</h3>
                                <p className="text-xs text-gray-400">Atividades que somaram mais pontos no total (Top 5).</p>
                            </div>
                        </div>
                         <div className="h-64 w-full cursor-pointer">
                            {chartDataGains.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart 
                                        data={chartDataGains} 
                                        layout="vertical" 
                                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }} axisLine={false} tickLine={false} />
                                        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#eff6ff' }} />
                                        <Bar 
                                            dataKey="value" 
                                            fill="#3b82f6" 
                                            radius={[0, 4, 4, 0]} 
                                            barSize={24} 
                                            cursor="pointer"
                                            onClick={(data) => handleBarClick(data, 'GAIN')}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                                    Nenhuma atividade registrada ainda.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Top Penalties Chart */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 break-inside-avoid">
                        <div className="flex items-center mb-6 border-b border-gray-100 pb-4">
                            <div className="bg-red-100 p-2 rounded-lg mr-3">
                                <TrendingDown className="text-red-700" size={20} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">Principais Penalidades ({currentCycle})</h3>
                                <p className="text-xs text-gray-400">Infrações que mais causaram perda de pontos. Clique para detalhes.</p>
                            </div>
                        </div>
                         <div className="h-64 w-full cursor-pointer">
                            {chartDataLosses.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart 
                                        data={chartDataLosses} 
                                        layout="vertical" 
                                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }} axisLine={false} tickLine={false} />
                                        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#fef2f2' }} />
                                        <Bar 
                                            dataKey="value" 
                                            fill="#ef4444" 
                                            radius={[0, 4, 4, 0]} 
                                            barSize={24} 
                                            cursor="pointer"
                                            onClick={(data) => handleBarClick(data, 'LOSS')}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                                    Nenhuma penalidade registrada ainda.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Full Ranking List */}
          <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[600px] print:h-auto break-before-page">
            <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-gray-800 flex items-center">
                        <Users className="mr-2 text-gray-500" size={20} />
                        Relação de Pontuação
                    </h3>
                    <p className="text-sm text-gray-500">Classificação geral de todas as participantes</p>
                </div>
            </div>
            <div className="overflow-y-auto flex-1 p-0 custom-scrollbar print:overflow-visible">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-white sticky top-0 z-10 shadow-sm print:static print:shadow-none">
                        <tr>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50 w-16 text-center">Pos</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">Participante</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50 text-right">Pts</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {sortedSecretaries.map((sec, index) => (
                            <tr key={sec.id} className={`transition-colors group break-inside-avoid ${
                                sec.participates ? 'hover:bg-emerald-50' : 'hover:bg-red-50'
                            }`}>
                                <td className="px-6 py-4 text-center">
                                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                                        index < 3 && hasPoints
                                            ? index === 0 ? 'bg-yellow-100 text-yellow-700' 
                                            : index === 1 ? 'bg-gray-200 text-gray-700'
                                            : 'bg-amber-100 text-amber-800'
                                            : 'bg-gray-100 text-gray-400'
                                    }`}>
                                        {index + 1}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className={`font-semibold transition-colors ${
                                        sec.participates ? 'text-emerald-700 group-hover:text-emerald-800' : 'text-red-700 group-hover:text-red-800'
                                    }`}>{sec.name}</div>
                                    <div className={`text-xs truncate max-w-[280px] ${
                                        sec.participates ? 'text-emerald-600/60' : 'text-red-600/60'
                                    }`}>{sec.doctor}</div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${sec.totalPoints > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'}`}>
                                        {sec.totalPoints}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </section>

          {/* Doctor Ranking List */}
          <section id="doctor-ranking-section" className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[600px] print:h-auto break-before-page">
            <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-gray-800 flex items-center">
                        <Stethoscope className="mr-2 text-blue-500" size={20} />
                        Ranking Cooperado Participativo
                    </h3>
                    <p className="text-sm text-gray-500">Pontuação por participação em cursos Unimed</p>
                </div>
                <button 
                    onClick={() => {
                        const printContents = document.getElementById('doctor-ranking-section')?.innerHTML;
                        const originalContents = document.body.innerHTML;
                        if (printContents) {
                            document.body.innerHTML = `
                                <div style="padding: 40px; font-family: sans-serif;">
                                    <h1 style="text-align: center; color: #1e40af; margin-bottom: 20px;">Relatório Cooperado Participativo</h1>
                                    <p style="text-align: center; color: #6b7280; margin-bottom: 40px;">Ciclo: ${currentCycle}</p>
                                    ${printContents.replace(/h-\[600px\]/g, '').replace(/overflow-y-auto/g, '')}
                                </div>
                            `;
                            window.print();
                            document.body.innerHTML = originalContents;
                            window.location.reload(); // Reload to restore React state/events
                        }
                    }}
                    className="no-print flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 text-sm font-bold"
                >
                    <Printer size={16} />
                    <span>Gerar Relatório</span>
                </button>
            </div>
            <div className="overflow-y-auto flex-1 p-0 custom-scrollbar print:overflow-visible">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-white sticky top-0 z-10 shadow-sm print:static print:shadow-none">
                        <tr>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50 w-16 text-center">Pos</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">Médico</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50 text-right">Eventos</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50 text-right">Pts</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {doctorRanking.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-10 text-center text-gray-400 italic">Nenhuma pontuação registrada para médicos ainda.</td>
                            </tr>
                        ) : (
                            doctorRanking.map((doc, index) => (
                                <tr key={doc.name} className="hover:bg-blue-50 transition-colors group break-inside-avoid">
                                    <td className="px-6 py-4 text-center">
                                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                                            index < 3
                                                ? index === 0 ? 'bg-yellow-100 text-yellow-700' 
                                                : index === 1 ? 'bg-gray-200 text-gray-700'
                                                : 'bg-amber-100 text-amber-800'
                                                : 'bg-gray-100 text-gray-400'
                                        }`}>
                                            {index + 1}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-gray-700 group-hover:text-blue-800">{doc.name}</div>
                                        <div className="text-[10px] text-gray-400 font-medium">Top Secretária: {doc.topSecretary}</div>
                                    </td>
                                    <td className="px-6 py-4 text-right text-gray-500 text-sm">
                                        {doc.eventCount}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <span className="inline-block px-3 py-1 rounded-full text-sm font-bold bg-blue-100 text-blue-700">
                                            {doc.totalPoints}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
          </section>
      </div>

      {/* Rules / Activities Reference */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-8 mt-8">
             <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden break-inside-avoid">
                <div className="p-6 border-b border-gray-100 bg-emerald-50">
                    <h3 className="text-lg font-bold text-emerald-900 flex items-center">
                        <CheckCircle className="mr-2 text-emerald-600" size={20} />
                        Tabela de Pontos (Ganhos)
                    </h3>
                </div>
                <div className="divide-y divide-gray-50">
                    {gainsRules.map(rule => (
                        <div key={rule.id} className="p-4 hover:bg-gray-50 transition-colors flex justify-between items-start gap-4 break-inside-avoid">
                            <span className="text-sm text-gray-700 font-medium">{rule.label}</span>
                            <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full whitespace-nowrap">
                                +{rule.points}
                            </span>
                        </div>
                    ))}
                </div>
             </div>

             <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden break-inside-avoid">
                <div className="p-6 border-b border-gray-100 bg-red-50">
                    <h3 className="text-lg font-bold text-red-900 flex items-center">
                        <AlertCircle className="mr-2 text-red-600" size={20} />
                        Tabela de Penalidades
                    </h3>
                </div>
                <div className="divide-y divide-gray-50">
                    {lossesRules.map(rule => (
                        <div key={rule.id} className="p-4 hover:bg-gray-50 transition-colors flex justify-between items-start gap-4 break-inside-avoid">
                            <span className="text-sm text-gray-700 font-medium">{rule.label}</span>
                            <span className="text-xs font-bold bg-red-100 text-red-700 px-3 py-1 rounded-full whitespace-nowrap">
                                -{rule.points}
                            </span>
                        </div>
                    ))}
                </div>
             </div>
      </section>

      {/* Details Modal */}
      {selectedActivity && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 animate-fade-in no-print">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[85vh]">
                <div className={`p-6 border-b flex justify-between items-center ${selectedActivity.type === 'GAIN' ? 'bg-blue-50 border-blue-100' : 'bg-red-50 border-red-100'}`}>
                    <div>
                        <h3 className={`text-xl font-bold ${selectedActivity.type === 'GAIN' ? 'text-blue-900' : 'text-red-900'}`}>
                            {selectedActivity.name}
                        </h3>
                        <p className={`text-sm ${selectedActivity.type === 'GAIN' ? 'text-blue-600' : 'text-red-600'}`}>
                            Lista de Participantes • {selectedActivity.details.length} registro(s)
                        </p>
                    </div>
                    <button onClick={() => setSelectedActivity(null)} className="text-gray-400 hover:text-gray-600 bg-white p-1 rounded-full">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-0 custom-scrollbar">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Data</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Nome</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Obs / Guia</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase text-right">Pts</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {selectedActivity.details.map((detail, idx) => (
                                <tr key={idx} className="hover:bg-gray-50">
                                    <td className="px-6 py-3 text-sm text-gray-500 whitespace-nowrap">
                                        {new Date(detail.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                                    </td>
                                    <td className="px-6 py-3">
                                        <div className="text-sm font-bold text-gray-800">{detail.secretaryName}</div>
                                        <div className="text-xs text-gray-400">{detail.doctor}</div>
                                    </td>
                                    <td className="px-6 py-3 text-sm text-gray-500 italic">
                                        {detail.observation || '-'}
                                    </td>
                                    <td className={`px-6 py-3 text-sm font-bold text-right ${selectedActivity.type === 'GAIN' ? 'text-emerald-600' : 'text-red-600'}`}>
                                        {selectedActivity.type === 'GAIN' ? '+' : '-'}{Math.abs(detail.points)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      )}

      {/* Overview Modal */}
      {selectedOverview && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 no-print animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col max-h-[80vh]">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${selectedOverview.colorClass}`}>
                            {selectedOverview.icon}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">{selectedOverview.title}</h3>
                            <p className="text-xs text-gray-400">{selectedOverview.items.length} registros encontrados</p>
                        </div>
                    </div>
                    <button onClick={() => setSelectedOverview(null)} className="text-gray-400 hover:text-gray-600 p-1">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                    {selectedOverview.items.length === 0 ? (
                        <p className="text-center text-gray-400 py-10">Nenhum registro encontrado.</p>
                    ) : (
                        <div className="space-y-2">
                            {selectedOverview.items.map((item, index) => (
                                <div key={index} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100">
                                    <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-400 shrink-0">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-gray-700">{item.name}</div>
                                        {item.subtext && <div className="text-[10px] text-gray-400 font-medium">{item.subtext}</div>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                
                <div className="p-4 border-t border-gray-50 bg-gray-50/50 rounded-b-2xl text-center">
                    <button 
                        onClick={() => setSelectedOverview(null)}
                        className="text-sm font-bold text-emerald-600 hover:text-emerald-700"
                    >
                        Fechar Lista
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
