
export interface HistoryLog {
  id: string;
  date: string; // ISO string (System creation date)
  activityDate: string; // ISO string (When the activity actually happened)
  description: string;
  observation?: string; // Optional detail
  points: number;
  type: 'GAIN' | 'LOSS';
  attachment?: {
    fileName: string;
    fileType: string;
    data: string; // Base64 string
  };
}

export interface Secretary {
  id: string;
  name: string;
  doctor: string;
  totalPoints: number;
  history: HistoryLog[];
  participates: boolean;
}

export interface DeletedSecretary {
  originalData: Secretary;
  deletionDate: string;
  justification: string;
}

export interface DeletedPointLog {
  id: string;
  secretaryId: string;
  secretaryName: string;
  originalLog: HistoryLog;
  justification: string;
  deletedAt: string;
}

export interface RuleOption {
  id: string;
  label: string;
  points: number;
  type: 'GAIN' | 'LOSS';
  category: 'DOCUMENT' | 'INCENTIVE' | 'COURSE_VIRTUAL' | 'COURSE_PRESENTIAL' | 'TRAINING' | 'PENALTY';
}

export interface GalleryItem {
  id: string;
  title: string;
  date: string;
  category: 'EVENT' | 'TRAINING' | 'CLOSING' | 'OTHER';
  imageBase64: string;
  description?: string;
}

// Minified structure for URL sharing to save space
export interface SharedSecretaryData {
  n: string; // name
  d: string; // doctor
  p: number; // points
}

export enum TabView {
  DASHBOARD = 'DASHBOARD',
  RANKING = 'RANKING',
  LIST = 'LIST',
  DETAILS = 'DETAILS',
  AI_REPORT = 'AI_REPORT',
  GALLERY = 'GALLERY',
  SETTINGS = 'SETTINGS'
}
