
import { Secretary, HistoryLog, RuleOption, DeletedSecretary, GalleryItem, DeletedPointLog } from '../types';
import { INITIAL_SECRETARIES_DATA, DEFAULT_CYCLE, SEED_DATA_2024_2025, POINT_RULES, INITIAL_DATA_2025_2026 } from '../constants';

const BASE_STORAGE_KEY = 'secretaria_em_foco_data';
const BASE_RULES_KEY = 'secretaria_em_foco_rules';
const BASE_DELETED_KEY = 'secretaria_em_foco_deleted';
const BASE_DELETED_POINTS_KEY = 'secretaria_em_foco_deleted_points';
const BASE_GALLERY_KEY = 'secretaria_em_foco_gallery';

const getStorageKey = (cycle: string) => {
  return `${BASE_STORAGE_KEY}_${cycle.replace('/', '_')}`;
};

const getRulesKey = (cycle: string) => {
  return `${BASE_RULES_KEY}_${cycle.replace('/', '_')}`;
};

const getDeletedKey = (cycle: string) => {
  return `${BASE_DELETED_KEY}_${cycle.replace('/', '_')}`;
};

const getDeletedPointsKey = (cycle: string) => {
  return `${BASE_DELETED_POINTS_KEY}_${cycle.replace('/', '_')}`;
};

const getGalleryKey = (cycle: string) => {
  return `${BASE_GALLERY_KEY}_${cycle.replace('/', '_')}`;
};

// --- SAFE STORAGE HELPERS ---
const safeGetItem = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    console.warn(`Error reading from storage key "${key}":`, e);
    return null;
  }
};

const safeSetItem = (key: string, value: string): boolean => {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (e) {
    console.error(`Error writing to storage key "${key}":`, e);
    return false;
  }
};

const safeRemoveItem = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn(`Error removing storage key "${key}":`, e);
  }
};

export const getStorageUsage = (): { used: number; total: number; percentage: number } => {
  let used = 0;
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      used += localStorage[key].length;
    }
  }
  // LocalStorage limit is usually ~5MB (5 * 1024 * 1024 chars approx)
  const total = 5 * 1024 * 1024; 
  return {
    used,
    total,
    percentage: Math.min(100, (used / total) * 100)
  };
};

const generateId = (prefix: string = ''): string => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000000);
  return `${prefix}${timestamp}-${random}`;
};

export const getSecretaries = (cycle: string = DEFAULT_CYCLE): Secretary[] => {
  const key = getStorageKey(cycle);
  const stored = safeGetItem(key);
  
  if (stored) {
    try {
      const data = JSON.parse(stored) as Secretary[];
      return data;
    } catch (e) {
      console.error("Corrupt data found in storage, resetting.", e);
    }
  }

  if (cycle === '2024/2025') {
    safeSetItem(key, JSON.stringify(SEED_DATA_2024_2025));
    return SEED_DATA_2024_2025;
  }

  if (cycle === '2025/2026') {
     const initialData2526: Secretary[] = INITIAL_DATA_2025_2026.map((s, index) => ({
        ...s,
        id: `sec-2526-${index}`,
        totalPoints: 0,
        history: [],
        participates: true
     }));
     safeSetItem(key, JSON.stringify(initialData2526));
     return initialData2526;
  }

  return [];
};

export const addSecretary = (cycle: string, name: string, doctor: string, participates: boolean = true): boolean => {
  const currentData = getSecretaries(cycle);
  const newSecretary: Secretary = {
    id: generateId('sec-'),
    name,
    doctor,
    totalPoints: 0,
    history: [],
    participates
  };

  const updatedData = [...currentData, newSecretary];
  const key = getStorageKey(cycle);
  return safeSetItem(key, JSON.stringify(updatedData));
};

export const updateSecretaryProfile = (cycle: string, id: string, newName: string, newDoctor: string, participates: boolean): boolean => {
  const currentData = getSecretaries(cycle);
  const updatedData = currentData.map(sec => {
    if (sec.id === id) {
      return { ...sec, name: newName, doctor: newDoctor, participates };
    }
    return sec;
  });
  
  const key = getStorageKey(cycle);
  return safeSetItem(key, JSON.stringify(updatedData));
};

export const updateSecretaryPoints = (
  cycle: string,
  secretaryId: string, 
  points: number, 
  description: string, 
  type: 'GAIN' | 'LOSS',
  activityDate: string,
  observation: string,
  attachment?: { fileName: string; fileType: string; data: string; }
): boolean => {
  const currentData = getSecretaries(cycle);
  const updatedData = currentData.map(sec => {
    if (sec.id === secretaryId) {
      const newHistory: HistoryLog = {
        id: generateId('log-'),
        date: new Date().toISOString(),
        activityDate: activityDate,
        description,
        observation,
        points,
        type,
        attachment
      };
      const pointChange = type === 'GAIN' ? points : -points;
      return {
        ...sec,
        totalPoints: sec.totalPoints + pointChange,
        history: [newHistory, ...sec.history]
      };
    }
    return sec;
  });

  const key = getStorageKey(cycle);
  return safeSetItem(key, JSON.stringify(updatedData));
};

export const editSecretaryPoint = (
  cycle: string,
  secretaryId: string,
  logId: string,
  newPoints: number,
  newDescription: string,
  newType: 'GAIN' | 'LOSS',
  newActivityDate: string,
  newObservation: string,
  newAttachment?: { fileName: string; fileType: string; data: string; }
): boolean => {
  const currentData = getSecretaries(cycle);
  const updatedData = currentData.map(sec => {
    if (sec.id === secretaryId) {
      const logIndex = sec.history.findIndex(l => l.id === logId);
      if (logIndex === -1) return sec;

      const oldLog = sec.history[logIndex];
      const oldContribution = oldLog.type === 'GAIN' ? oldLog.points : -oldLog.points;
      const newContribution = newType === 'GAIN' ? newPoints : -newPoints;

      const updatedHistory = [...sec.history];
      updatedHistory[logIndex] = {
        ...oldLog,
        points: newPoints,
        description: newDescription,
        type: newType,
        activityDate: newActivityDate,
        observation: newObservation,
        attachment: newAttachment !== undefined ? newAttachment : oldLog.attachment
      };

      return {
        ...sec,
        totalPoints: sec.totalPoints - oldContribution + newContribution,
        history: updatedHistory
      };
    }
    return sec;
  });

  const key = getStorageKey(cycle);
  return safeSetItem(key, JSON.stringify(updatedData));
};

export const deleteSecretaryPoint = (
  cycle: string,
  secretaryId: string, 
  logId: string,
  justification: string
): boolean => {
  const currentData = getSecretaries(cycle);
  let savedAudit = false;

  const updatedData = currentData.map(sec => {
    if (sec.id === secretaryId) {
      const logToRemove = sec.history.find(l => l.id === logId);
      if (!logToRemove) return sec;

      const deletedPointLog: DeletedPointLog = {
        id: `del-${Date.now()}`,
        secretaryId: sec.id,
        secretaryName: sec.name,
        originalLog: logToRemove,
        justification: justification,
        deletedAt: new Date().toISOString()
      };

      const deletedKey = getDeletedPointsKey(cycle);
      const existingDeleted = safeGetItem(deletedKey);
      let deletedList: DeletedPointLog[] = [];
      if (existingDeleted) {
        try { deletedList = JSON.parse(existingDeleted); } catch(e){}
      }
      savedAudit = safeSetItem(deletedKey, JSON.stringify([deletedPointLog, ...deletedList]));

      const pointReversal = logToRemove.type === 'GAIN' ? -logToRemove.points : logToRemove.points;
      return {
        ...sec,
        totalPoints: sec.totalPoints + pointReversal,
        history: sec.history.filter(l => l.id !== logId)
      };
    }
    return sec;
  });

  const key = getStorageKey(cycle);
  return safeSetItem(key, JSON.stringify(updatedData));
};

export const deleteSecretary = (cycle: string, id: string, justification: string): boolean => {
  const currentData = getSecretaries(cycle);
  const secretaryToDelete = currentData.find(s => s.id === id);
  
  if (secretaryToDelete) {
    const deletedLog: DeletedSecretary = {
      originalData: secretaryToDelete,
      deletionDate: new Date().toISOString(),
      justification: justification
    };
    
    const deletedKey = getDeletedKey(cycle);
    const currentDeleted = getDeletedSecretaries(cycle);
    safeSetItem(deletedKey, JSON.stringify([deletedLog, ...currentDeleted]));
  }

  const updatedData = currentData.filter(s => s.id !== id);
  const key = getStorageKey(cycle);
  return safeSetItem(key, JSON.stringify(updatedData));
};

export const getDeletedSecretaries = (cycle: string): DeletedSecretary[] => {
  const key = getDeletedKey(cycle);
  const stored = safeGetItem(key);
  return stored ? JSON.parse(stored) : [];
};

export const resetData = (cycle: string) => {
  safeRemoveItem(getStorageKey(cycle));
  safeRemoveItem(getRulesKey(cycle));
  safeRemoveItem(getDeletedKey(cycle));
  safeRemoveItem(getDeletedPointsKey(cycle));
  safeRemoveItem(getGalleryKey(cycle));
  window.location.reload();
};

export const getCycleRules = (cycle: string): RuleOption[] => {
  const key = getRulesKey(cycle);
  const stored = safeGetItem(key);
  if (stored) {
    try { return JSON.parse(stored); } catch (e) { return POINT_RULES; }
  }
  safeSetItem(key, JSON.stringify(POINT_RULES));
  return POINT_RULES;
};

export const addCycleRule = (cycle: string, rule: RuleOption): boolean => {
  const currentRules = getCycleRules(cycle);
  const updatedRules = [...currentRules, rule];
  return safeSetItem(getRulesKey(cycle), JSON.stringify(updatedRules));
};

export const updateCycleRule = (cycle: string, updatedRule: RuleOption): boolean => {
  const currentRules = getCycleRules(cycle);
  const oldRule = currentRules.find(r => r.id === updatedRule.id);
  const newRules = currentRules.map(r => r.id === updatedRule.id ? updatedRule : r);
  
  const savedRules = safeSetItem(getRulesKey(cycle), JSON.stringify(newRules));

  if (savedRules && oldRule && oldRule.label !== updatedRule.label) {
    const secretaries = getSecretaries(cycle);
    const updatedSecretaries = secretaries.map(sec => {
      let historyModified = false;
      const newHistory = sec.history.map(h => {
        if (h.description === oldRule.label && h.type === updatedRule.type) {
          historyModified = true;
          return { ...h, description: updatedRule.label };
        }
        return h;
      });
      return historyModified ? { ...sec, history: newHistory } : sec;
    });
    safeSetItem(getStorageKey(cycle), JSON.stringify(updatedSecretaries));
  }
  return savedRules;
};

export const deleteCycleRule = (cycle: string, ruleId: string): boolean => {
  const currentRules = getCycleRules(cycle);
  const updatedRules = currentRules.filter(r => r.id !== ruleId);
  return safeSetItem(getRulesKey(cycle), JSON.stringify(updatedRules));
};

export const getGallery = (cycle: string): GalleryItem[] => {
  const stored = safeGetItem(getGalleryKey(cycle));
  return stored ? JSON.parse(stored) : [];
};

export const addPhotoToGallery = (cycle: string, photo: GalleryItem): boolean => {
  const currentGallery = getGallery(cycle);
  const updatedGallery = [photo, ...currentGallery];
  return safeSetItem(getGalleryKey(cycle), JSON.stringify(updatedGallery));
};

export const deletePhotoFromGallery = (cycle: string, id: string): boolean => {
  const currentGallery = getGallery(cycle);
  const updatedGallery = currentGallery.filter(item => item.id !== id);
  return safeSetItem(getGalleryKey(cycle), JSON.stringify(updatedGallery));
};

export const exportAllData = () => {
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
  const timeStr = new Date().toLocaleTimeString('pt-BR').replace(/:/g, '-');
  a.download = `backup_secretaria_em_foco_${dateStr}_${timeStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
