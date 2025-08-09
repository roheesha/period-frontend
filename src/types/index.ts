// Type definitions for the fertility tracker app

export interface User {
  id: string;
  email: string;
  age: number;
  bmi: number;
  life_stage: 'reproductive' | 'perimenopause' | 'postmenopause';
  tracking_duration_months: number;
  created_at: string;
}

export interface CycleData {
  id: string;
  user_id: string;
  pain_score: number; // 1-10 scale
  avg_cycle_length: number; // days
  cycle_length_variation: number; // days
  avg_bleeding_days: number; // days
  bleeding_volume_score: number; // 1-5 scale (light to heavy)
  intermenstrual_episodes: number; // count per cycle
  cycle_variation_coeff: number; // coefficient of variation
  pattern_disruption_score: number; // 0-100 scale
  duration_abnormality_flag: boolean;
  oligomenorrhea: boolean; // cycles > 35 days
  polymenorrhea: boolean; // cycles < 21 days
  menorrhagia: boolean; // heavy bleeding
  amenorrhea: boolean; // absence of menstruation
  intermenstrual: boolean; // bleeding between periods
  last_updated: string;
}

export interface HealthAlert {
  type: 'warning' | 'info' | 'danger';
  title: string;
  description: string;
  recommendation: string;
  active: boolean;
}

export interface FertileWindow {
  start_day: number;
  end_day: number;
  ovulation_day: number;
  probability: number;
}

export interface HealthTip {
  id: string;
  title: string;
  content: string;
  category: 'cycle' | 'nutrition' | 'exercise' | 'wellness';
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
}