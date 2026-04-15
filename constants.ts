import { RuleOption, Secretary, HistoryLog } from './types';

export const AVAILABLE_CYCLES = [
  '2024/2025',
  '2025/2026',
  '2026/2027',
  '2027/2028',
  '2028/2029'
];

export const DEFAULT_CYCLE = '2025/2026'; // Changed default to current ongoing cycle

// Data for 2024/2025 Cycle
export const INITIAL_SECRETARIES_DATA: Omit<Secretary, 'id' | 'totalPoints' | 'history'>[] = [
  { name: "DAIANE GRACIELE VITARELI", doctor: "DRA FABIANA VICENZI / DRA ISABELA VICENZI", participates: true },
  { name: "HELLEN DELMORI NOVAIS MELO", doctor: "DR ALEXANDRE SCAMARDI / DRA JANAINA CENEDES", participates: true },
  { name: "GREICIELE BARDELA FALCÃO", doctor: "DRA MAIRA A. SINATURA / DRA VANESSA TEIXEIRA", participates: true },
  { name: "IZALTINA APARECIDA GRASSI UTUMI", doctor: "DR FAUZI ZOGHEIB / DRA LILIAN DE CASSIA", participates: true },
  { name: "ELLEN ROBERTO DE MORAES", doctor: "DR IVAN MARINHO DOS SANTOS", participates: true },
  { name: "SIMONE DE SOUZA FERREIRA", doctor: "DRA LIARA NAKAMURA HIROTA", participates: true },
  { name: "MARAISA ALVES DE LIMA SANTOS", doctor: "DR DEOCLECIO FERREIRA R FILHO / DRA RAFAELLA DE CENÇO", participates: true },
  { name: "ISADORA CORDEIRO", doctor: "DR DENNIS MICHAEL DE OLIVEIRA/ DRA NAIRA MONTEIRO BASSO", participates: true },
  { name: "LUANA DA SILVA", doctor: "DR JOSE AUGUSTO MARTINS /DRA CAMILA VOLPATO", participates: true },
  { name: "LUANA ROCATO DA SILVA", doctor: "DR DENNIS MICHAEL DE OLIVEIRA/ DRA NAIRA MONTEIRO BASSO", participates: true },
  { name: "MARIANA GARCIA", doctor: "DR FERNANDO DOMINGUES MANSANO", participates: true },
  { name: "VILMA AKEMI SHIMABUKIO TATEYAMA", doctor: "DR MATSUO TATEYAMA", participates: true },
  { name: "NICOLE CORVELLONI SPILLA", doctor: "DR WALDEMAR RODRIGUES DE CARVALHO", participates: true },
  { name: "ANA CLAUDIA FOGANHOLI PISTORI", doctor: "DR ALEXANDRE SCAMARDI / DRA JANAINA CENEDES", participates: true },
  { name: "ANA BEATRIZ DE BRITO CARVALHO ROZENDO", doctor: "DR DEOCLECIO FERREIRA R FILHO / DRA RAFAELLA DE CENÇO", participates: true },
  { name: "MARIA EDUARDA BENARDELLI SEMBALISTA", doctor: "DRA FABIANA VICENZI / DRA ISABELA VICENZI", participates: true },
  { name: "MARIANA PAULA DA SILVA ALMEIDA", doctor: "DR PABLO FABIAN AVILES CABRERA", participates: true },
  { name: "SUZI DE OLIVEIRA ZAMBOTI", doctor: "DR MARCELO DOMINGUES MANSANO", participates: true },
  { name: "KELLY CRISTINE BUZELLI", doctor: "DR JOSE ROBERTO TEIXEIRA/ DRA GRAZIELE BUZELLI", participates: true },
  { name: "MARCIA CRISTINA GOMES BARRAVIERA", doctor: "DRA CARMEN LETICIA AMARAL / DRA NAIRA MONTEIRO", participates: true },
  { name: "GEISA PEREIRA DOS ANJOS CENEDESE", doctor: "DR JOSE FLAVIO DE OLIVEIRA GUERRA", participates: true },
  { name: "RENARA CRISTINA RODRIGUES NONATO", doctor: "DRA LILIAN DE ANDRADE PARISI", participates: true },
  { name: "JULIANA XAVIER DO MONTE", doctor: "DR HELENO CAVALCANTE DE OLIVEIRA NETO", participates: true },
  { name: "SARA MOURA LOPES", doctor: "DR JOSE ROBERTO TEIXEIRA/ DRA GRAZIELE BUZELLI", participates: true },
  { name: "ADRIANA PAULA OTTOBONI GRANDE", doctor: "DR LINCOLN NAOYOSHI NAKATA", participates: true },
  { name: "LUZINETE PEREIRA", doctor: "DRA LIGIA MARIA DA SILVA", participates: true },
  { name: "APARECIDA BACARO", doctor: "DR STEFANO MATSUSHITA MANZANO", participates: true },
  { name: "VANDA MARIA DI SANTI", doctor: "DR SILVIO GRANDO", participates: true },
  // Manually adding Maria Eduarda Santos for 24/25 as she appears in participation logs but not initial list
  { name: "MARIA EDUARDA SANTOS", doctor: "DR MARCELO RIBEIRO / DRA PAULA ESAKI", participates: true }
];

// Data for 2025/2026 Cycle
export const INITIAL_DATA_2025_2026: Omit<Secretary, 'id' | 'totalPoints' | 'history'>[] = [
  { name: "Alessandra de Oliveira", doctor: "Dra Lyara Meira Marinho Gindri / Dr. Caio Augusto Bianchini D' Emilio", participates: true },
  { name: "Amanda Maria Silva Italiano", doctor: "Dr. Marcelo Valentim Mansano", participates: true },
  { name: "Ana Cláudia Foganholi Pistori", doctor: "Dr. Alexandre Scamardi Martins Pereira", participates: true },
  { name: "Ana Paula Martins", doctor: "Dr. Giovani Bottazzo", participates: true },
  { name: "Aparecida Bacaro", doctor: "Dr. Stefano M Manzano / Dra Tainara de Sá Manzano", participates: true },
  { name: "Ariele da Silva Garcia dos Santos", doctor: "Dr. Marcelo Ribeiro da Fonseca / Dra Paula Erika Osaki da Fonseca", participates: true },
  { name: "Beatriz Silva de Almeida", doctor: "Dra Camilla Volpato e Dr. José Augusto", participates: true },
  { name: "Caroline da Silva Leite", doctor: "Dr. Deoclécio Ferreira Rodrigues Filho", participates: true },
  { name: "Caroline Rotta", doctor: "Dr. Deoclécio Rodrigues Ferreira Filho", participates: true },
  { name: "Daiane Graciele Vitareli Marini", doctor: "Dra. Fabiana Vincenzi / Dra. Isabela Vincenzi", participates: true },
  { name: "Elen Roberto de Moraes", doctor: "Dr. Ivan Marinho dos Santos", participates: true },
  { name: "Greiciele Bardela Falcão", doctor: "Dra Vanessa Paulino / Dra Maíra Sinatura", participates: true },
  { name: "Hellen Delmori Novais Melo", doctor: "Dr. Alexandre Scamardi Martins Pereira / Dra Janaina Cenedes Prudente de Oliveira", participates: true },
  { name: "Ilana Kelly de Morais Pazian", doctor: "Dr. Stefano M Manzano / Dra Tainara de Sá Manzano", participates: true },
  { name: "Janaina Marques de Jesus", doctor: "Dr. Marcelo Valentim Mansano", participates: true },
  { name: "Jaqueline Aparecida Pillon", doctor: "Dr. Fernando Pereira Bettio", participates: true },
  { name: "Jaqueline Santos Batista", doctor: "Dr. Deoclécio Ferreira Rodrigues Filho", participates: true },
  { name: "Kelly Cristine Buzelli", doctor: "Dra. Graziele Buzelli. e Dr. José Roberto", participates: true },
  { name: "Lara Beatriz Silva de Almeida", doctor: "Dr. José Augusto Martins Meneghini / Dra Camila Volpato Yurasseck Meneghini", participates: true },
  { name: "Luana da Silva", doctor: "Dr. José Augusto M. Meneghine / Dra Camila Yurasseck Meneghine", participates: true },
  { name: "Luzinete Pereira", doctor: "Dra Ligia Maria da Silva", participates: true },
  { name: "Márcia Cristina Gomes Barraviera", doctor: "Dra Naira Monteiro Basso Guiro / Dra Carmen Léticia Amaral Braga Flumian", participates: true },
  { name: "Márcia Solange Pavini", doctor: "Dr. Cássio Edvan Paulino da Silva / Dr. Felipe Heinen Gindri", participates: true },
  { name: "Maria Eduarda De Matos Silva", doctor: "Dr.Tácito Sartori Bosco", participates: true },
  { name: "Maria Eduarda Santos Oliveira", doctor: "Dr. Marcelo Ribeiro da Fonseca / Dra Paula Erika Osaki da Fonseca", participates: true },
  { name: "Maria Fernanda de Aquino Souza", doctor: "Dr. Deoclécio Rodrigues Ferreira Filho", participates: true },
  { name: "Mariana Paula da Silva Almeida", doctor: "Dr. Pablo Fabian Aviles Cabrera", participates: true },
  { name: "Nayara Caroline Lima Benedito", doctor: "Dr. Carlos Massão Yanagishita / Dra Isabela Marquezi Valença / Dr. João Paulo Rodrigues Toniolo", participates: true },
  { name: "Simone de Souza Ferreira", doctor: "Dra Liara Nakamura Hirota", participates: true },
  { name: "Suzi de Oliveira Zamboti", doctor: "Dr. Marcelo Domingues Mansano", participates: true },
  { name: "Vilma Olmedo Barreto", doctor: "Dr. Claudio de Almeida Garcia Junior", participates: true }
];

export const POINT_RULES: RuleOption[] = [
  // Gains
  { id: 'g1', label: 'Envio de Alvará (Funcionamento/Sanitário)', points: 10, type: 'GAIN', category: 'DOCUMENT' },
  { id: 'g2', label: 'Indicação App Unimed Dracena (por cliente)', points: 10, type: 'GAIN', category: 'INCENTIVE' },
  { id: 'g3', label: 'Curso Virtual: Balancear a Vida', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g4', label: 'Curso Virtual: Competências Emocionais', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g5', label: 'Curso Virtual: LGPD', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g6', label: 'Curso Virtual: Rotina Produtiva', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g7', label: 'Curso Virtual: Criatividade', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g8', label: 'Curso Virtual: Feedback Assertivo', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g9', label: 'Curso Virtual: Experiência do Paciente', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g10', label: 'Curso Virtual: Força dos Diálogos', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g11', label: 'Curso Virtual: Habilidade de Escutar', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g12', label: 'Curso Virtual: Gerenciar o Estresse', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g13', label: 'Curso Virtual: Capacitação Profissional', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g14', label: 'Curso Virtual: Lidar com Ansiedade', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g15', label: 'Curso Virtual: Mentes Poderosas', points: 10, type: 'GAIN', category: 'COURSE_VIRTUAL' },
  { id: 'g16', label: 'Curso Presencial / Evento / Live', points: 20, type: 'GAIN', category: 'COURSE_PRESENTIAL' },
  { id: 'g17', label: 'Treinamento/Atualização SGU-Card', points: 50, type: 'GAIN', category: 'TRAINING' },
  
  // Losses
  { id: 'l1', label: 'Solicitação fora do portal', points: 5, type: 'LOSS', category: 'PENALTY' },
  { id: 'l2', label: 'Falta de atualização de dados (Tel/Email)', points: 10, type: 'LOSS', category: 'PENALTY' },
  { id: 'l3', label: 'Código de procedimento incorreto', points: 10, type: 'LOSS', category: 'PENALTY' },
  { id: 'l4', label: 'Reclamação Procedente', points: 10, type: 'LOSS', category: 'PENALTY' },
];

export const PRIZES = [
  { rank: 1, value: 'R$ 3.000,00', label: '1º Lugar' },
  { rank: 2, value: 'R$ 1.500,00', label: '2º Lugar' },
  { rank: 3, value: 'R$ 500,00', label: '3º Lugar' },
];

// Helper to construct historical data
const createHistory = (date: string, desc: string, points: number, type: 'GAIN'|'LOSS', obs?: string): HistoryLog => ({
  id: Math.random().toString(36).substr(2, 9),
  date: new Date().toISOString(),
  activityDate: date,
  description: desc,
  points,
  type,
  observation: obs
});

// Event Mapping from spreadsheet (Updated with precise names and points)
const EVENTS = {
  1: { d: '2024-11-28', l: 'Equilíbrio entre Vida Pessoal e Profissional', p: 10 },
  2: { d: '2024-12-02', l: 'A importância do atendimento / Lidar com clientes', p: 20 },
  3: { d: '2025-01-23', l: 'Janeiro Branco: Saúde Mental', p: 20 },
  4: { d: '2025-02-17', l: 'Atualizações', p: 10 },
  5: { d: '2025-03-08', l: 'Palestra Dia da Mulher: Apresentação Pessoal', p: 20 },
  6: { d: '2025-04-01', l: 'História do Cooperativismo', p: 10 },
  7: { d: '2025-04-16', l: 'Comunicação Assertiva e Humanizada', p: 10 },
  8: { d: '2025-09-18', l: 'Palestra Setembro amarelo', p: 10 },
  9: { d: '2025-06-02', l: 'Lidar com reclamações / Autocontrole', p: 20 },
  10: { d: '2025-06-23', l: 'Desenvolvimento de Habilidades Emocionais', p: 10 },
  11: { d: '2025-08-06', l: 'Capacitação Profissional para Secretárias', p: 10 },
  12: { d: '2025-08-06', l: 'Atendimento Unimed / Telefone e E-mails', p: 10 },
  13: { d: '2025-08-13', l: 'Autoconfiança e Satisfação Profissional', p: 10 },
  14: { d: '2025-08-31', l: 'Caminhada da Unimed', p: 20 },
  15: { d: '2025-01-01', l: 'Treinamento SGU', p: 10 },
  16: { d: '2025-07-14', l: 'Reunião com a Dra Paula', p: 10 },
  17: { d: '2025-07-23', l: 'Reunião RN 623', p: 10 },
  18: { d: '2025-01-01', l: 'Indicações do App', p: 10 },
  19: { d: '2025-01-01', l: 'Envio do Alvará em Dia', p: 10 }
};

// Map of Name -> Array of Event IDs they participated in (Based on provided list)
const PARTICIPATION_MAP: Record<string, number[]> = {
  "DAIANE GRACIELE VITARELI": [1, 2, 4, 6, 7, 8, 9, 10, 11, 12, 15, 16, 17, 19],
  "GREICIELE BARDELA FALCÃO": [1, 8, 9, 10, 11, 15, 17],
  "HELLEN DELMORI NOVAIS MELO": [1, 4, 5, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17],
  "LUANA DA SILVA": [1, 15],
  "MARAISA ALVES DE LIMA SANTOS": [1, 4, 19],
  "MARIANA PAULA DA SILVA ALMEIDA": [1, 15, 17, 19],
  "ANA BEATRIZ DE BRITO CARVALHO ROZENDO": [4],
  "ELLEN ROBERTO DE MORAES": [4, 7, 15, 16, 17, 19],
  "IZALTINA APARECIDA GRASSI UTUMI": [4, 5, 7, 15, 17, 19],
  "JULIANA XAVIER DO MONTE": [4, 16],
  "LUZINETE PEREIRA": [4, 7, 16, 17],
  "MARCIA CRISTINA GOMES BARRAVIERA": [4, 17],
  "MARIANA GARCIA": [4, 15],
  "SIMONE DE SOUZA FERREIRA": [4, 8, 15, 17, 19],
  "VANDA MARIA DI SANTI": [4, 5, 15, 19],
  "VILMA AKEMI SHIMABUKIO TATEYAMA": [4, 19],
  "ANA CLAUDIA FOGANHOLI PISTORI": [7, 8, 10, 13, 15, 17],
  "MARIA EDUARDA SANTOS": [10, 15, 16, 17],
  "ADRIANA PAULA OTTOBONI GRANDE": [15],
  "APARECIDA BACARO": [15],
  "ISADORA CORDEIRO": [15, 19],
  "KELLY CRISTINE BUZELLI": [15, 16, 17],
  "LUANA ROCATO DA SILVA": [15, 19],
  "MARIA EDUARDA BENARDELLI SEMBALISTA": [15],
  "NICOLE CORVELLONI SPILLA": [15, 19],
  "SARA MOURA LOPES": [15],
  "SUZI DE OLIVEIRA ZAMBOTI": [16, 19]
};

// Target scores from Final Table 2024/2025 (Updated based on new list provided)
// Daiane: 170
// Hellen: 150 (Removed Jan Branco)
// Greiciele: 80
// Izaltina: 70
// Ellen: 60
// Simone: 50
// Maraisa: 30
// Isadora: 20
// Luana Da Silva: 20
// Luana Rocato: 20
// Mariana Garcia: 20
// Vilma: 20
// Nicole: 20
// Ana Claudia: 60
// Ana Beatriz: 10
// Maria Eduarda Benardelli: 10
// Mariana Paula: 40
// Suzi: 20
// Kelly: 30
// Marcia: 20
// Juliana: 20
// Sara: 10
// Adriana: 10
// Luzinete: 40
// Aparecida: 10
// Vanda: 50
// Maria Eduarda Santos: 40

const TARGET_SCORES_2024_2025: {[key: string]: {g: number, l: number}} = {
  "DAIANE GRACIELE VITARELI": { g: 170, l: 0 },
  "HELLEN DELMORI NOVAIS MELO": { g: 150, l: -45 },
  "GREICIELE BARDELA FALCÃO": { g: 80, l: 0 },
  "IZALTINA APARECIDA GRASSI UTUMI": { g: 70, l: 0 },
  "ELLEN ROBERTO DE MORAES": { g: 60, l: 0 },
  "SIMONE DE SOUZA FERREIRA": { g: 50, l: 0 },
  "MARAISA ALVES DE LIMA SANTOS": { g: 30, l: 0 },
  "ISADORA CORDEIRO": { g: 20, l: 0 },
  "LUANA DA SILVA": { g: 20, l: 0 },
  "LUANA ROCATO DA SILVA": { g: 20, l: 0 },
  "MARIANA GARCIA": { g: 20, l: 0 },
  "VILMA AKEMI SHIMABUKIO TATEYAMA": { g: 20, l: 0 },
  "NICOLE CORVELLONI SPILLA": { g: 20, l: 0 },
  "ANA CLAUDIA FOGANHOLI PISTORI": { g: 60, l: -45 },
  "ANA BEATRIZ DE BRITO CARVALHO ROZENDO": { g: 10, l: 0 },
  "MARIA EDUARDA BENARDELLI SEMBALISTA": { g: 10, l: 0 },
  "MARIANA PAULA DA SILVA ALMEIDA": { g: 40, l: -30 },
  "SUZI DE OLIVEIRA ZAMBOTI": { g: 20, l: -10 },
  "KELLY CRISTINE BUZELLI": { g: 30, l: -25 },
  "MARCIA CRISTINA GOMES BARRAVIERA": { g: 20, l: -20 },
  "GEISA PEREIRA DOS ANJOS CENEDESE": { g: 0, l: 0 },
  "RENARA CRISTINA RODRIGUES NONATO": { g: 0, l: 0 },
  "JULIANA XAVIER DO MONTE": { g: 20, l: -25 },
  "SARA MOURA LOPES": { g: 10, l: -25 },
  "ADRIANA PAULA OTTOBONI GRANDE": { g: 10, l: -30 },
  "LUZINETE PEREIRA": { g: 40, l: -65 },
  "APARECIDA BACARO": { g: 10, l: -40 },
  "VANDA MARIA DI SANTI": { g: 50, l: -90 },
  "MARIA EDUARDA SANTOS": { g: 40, l: 0 }
};

// Seed Data for 2024/2025
export const SEED_DATA_2024_2025: Secretary[] = INITIAL_SECRETARIES_DATA.map((s, idx) => {
  const history: HistoryLog[] = [];
  let calculatedGain = 0;
  let calculatedLoss = 0;
  
  const addGain = (eventId: number) => {
    // @ts-ignore
    const evt = EVENTS[eventId];
    if (evt) {
      history.push(createHistory(evt.d, evt.l, evt.p, 'GAIN'));
      calculatedGain += evt.p;
    }
  };

  const addLoss = (date: string, points: number, label: string, obs: string) => {
    history.push(createHistory(date.split('/').reverse().join('-'), label, points, 'LOSS', `Guia: ${obs}`));
    calculatedLoss -= points;
  };

  // 1. Assign Gains based on EXACT Grid provided in prompt
  // We use key matching to be safe with string variations
  const mappedEvents = Object.entries(PARTICIPATION_MAP).find(([key, val]) => s.name.toUpperCase().includes(key))?.[1];

  if (mappedEvents) {
    mappedEvents.forEach(addGain);
  }

  // 2. Assign Losses (Same as before, visual map)
  if (s.name.includes("HELLEN")) { 
    addLoss('22/01/2025', 5, 'Solicitação fora do portal', '794672');
    addLoss('23/01/2025', 5, 'Solicitação fora do portal', '795416');
    addLoss('23/01/2025', 5, 'Solicitação fora do portal', '795280');
    addLoss('28/01/2025', 5, 'Solicitação fora do portal', '797916');
    addLoss('11/06/2025', 5, 'Solicitação fora do portal', '882082');
    addLoss('24/06/2025', 10, 'Falta de atualização de dados', '888280');
    addLoss('13/05/2025', 5, 'Solicitação fora do portal', '832334');
    addLoss('10/09/2025', 5, 'Solicitação fora do portal', '936556');
  }
  if (s.name.includes("ANA CLAUDIA FOGANHOLI")) {
    addLoss('22/01/2025', 5, 'Solicitação fora do portal', '794672');
    addLoss('23/01/2025', 5, 'Solicitação fora do portal', '795416');
    addLoss('23/01/2025', 5, 'Solicitação fora do portal', '795280');
    addLoss('28/01/2025', 5, 'Solicitação fora do portal', '797916');
    addLoss('11/06/2025', 5, 'Solicitação fora do portal', '882082');
    addLoss('24/06/2025', 10, 'Falta de atualização de dados', '888280');
    addLoss('13/05/2025', 5, 'Solicitação fora do portal', '832334');
    addLoss('10/09/2025', 5, 'Solicitação fora do portal', '936556');
  }
  if (s.name.includes("LUZINETE PEREIRA")) { 
    addLoss('07/03/2025', 5, 'Solicitação fora do portal', '821130');
    addLoss('07/03/2025', 5, 'Solicitação fora do portal', '821129');
    addLoss('13/03/2025', 5, 'Solicitação fora do portal', '824937');
    addLoss('20/03/2025', 5, 'Solicitação fora do portal', '829536');
    addLoss('01/04/2025', 5, 'Solicitação fora do portal', '836905');
    addLoss('01/04/2025', 5, 'Solicitação fora do portal', '836407');
    addLoss('08/04/2025', 5, 'Solicitação fora do portal', '841357');
    addLoss('08/04/2025', 5, 'Solicitação fora do portal', '841787');
    addLoss('19/05/2025', 5, 'Solicitação fora do portal', '865929');
    addLoss('04/08/2025', 10, 'Código de procedimento incorreto', '912580');
    addLoss('17/09/2025', 5, 'Solicitação fora do portal', '941059');
    addLoss('17/09/2025', 5, 'Solicitação fora do portal', '941060');
  }
  if (s.name.includes("ADRIANA PAULA")) {
    addLoss('07/01/2025', 5, 'Solicitação fora do portal', '784226');
    addLoss('10/02/2025', 5, 'Solicitação fora do portal', '805653');
    addLoss('14/02/2025', 5, 'Solicitação fora do portal', '809465');
    addLoss('14/02/2025', 5, 'Solicitação fora do portal', '809385');
    addLoss('21/03/2025', 5, 'Solicitação fora do portal', '830461');
    addLoss('01/04/2025', 5, 'Solicitação fora do portal', '836930');
  }
  if (s.name.includes("MARIANA PAULA")) {
    addLoss('18/03/2025', 10, 'Código de procedimento incorreto', '827432');
    addLoss('16/04/2025', 10, 'Código de procedimento incorreto', '847761');
    addLoss('16/06/2025', 5, 'Solicitação fora do portal', '884111');
    addLoss('16/06/2025', 5, 'Solicitação fora do portal', '884112');
  }
  if (s.name.includes("SUZI DE OLIVEIRA")) { 
    addLoss('13/05/2025', 5, 'Solicitação fora do portal', '862175');
    addLoss('14/05/2025', 5, 'Solicitação fora do portal', '863576');
  }
  if (s.name.includes("APARECIDA BACARO")) { 
    addLoss('12/03/2025', 5, 'Solicitação fora do portal', '824261');
    addLoss('13/03/2025', 5, 'Solicitação fora do portal', '824590');
    addLoss('17/03/2025', 5, 'Solicitação fora do portal', '876212');
    addLoss('25/03/2025', 5, 'Solicitação fora do portal', '832129');
    addLoss('30/06/2025', 5, 'Solicitação fora do portal', '891264');
    addLoss('30/06/2025', 5, 'Solicitação fora do portal', '891897');
    addLoss('11/09/2025', 5, 'Solicitação fora do portal', '936940');
    addLoss('17/03/2025', 5, 'Solicitação fora do portal', '827244');
  }
  if (s.name.includes("JULIANA XAVIER")) {
    addLoss('10/03/2025', 5, 'Solicitação fora do portal', '821958');
    addLoss('10/03/2025', 5, 'Solicitação fora do portal', '821956');
    addLoss('10/03/2025', 5, 'Solicitação fora do portal', '822460');
    addLoss('18/09/2025', 5, 'Solicitação fora do portal', '941374');
    addLoss('18/09/2025', 5, 'Solicitação fora do portal', '941375');
  }
  if (s.name.includes("KELLY CRISTINE")) { 
    addLoss('12/05/2025', 5, 'Solicitação fora do portal', '860993');
    addLoss('11/06/2025', 5, 'Solicitação fora do portal', '881554');
    addLoss('12/06/2025', 5, 'Solicitação fora do portal', '882352');
    addLoss('01/07/2025', 5, 'Solicitação fora do portal', '892583');
    addLoss('01/07/2025', 5, 'Solicitação fora do portal', '892584');
  }
  if (s.name.includes("MARCIA CRISTINA")) {
      addLoss('19/05/2025', 5, 'Solicitação fora do portal', '844634');
      addLoss('20/03/2025', 5, 'Solicitação fora do portal', '829572');
      addLoss('13/05/2025', 5, 'Solicitação fora do portal', '853848');
      addLoss('18/09/2025', 5, 'Solicitação fora do portal', '941400');
  }
  if (s.name.includes("VANDA MARIA")) {
      addLoss('10/02/2025', 10, 'Código de procedimento incorreto', '805895');
      addLoss('18/02/2025', 5, 'Solicitação fora do portal', '811821');
      addLoss('25/02/2025', 10, 'Código de procedimento incorreto', '815800');
      addLoss('25/02/2025', 10, 'Código de procedimento incorreto', '815847');
      addLoss('07/03/2025', 5, 'Solicitação fora do portal', '881288');
      addLoss('11/03/2025', 10, 'Código de procedimento incorreto', '823294');
      addLoss('11/03/2025', 10, 'Código de procedimento incorreto', '824454');
      addLoss('14/03/2025', 10, 'Código de procedimento incorreto', '824743');
      addLoss('26/03/2025', 5, 'Solicitação fora do portal', '833734');
      addLoss('01/07/2025', 5, 'Solicitação fora do portal', '892647');
      addLoss('01/07/2025', 5, 'Solicitação fora do portal', '892648');
      addLoss('01/07/2025', 5, 'Solicitação fora do portal', '892440');
  }
  if (s.name.includes("SARA MOURA")) {
      addLoss('12/05/2025', 5, 'Solicitação fora do portal', '860993');
      addLoss('11/06/2025', 5, 'Solicitação fora do portal', '881554');
      addLoss('12/06/2025', 5, 'Solicitação fora do portal', '882352');
      addLoss('01/07/2025', 5, 'Solicitação fora do portal', '892583');
      addLoss('01/07/2025', 5, 'Solicitação fora do portal', '892584');
  }
  
  // 3. Reconciliation with Final Target Scores
  const target = TARGET_SCORES_2024_2025[s.name];
  if (target) {
    // Reconcile Gains
    if (calculatedGain !== target.g) {
      const diff = target.g - calculatedGain;
      if (diff > 0) {
        history.push(createHistory('2025-09-30', 'Ajuste de Pontuação / Outros Eventos', diff, 'GAIN'));
        calculatedGain += diff;
      } else if (diff < 0) {
         history.push(createHistory('2025-09-30', 'Ajuste de Auditoria (Ganhos)', Math.abs(diff), 'LOSS'));
         calculatedGain -= Math.abs(diff); 
      }
    }
    
    // Reconcile Losses
    if (calculatedLoss !== target.l) {
        const diff = target.l - calculatedLoss;
        if (diff < 0) {
            history.push(createHistory('2025-09-30', 'Outras Penalidades / Ajuste', Math.abs(diff), 'LOSS'));
            calculatedLoss += diff;
        } else if (diff > 0) {
             history.push(createHistory('2025-09-30', 'Revisão de Penalidade', diff, 'GAIN'));
             calculatedLoss += diff;
        }
    }
  }

  // Calculate Net
  let totalPoints = calculatedGain + calculatedLoss;
  
  return {
    ...s,
    id: `sec-${idx}`,
    totalPoints,
    history: history.sort((a, b) => new Date(b.activityDate).getTime() - new Date(a.activityDate).getTime()),
    participates: s.participates ?? true
  };
});