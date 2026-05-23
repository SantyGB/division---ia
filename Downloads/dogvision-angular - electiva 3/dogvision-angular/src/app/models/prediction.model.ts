export interface BreedPrediction {
  breed: string;
  confidence: number; 
}

export interface PredictResponse {
  predictions: BreedPrediction[];
  top_breed: string;
  top_confidence: number;
  gradcam_base64: string | null;
  inference_ms: number;
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  num_classes: number;
  device: string;
  model_exists: boolean;
}

export interface BreedInfo {
  temperament: string;
  size: string;
  energy: string;
  lifespan: string;
  origin: string;
  description: string;
  care: string;
}

export interface ResultCard {
  id: string;
  imgUrl: string;          
  breed: string;
  confidence: number;     
  predictions: BreedPrediction[]; 
  gradcamUrl: string | null;
  inferenceMs: number;
  feedback: 'correct' | 'wrong' | null;
  breedInfo: BreedInfo | null;
  comments: Comment[];
}

export interface Comment {
  id: string;
  text: string;
  timestamp: number;
}

export interface HistoryItem {
  id: string;
  imgUrl: string;
  breed: string;
  confidence: number;
}

export interface Stats {
  total: number;
  correct: number;
  wrong: number;
}