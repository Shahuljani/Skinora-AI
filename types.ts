export enum AppState {
  IDLE = 'IDLE',
  CAMERA = 'CAMERA',
  PREVIEW = 'PREVIEW',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export enum DatasetMode {
  GENERAL = 'General Dermatology',
  ONCOLOGY = 'Melanoma & Carcinoma (ISIC)',
  INFECTION = 'Bacterial & Fungal'
}

export interface PredictionResult {
  conditionName: string;
  confidence: number;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  description: string;
  visualFeatures: string[];
  recommendations: string[];
  disclaimer: string;
}

export interface AnalysisError {
  message: string;
  code?: string;
}