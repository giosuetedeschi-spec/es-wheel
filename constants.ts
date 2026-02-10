import { CategoryColor } from './types';

export const TURN_DURATION = 90; // 1 minute 30 seconds

export const CATEGORIES: CategoryColor[] = [
  { category: 'Ser y Estar', color: 'bg-red-500', hex: '#EF4444', textColor: 'text-red-500' },
  { category: 'Pretérito Perfecto', color: 'bg-yellow-400', hex: '#FACC15', textColor: 'text-yellow-500' },
  { category: 'Gustar', color: 'bg-green-500', hex: '#22C55E', textColor: 'text-green-500' },
  { category: 'Comparativos', color: 'bg-cyan-400', hex: '#22D3EE', textColor: 'text-cyan-500' },
  { category: 'Reflexivos', color: 'bg-orange-500', hex: '#F97316', textColor: 'text-orange-500' },
  { category: 'Ortográficos', color: 'bg-pink-400', hex: '#E879F9', textColor: 'text-pink-500' },
];

export const FEEDBACK_THRESHOLDS = {
  EXCELLENT: 15,
  GOOD: 8,
  FAIR: 0
};
