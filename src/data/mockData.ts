import { CycleData, HealthAlert, HealthTip, FertileWindow } from '../types';

// Mock cycle data for demonstration
export const mockCycleData: CycleData = {
  id: '1',
  user_id: '1',
  pain_score: 4,
  avg_cycle_length: 28,
  cycle_length_variation: 3,
  avg_bleeding_days: 5,
  bleeding_volume_score: 3,
  intermenstrual_episodes: 1,
  cycle_variation_coeff: 0.12,
  pattern_disruption_score: 25,
  duration_abnormality_flag: false,
  oligomenorrhea: false,
  polymenorrhea: false,
  menorrhagia: false,
  amenorrhea: false,
  intermenstrual: true,
  last_updated: new Date().toISOString(),
};

// Generate health alerts based on cycle data
export const generateHealthAlerts = (data: CycleData): HealthAlert[] => {
  const alerts: HealthAlert[] = [];

  if (data.oligomenorrhea) {
    alerts.push({
      type: 'warning',
      title: 'Oligomenorrhea Detected',
      description: 'Your cycles are longer than 35 days on average.',
      recommendation: 'Consider consulting with a healthcare provider to discuss potential causes and treatment options.',
      active: true,
    });
  }

  if (data.polymenorrhea) {
    alerts.push({
      type: 'warning',
      title: 'Polymenorrhea Detected',
      description: 'Your cycles are shorter than 21 days on average.',
      recommendation: 'Frequent cycles may indicate hormonal imbalances. Please consult your healthcare provider.',
      active: true,
    });
  }

  if (data.menorrhagia) {
    alerts.push({
      type: 'danger',
      title: 'Menorrhagia (Heavy Bleeding)',
      description: 'You are experiencing heavy menstrual bleeding.',
      recommendation: 'Heavy bleeding can lead to anemia. Please consult your healthcare provider for evaluation.',
      active: true,
    });
  }

  if (data.amenorrhea) {
    alerts.push({
      type: 'danger',
      title: 'Amenorrhea',
      description: 'Absence of menstruation has been detected.',
      recommendation: 'Missing periods can have various causes. Please consult your healthcare provider immediately.',
      active: true,
    });
  }

  if (data.intermenstrual) {
    alerts.push({
      type: 'info',
      title: 'Intermenstrual Bleeding',
      description: 'Bleeding between periods has been noted.',
      recommendation: 'While often harmless, irregular bleeding should be evaluated by a healthcare provider.',
      active: true,
    });
  }

  if (data.duration_abnormality_flag) {
    alerts.push({
      type: 'warning',
      title: 'Duration Abnormality',
      description: 'Unusual patterns in your cycle duration have been detected.',
      recommendation: 'Monitor your cycles closely and discuss with your healthcare provider.',
      active: true,
    });
  }

  if (data.pattern_disruption_score > 50) {
    alerts.push({
      type: 'warning',
      title: 'High Pattern Disruption',
      description: 'Your cycle patterns show significant irregularity.',
      recommendation: 'Consider lifestyle factors and consult with a healthcare provider.',
      active: true,
    });
  }

  return alerts;
};

// Calculate fertile window based on cycle data
export const calculateFertileWindow = (data: CycleData): FertileWindow => {
  const ovulationDay = data.avg_cycle_length - 14; // Standard luteal phase
  const fertileStart = Math.max(1, ovulationDay - 5); // Sperm can survive up to 5 days
  const fertileEnd = Math.min(data.avg_cycle_length, ovulationDay + 1); // Egg survives ~24 hours

  return {
    start_day: fertileStart,
    end_day: fertileEnd,
    ovulation_day: ovulationDay,
    probability: data.cycle_variation_coeff < 0.15 ? 0.85 : 0.65, // Higher probability for regular cycles
  };
};

// Health tips based on user data
export const generateHealthTips = (data: CycleData): HealthTip[] => {
  const tips: HealthTip[] = [
    {
      id: '1',
      title: 'Cycle Regularity',
      content: `Your cycles are ${data.cycle_variation_coeff < 0.15 ? 'quite regular' : 'somewhat irregular'}. ${
        data.cycle_variation_coeff < 0.15 
          ? 'This is a good sign of hormonal balance!' 
          : 'Consider tracking lifestyle factors that might affect regularity.'
      }`,
      category: 'cycle',
    },
    {
      id: '2',
      title: 'Pain Management',
      content: `Your average pain score is ${data.pain_score}/10. ${
        data.pain_score > 6 
          ? 'Consider discussing pain management options with your healthcare provider.' 
          : 'Your pain levels are within a manageable range.'
      }`,
      category: 'wellness',
    },
    {
      id: '3',
      title: 'Bleeding Volume',
      content: `Your bleeding volume is ${
        data.bleeding_volume_score <= 2 ? 'light' : 
        data.bleeding_volume_score <= 3 ? 'normal' : 'heavy'
      }. ${
        data.bleeding_volume_score > 4 
          ? 'Heavy bleeding may require medical attention.' 
          : 'This is within normal ranges for most women.'
      }`,
      category: 'cycle',
    },
    {
      id: '4',
      title: 'Nutrition for Cycle Health',
      content: 'Iron-rich foods like spinach, lean meats, and legumes can help maintain energy levels during your cycle.',
      category: 'nutrition',
    },
    {
      id: '5',
      title: 'Exercise and Your Cycle',
      content: 'Light exercise during menstruation can help reduce cramps and improve mood. Listen to your body!',
      category: 'exercise',
    },
  ];

  return tips;
};

// Mock historical data for charts
export const mockHistoricalData = {
  cycleLengths: [28, 29, 27, 30, 28, 26, 29, 28, 31, 27, 28, 29],
  painScores: [3, 4, 2, 5, 4, 3, 4, 3, 6, 2, 4, 3],
  bleedingVolumes: [3, 3, 2, 4, 3, 3, 3, 2, 4, 3, 3, 3],
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

// Age and life stage averages for comparison
export const populationAverages = {
  reproductive: {
    avg_cycle_length: 28,
    avg_bleeding_days: 5,
    cycle_variation_coeff: 0.15,
    pain_score: 4,
  },
  perimenopause: {
    avg_cycle_length: 32,
    avg_bleeding_days: 6,
    cycle_variation_coeff: 0.25,
    pain_score: 5,
  },
  postmenopause: {
    avg_cycle_length: 0,
    avg_bleeding_days: 0,
    cycle_variation_coeff: 0,
    pain_score: 2,
  },
};