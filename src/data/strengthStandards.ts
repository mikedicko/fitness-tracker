// Strength standards based on bodyweight multipliers, adjusted for age and gender
// Data compiled from general powerlifting standards, ExRx.net, and age-adjusted norms

export type StrengthLevel = 'beginner' | 'intermediate' | 'advanced' | 'elite';
export type Gender = 'male' | 'female';

export interface StrengthStandard {
  exerciseId: string;
  exerciseName: string;
  // Base multipliers relative to bodyweight for 1RM (male, age 20-39)
  multipliers: {
    beginner: number;
    intermediate: number;
    advanced: number;
    elite: number;
  };
}

// Base strength standards for all exercises (male, age 20-39)
// Values are bodyweight multipliers for 1RM
// For dumbbell exercises, multipliers represent TOTAL weight (both dumbbells combined)
// For bodyweight exercises with added weight, multipliers represent added weight only
export const strengthStandards: StrengthStandard[] = [
  // ==================== CHEST EXERCISES ====================
  {
    exerciseId: 'bench-press',
    exerciseName: 'Bench Press',
    multipliers: { beginner: 0.5, intermediate: 1.0, advanced: 1.5, elite: 2.0 },
  },
  {
    exerciseId: 'incline-bench-press',
    exerciseName: 'Incline Bench Press',
    multipliers: { beginner: 0.4, intermediate: 0.8, advanced: 1.2, elite: 1.6 },
  },
  {
    exerciseId: 'decline-bench-press',
    exerciseName: 'Decline Bench Press',
    multipliers: { beginner: 0.55, intermediate: 1.05, advanced: 1.55, elite: 2.1 },
  },
  {
    exerciseId: 'dumbbell-bench-press',
    exerciseName: 'Dumbbell Bench Press',
    multipliers: { beginner: 0.35, intermediate: 0.7, advanced: 1.1, elite: 1.5 },
  },
  {
    exerciseId: 'incline-dumbbell-press',
    exerciseName: 'Incline Dumbbell Press',
    multipliers: { beginner: 0.3, intermediate: 0.6, advanced: 0.95, elite: 1.3 },
  },
  {
    exerciseId: 'dumbbell-fly',
    exerciseName: 'Dumbbell Fly',
    multipliers: { beginner: 0.15, intermediate: 0.3, advanced: 0.45, elite: 0.65 },
  },
  {
    exerciseId: 'cable-fly',
    exerciseName: 'Cable Fly',
    multipliers: { beginner: 0.1, intermediate: 0.2, advanced: 0.35, elite: 0.5 },
  },
  {
    exerciseId: 'cable-crossover',
    exerciseName: 'Cable Crossover',
    multipliers: { beginner: 0.1, intermediate: 0.2, advanced: 0.35, elite: 0.5 },
  },
  {
    exerciseId: 'chest-press-machine',
    exerciseName: 'Chest Press Machine',
    multipliers: { beginner: 0.4, intermediate: 0.8, advanced: 1.2, elite: 1.6 },
  },
  {
    exerciseId: 'pec-deck',
    exerciseName: 'Pec Deck',
    multipliers: { beginner: 0.2, intermediate: 0.4, advanced: 0.6, elite: 0.85 },
  },
  {
    exerciseId: 'dip-chest',
    exerciseName: 'Dip (Chest)',
    multipliers: { beginner: 0.0, intermediate: 0.25, advanced: 0.5, elite: 0.85 },
  },

  // ==================== BACK EXERCISES ====================
  {
    exerciseId: 'deadlift',
    exerciseName: 'Deadlift',
    multipliers: { beginner: 1.0, intermediate: 1.5, advanced: 2.0, elite: 2.75 },
  },
  {
    exerciseId: 'sumo-deadlift',
    exerciseName: 'Sumo Deadlift',
    multipliers: { beginner: 1.0, intermediate: 1.5, advanced: 2.0, elite: 2.75 },
  },
  {
    exerciseId: 'romanian-deadlift',
    exerciseName: 'Romanian Deadlift',
    multipliers: { beginner: 0.6, intermediate: 1.0, advanced: 1.4, elite: 1.9 },
  },
  {
    exerciseId: 'barbell-row',
    exerciseName: 'Barbell Row',
    multipliers: { beginner: 0.5, intermediate: 0.75, advanced: 1.0, elite: 1.4 },
  },
  {
    exerciseId: 'pendlay-row',
    exerciseName: 'Pendlay Row',
    multipliers: { beginner: 0.45, intermediate: 0.7, advanced: 0.95, elite: 1.3 },
  },
  {
    exerciseId: 'dumbbell-row',
    exerciseName: 'Dumbbell Row',
    multipliers: { beginner: 0.2, intermediate: 0.35, advanced: 0.5, elite: 0.7 },
  },
  {
    exerciseId: 'pull-up',
    exerciseName: 'Pull-Up',
    multipliers: { beginner: 0.0, intermediate: 0.2, advanced: 0.5, elite: 0.85 },
  },
  {
    exerciseId: 'chin-up',
    exerciseName: 'Chin-Up',
    multipliers: { beginner: 0.0, intermediate: 0.25, advanced: 0.55, elite: 0.9 },
  },
  {
    exerciseId: 'lat-pulldown',
    exerciseName: 'Lat Pulldown',
    multipliers: { beginner: 0.4, intermediate: 0.7, advanced: 1.0, elite: 1.3 },
  },
  {
    exerciseId: 'close-grip-pulldown',
    exerciseName: 'Close Grip Pulldown',
    multipliers: { beginner: 0.4, intermediate: 0.7, advanced: 1.0, elite: 1.3 },
  },
  {
    exerciseId: 'cable-row',
    exerciseName: 'Seated Cable Row',
    multipliers: { beginner: 0.4, intermediate: 0.7, advanced: 1.0, elite: 1.35 },
  },
  {
    exerciseId: 't-bar-row',
    exerciseName: 'T-Bar Row',
    multipliers: { beginner: 0.4, intermediate: 0.7, advanced: 1.0, elite: 1.35 },
  },
  {
    exerciseId: 'chest-supported-row',
    exerciseName: 'Chest Supported Row',
    multipliers: { beginner: 0.25, intermediate: 0.45, advanced: 0.7, elite: 1.0 },
  },
  {
    exerciseId: 'face-pull',
    exerciseName: 'Face Pull',
    multipliers: { beginner: 0.1, intermediate: 0.2, advanced: 0.3, elite: 0.45 },
  },

  // ==================== SHOULDER EXERCISES ====================
  {
    exerciseId: 'overhead-press',
    exerciseName: 'Overhead Press',
    multipliers: { beginner: 0.35, intermediate: 0.55, advanced: 0.8, elite: 1.1 },
  },
  {
    exerciseId: 'dumbbell-shoulder-press',
    exerciseName: 'Dumbbell Shoulder Press',
    multipliers: { beginner: 0.25, intermediate: 0.45, advanced: 0.7, elite: 0.95 },
  },
  {
    exerciseId: 'arnold-press',
    exerciseName: 'Arnold Press',
    multipliers: { beginner: 0.2, intermediate: 0.4, advanced: 0.6, elite: 0.85 },
  },
  {
    exerciseId: 'lateral-raise',
    exerciseName: 'Lateral Raise',
    multipliers: { beginner: 0.05, intermediate: 0.1, advanced: 0.18, elite: 0.27 },
  },
  {
    exerciseId: 'cable-lateral-raise',
    exerciseName: 'Cable Lateral Raise',
    multipliers: { beginner: 0.04, intermediate: 0.08, advanced: 0.14, elite: 0.22 },
  },
  {
    exerciseId: 'front-raise',
    exerciseName: 'Front Raise',
    multipliers: { beginner: 0.06, intermediate: 0.12, advanced: 0.2, elite: 0.3 },
  },
  {
    exerciseId: 'rear-delt-fly',
    exerciseName: 'Rear Delt Fly',
    multipliers: { beginner: 0.05, intermediate: 0.1, advanced: 0.17, elite: 0.25 },
  },
  {
    exerciseId: 'reverse-pec-deck',
    exerciseName: 'Reverse Pec Deck',
    multipliers: { beginner: 0.15, intermediate: 0.3, advanced: 0.45, elite: 0.65 },
  },
  {
    exerciseId: 'upright-row',
    exerciseName: 'Upright Row',
    multipliers: { beginner: 0.25, intermediate: 0.4, advanced: 0.6, elite: 0.8 },
  },
  {
    exerciseId: 'shrug',
    exerciseName: 'Barbell Shrug',
    multipliers: { beginner: 0.6, intermediate: 1.0, advanced: 1.5, elite: 2.0 },
  },
  {
    exerciseId: 'dumbbell-shrug',
    exerciseName: 'Dumbbell Shrug',
    multipliers: { beginner: 0.4, intermediate: 0.7, advanced: 1.1, elite: 1.5 },
  },

  // ==================== BICEP EXERCISES ====================
  {
    exerciseId: 'barbell-curl',
    exerciseName: 'Barbell Curl',
    multipliers: { beginner: 0.2, intermediate: 0.4, advanced: 0.6, elite: 0.85 },
  },
  {
    exerciseId: 'ez-bar-curl',
    exerciseName: 'EZ Bar Curl',
    multipliers: { beginner: 0.2, intermediate: 0.38, advanced: 0.55, elite: 0.8 },
  },
  {
    exerciseId: 'dumbbell-curl',
    exerciseName: 'Dumbbell Curl',
    multipliers: { beginner: 0.12, intermediate: 0.25, advanced: 0.4, elite: 0.55 },
  },
  {
    exerciseId: 'hammer-curl',
    exerciseName: 'Hammer Curl',
    multipliers: { beginner: 0.14, intermediate: 0.28, advanced: 0.44, elite: 0.6 },
  },
  {
    exerciseId: 'incline-curl',
    exerciseName: 'Incline Curl',
    multipliers: { beginner: 0.1, intermediate: 0.2, advanced: 0.32, elite: 0.45 },
  },
  {
    exerciseId: 'preacher-curl',
    exerciseName: 'Preacher Curl',
    multipliers: { beginner: 0.15, intermediate: 0.3, advanced: 0.45, elite: 0.65 },
  },
  {
    exerciseId: 'cable-curl',
    exerciseName: 'Cable Curl',
    multipliers: { beginner: 0.12, intermediate: 0.25, advanced: 0.4, elite: 0.55 },
  },
  {
    exerciseId: 'concentration-curl',
    exerciseName: 'Concentration Curl',
    multipliers: { beginner: 0.06, intermediate: 0.12, advanced: 0.2, elite: 0.28 },
  },

  // ==================== TRICEP EXERCISES ====================
  {
    exerciseId: 'close-grip-bench',
    exerciseName: 'Close Grip Bench',
    multipliers: { beginner: 0.4, intermediate: 0.8, advanced: 1.2, elite: 1.6 },
  },
  {
    exerciseId: 'skull-crusher',
    exerciseName: 'Skull Crusher',
    multipliers: { beginner: 0.15, intermediate: 0.3, advanced: 0.5, elite: 0.7 },
  },
  {
    exerciseId: 'overhead-tricep-extension',
    exerciseName: 'Overhead Tricep Extension',
    multipliers: { beginner: 0.1, intermediate: 0.2, advanced: 0.35, elite: 0.5 },
  },
  {
    exerciseId: 'tricep-pushdown',
    exerciseName: 'Tricep Pushdown',
    multipliers: { beginner: 0.15, intermediate: 0.3, advanced: 0.5, elite: 0.7 },
  },
  {
    exerciseId: 'rope-pushdown',
    exerciseName: 'Rope Pushdown',
    multipliers: { beginner: 0.12, intermediate: 0.25, advanced: 0.42, elite: 0.6 },
  },
  {
    exerciseId: 'tricep-dip',
    exerciseName: 'Tricep Dip',
    multipliers: { beginner: 0.0, intermediate: 0.25, advanced: 0.5, elite: 0.8 },
  },
  {
    exerciseId: 'tricep-kickback',
    exerciseName: 'Tricep Kickback',
    multipliers: { beginner: 0.04, intermediate: 0.08, advanced: 0.14, elite: 0.2 },
  },

  // ==================== LEG EXERCISES - QUADS ====================
  {
    exerciseId: 'squat',
    exerciseName: 'Squat',
    multipliers: { beginner: 0.75, intermediate: 1.25, advanced: 1.75, elite: 2.5 },
  },
  {
    exerciseId: 'front-squat',
    exerciseName: 'Front Squat',
    multipliers: { beginner: 0.6, intermediate: 1.0, advanced: 1.4, elite: 1.9 },
  },
  {
    exerciseId: 'goblet-squat',
    exerciseName: 'Goblet Squat',
    multipliers: { beginner: 0.2, intermediate: 0.35, advanced: 0.55, elite: 0.75 },
  },
  {
    exerciseId: 'leg-press',
    exerciseName: 'Leg Press',
    multipliers: { beginner: 1.5, intermediate: 2.5, advanced: 3.5, elite: 5.0 },
  },
  {
    exerciseId: 'hack-squat',
    exerciseName: 'Hack Squat',
    multipliers: { beginner: 0.8, intermediate: 1.4, advanced: 2.0, elite: 2.8 },
  },
  {
    exerciseId: 'leg-extension',
    exerciseName: 'Leg Extension',
    multipliers: { beginner: 0.3, intermediate: 0.5, advanced: 0.75, elite: 1.0 },
  },
  {
    exerciseId: 'lunge',
    exerciseName: 'Dumbbell Lunge',
    multipliers: { beginner: 0.2, intermediate: 0.4, advanced: 0.65, elite: 0.9 },
  },
  {
    exerciseId: 'walking-lunge',
    exerciseName: 'Walking Lunge',
    multipliers: { beginner: 0.2, intermediate: 0.4, advanced: 0.65, elite: 0.9 },
  },
  {
    exerciseId: 'bulgarian-split-squat',
    exerciseName: 'Bulgarian Split Squat',
    multipliers: { beginner: 0.2, intermediate: 0.4, advanced: 0.65, elite: 0.9 },
  },
  {
    exerciseId: 'step-up',
    exerciseName: 'Step Up',
    multipliers: { beginner: 0.15, intermediate: 0.3, advanced: 0.5, elite: 0.7 },
  },

  // ==================== LEG EXERCISES - HAMSTRINGS/GLUTES ====================
  {
    exerciseId: 'leg-curl',
    exerciseName: 'Lying Leg Curl',
    multipliers: { beginner: 0.2, intermediate: 0.35, advanced: 0.55, elite: 0.75 },
  },
  {
    exerciseId: 'seated-leg-curl',
    exerciseName: 'Seated Leg Curl',
    multipliers: { beginner: 0.2, intermediate: 0.35, advanced: 0.55, elite: 0.75 },
  },
  {
    exerciseId: 'glute-ham-raise',
    exerciseName: 'Glute Ham Raise',
    multipliers: { beginner: 0.0, intermediate: 0.15, advanced: 0.35, elite: 0.55 },
  },
  {
    exerciseId: 'hip-thrust',
    exerciseName: 'Hip Thrust',
    multipliers: { beginner: 0.5, intermediate: 1.0, advanced: 1.5, elite: 2.0 },
  },
  {
    exerciseId: 'cable-pull-through',
    exerciseName: 'Cable Pull Through',
    multipliers: { beginner: 0.2, intermediate: 0.35, advanced: 0.55, elite: 0.75 },
  },
  {
    exerciseId: 'good-morning',
    exerciseName: 'Good Morning',
    multipliers: { beginner: 0.3, intermediate: 0.5, advanced: 0.75, elite: 1.0 },
  },
  {
    exerciseId: 'glute-kickback',
    exerciseName: 'Glute Kickback',
    multipliers: { beginner: 0.1, intermediate: 0.2, advanced: 0.32, elite: 0.45 },
  },

  // ==================== CALF EXERCISES ====================
  {
    exerciseId: 'standing-calf-raise',
    exerciseName: 'Standing Calf Raise',
    multipliers: { beginner: 0.5, intermediate: 1.0, advanced: 1.5, elite: 2.0 },
  },
  {
    exerciseId: 'seated-calf-raise',
    exerciseName: 'Seated Calf Raise',
    multipliers: { beginner: 0.3, intermediate: 0.55, advanced: 0.85, elite: 1.2 },
  },
  {
    exerciseId: 'leg-press-calf-raise',
    exerciseName: 'Leg Press Calf Raise',
    multipliers: { beginner: 1.0, intermediate: 1.75, advanced: 2.5, elite: 3.5 },
  },

  // ==================== CORE EXERCISES ====================
  {
    exerciseId: 'hanging-leg-raise',
    exerciseName: 'Hanging Leg Raise',
    multipliers: { beginner: 0.0, intermediate: 0.1, advanced: 0.25, elite: 0.4 },
  },
  {
    exerciseId: 'cable-crunch',
    exerciseName: 'Cable Crunch',
    multipliers: { beginner: 0.25, intermediate: 0.45, advanced: 0.7, elite: 1.0 },
  },
  {
    exerciseId: 'ab-wheel',
    exerciseName: 'Ab Wheel Rollout',
    multipliers: { beginner: 0.0, intermediate: 0.1, advanced: 0.2, elite: 0.35 },
  },
  {
    exerciseId: 'russian-twist',
    exerciseName: 'Russian Twist',
    multipliers: { beginner: 0.05, intermediate: 0.12, advanced: 0.2, elite: 0.3 },
  },
  {
    exerciseId: 'woodchop',
    exerciseName: 'Cable Woodchop',
    multipliers: { beginner: 0.1, intermediate: 0.2, advanced: 0.35, elite: 0.5 },
  },
];

// Age adjustment factors
// These represent the percentage of peak strength typically maintained at each age
// Based on research on age-related strength decline
const ageAdjustmentFactors: { maxAge: number; factor: number }[] = [
  { maxAge: 19, factor: 0.90 },   // Teens still developing
  { maxAge: 29, factor: 1.00 },   // Peak years
  { maxAge: 39, factor: 1.00 },   // Still near peak
  { maxAge: 44, factor: 0.95 },   // Slight decline begins
  { maxAge: 49, factor: 0.90 },   //
  { maxAge: 54, factor: 0.85 },   //
  { maxAge: 59, factor: 0.80 },   //
  { maxAge: 64, factor: 0.75 },   //
  { maxAge: 69, factor: 0.70 },   //
  { maxAge: 74, factor: 0.65 },   //
  { maxAge: 79, factor: 0.60 },   //
  { maxAge: Infinity, factor: 0.55 }, // 80+
];

// Gender adjustment factors
// Female standards are typically 55-65% of male standards for upper body,
// and 70-80% for lower body
// Exercises not listed here will use default based on muscle group
const genderFactors: Record<string, { male: number; female: number }> = {
  // Chest - Upper body push (55-60%)
  'bench-press': { male: 1.0, female: 0.60 },
  'incline-bench-press': { male: 1.0, female: 0.60 },
  'decline-bench-press': { male: 1.0, female: 0.60 },
  'dumbbell-bench-press': { male: 1.0, female: 0.60 },
  'incline-dumbbell-press': { male: 1.0, female: 0.60 },
  'dumbbell-fly': { male: 1.0, female: 0.60 },
  'cable-fly': { male: 1.0, female: 0.60 },
  'cable-crossover': { male: 1.0, female: 0.60 },
  'chest-press-machine': { male: 1.0, female: 0.60 },
  'pec-deck': { male: 1.0, female: 0.60 },
  'dip-chest': { male: 1.0, female: 0.55 },

  // Back - Upper body pull (65-70%)
  'deadlift': { male: 1.0, female: 0.75 },
  'sumo-deadlift': { male: 1.0, female: 0.75 },
  'romanian-deadlift': { male: 1.0, female: 0.75 },
  'barbell-row': { male: 1.0, female: 0.65 },
  'pendlay-row': { male: 1.0, female: 0.65 },
  'dumbbell-row': { male: 1.0, female: 0.65 },
  'pull-up': { male: 1.0, female: 0.55 },
  'chin-up': { male: 1.0, female: 0.55 },
  'lat-pulldown': { male: 1.0, female: 0.65 },
  'close-grip-pulldown': { male: 1.0, female: 0.65 },
  'cable-row': { male: 1.0, female: 0.65 },
  't-bar-row': { male: 1.0, female: 0.65 },
  'chest-supported-row': { male: 1.0, female: 0.65 },
  'face-pull': { male: 1.0, female: 0.70 },

  // Shoulders - Upper body (55-65%)
  'overhead-press': { male: 1.0, female: 0.60 },
  'dumbbell-shoulder-press': { male: 1.0, female: 0.60 },
  'arnold-press': { male: 1.0, female: 0.60 },
  'lateral-raise': { male: 1.0, female: 0.65 },
  'cable-lateral-raise': { male: 1.0, female: 0.65 },
  'front-raise': { male: 1.0, female: 0.65 },
  'rear-delt-fly': { male: 1.0, female: 0.65 },
  'reverse-pec-deck': { male: 1.0, female: 0.65 },
  'upright-row': { male: 1.0, female: 0.60 },
  'shrug': { male: 1.0, female: 0.65 },
  'dumbbell-shrug': { male: 1.0, female: 0.65 },

  // Biceps - Upper body isolation (60-65%)
  'barbell-curl': { male: 1.0, female: 0.60 },
  'ez-bar-curl': { male: 1.0, female: 0.60 },
  'dumbbell-curl': { male: 1.0, female: 0.60 },
  'hammer-curl': { male: 1.0, female: 0.60 },
  'incline-curl': { male: 1.0, female: 0.60 },
  'preacher-curl': { male: 1.0, female: 0.60 },
  'cable-curl': { male: 1.0, female: 0.60 },
  'concentration-curl': { male: 1.0, female: 0.60 },

  // Triceps - Upper body (55-60%)
  'close-grip-bench': { male: 1.0, female: 0.58 },
  'skull-crusher': { male: 1.0, female: 0.60 },
  'overhead-tricep-extension': { male: 1.0, female: 0.60 },
  'tricep-pushdown': { male: 1.0, female: 0.60 },
  'rope-pushdown': { male: 1.0, female: 0.60 },
  'tricep-dip': { male: 1.0, female: 0.55 },
  'tricep-kickback': { male: 1.0, female: 0.65 },

  // Legs - Lower body (70-80%)
  'squat': { male: 1.0, female: 0.75 },
  'front-squat': { male: 1.0, female: 0.75 },
  'goblet-squat': { male: 1.0, female: 0.75 },
  'leg-press': { male: 1.0, female: 0.80 },
  'hack-squat': { male: 1.0, female: 0.75 },
  'leg-extension': { male: 1.0, female: 0.75 },
  'lunge': { male: 1.0, female: 0.75 },
  'walking-lunge': { male: 1.0, female: 0.75 },
  'bulgarian-split-squat': { male: 1.0, female: 0.75 },
  'step-up': { male: 1.0, female: 0.75 },
  'leg-curl': { male: 1.0, female: 0.75 },
  'seated-leg-curl': { male: 1.0, female: 0.75 },
  'glute-ham-raise': { male: 1.0, female: 0.80 },
  'hip-thrust': { male: 1.0, female: 0.85 },
  'cable-pull-through': { male: 1.0, female: 0.80 },
  'good-morning': { male: 1.0, female: 0.75 },
  'glute-kickback': { male: 1.0, female: 0.85 },
  'standing-calf-raise': { male: 1.0, female: 0.80 },
  'seated-calf-raise': { male: 1.0, female: 0.80 },
  'leg-press-calf-raise': { male: 1.0, female: 0.80 },

  // Core (70-75%)
  'hanging-leg-raise': { male: 1.0, female: 0.70 },
  'cable-crunch': { male: 1.0, female: 0.70 },
  'ab-wheel': { male: 1.0, female: 0.70 },
  'russian-twist': { male: 1.0, female: 0.75 },
  'woodchop': { male: 1.0, female: 0.70 },
};

// Calculate age from birth date
export function calculateAge(birthDate: Date | string | undefined): number | undefined {
  if (!birthDate) return undefined;

  // Convert string to Date if needed
  const date = typeof birthDate === 'string' ? new Date(birthDate) : birthDate;

  // Validate the date
  if (isNaN(date.getTime())) return undefined;

  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  const monthDiff = today.getMonth() - date.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
    age--;
  }

  return age;
}

// Get age adjustment factor
export function getAgeAdjustment(age: number): number {
  for (const bracket of ageAdjustmentFactors) {
    if (age <= bracket.maxAge) {
      return bracket.factor;
    }
  }
  return 0.55; // Default for very old age
}

// Get gender adjustment factor for an exercise
export function getGenderAdjustment(exerciseId: string, gender: Gender): number {
  const factors = genderFactors[exerciseId];
  if (!factors) return gender === 'male' ? 1.0 : 0.70; // Default
  return factors[gender];
}

// Get adjusted multipliers based on age and gender
export function getAdjustedMultipliers(
  baseMultipliers: StrengthStandard['multipliers'],
  age: number | undefined,
  gender: Gender | undefined,
  exerciseId: string
): StrengthStandard['multipliers'] {
  // Default to male, 30 years old if not specified
  const effectiveAge = age ?? 30;
  const effectiveGender = gender ?? 'male';

  const ageAdj = getAgeAdjustment(effectiveAge);
  const genderAdj = getGenderAdjustment(exerciseId, effectiveGender);

  // The adjustment factor lowers the standards, making them more achievable
  // for older lifters and females
  const totalAdjustment = ageAdj * genderAdj;

  return {
    beginner: baseMultipliers.beginner * totalAdjustment,
    intermediate: baseMultipliers.intermediate * totalAdjustment,
    advanced: baseMultipliers.advanced * totalAdjustment,
    elite: baseMultipliers.elite * totalAdjustment,
  };
}

// Level colors and labels
export const levelColors: Record<StrengthLevel, string> = {
  beginner: '#38bdf8', // sky-400 - light blue
  intermediate: '#22c55e', // green-500 - green
  advanced: '#5ec8ea', // primary - off plan blue
  elite: '#fbbf24', // amber-400 - gold
};

export const levelLabels: Record<StrengthLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  elite: 'Elite',
};

// Get the user's level based on their 1RM and bodyweight
export function getStrengthLevel(
  oneRepMax: number,
  bodyweight: number,
  standards: StrengthStandard['multipliers']
): StrengthLevel {
  const ratio = oneRepMax / bodyweight;

  if (ratio >= standards.elite) return 'elite';
  if (ratio >= standards.advanced) return 'advanced';
  if (ratio >= standards.intermediate) return 'intermediate';
  return 'beginner';
}

// Calculate progress toward next level (0-100%)
export function getProgressToNextLevel(
  oneRepMax: number,
  bodyweight: number,
  standards: StrengthStandard['multipliers']
): { currentLevel: StrengthLevel; progress: number; nextLevel: StrengthLevel | null; targetWeight: number } {
  const ratio = oneRepMax / bodyweight;
  const levels: StrengthLevel[] = ['beginner', 'intermediate', 'advanced', 'elite'];

  for (let i = levels.length - 1; i >= 0; i--) {
    const level = levels[i];
    const threshold = standards[level];

    if (ratio >= threshold) {
      // At this level or above
      if (i === levels.length - 1) {
        // At elite, no next level
        return {
          currentLevel: level,
          progress: 100,
          nextLevel: null,
          targetWeight: Math.round(threshold * bodyweight),
        };
      }

      // Calculate progress to next level
      const nextLevel = levels[i + 1];
      const nextThreshold = standards[nextLevel];
      const progress = ((ratio - threshold) / (nextThreshold - threshold)) * 100;

      return {
        currentLevel: level,
        progress: Math.min(100, Math.max(0, progress)),
        nextLevel,
        targetWeight: Math.round(nextThreshold * bodyweight),
      };
    }
  }

  // Below beginner
  const beginnerThreshold = standards.beginner;
  const progress = (ratio / beginnerThreshold) * 100;

  return {
    currentLevel: 'beginner',
    progress: Math.min(100, Math.max(0, progress)),
    nextLevel: 'intermediate',
    targetWeight: Math.round(standards.intermediate * bodyweight),
  };
}

// Get the target weight for each level based on bodyweight
export function getLevelTargets(
  bodyweight: number,
  standards: StrengthStandard['multipliers']
): Record<StrengthLevel, number> {
  return {
    beginner: Math.round(standards.beginner * bodyweight),
    intermediate: Math.round(standards.intermediate * bodyweight),
    advanced: Math.round(standards.advanced * bodyweight),
    elite: Math.round(standards.elite * bodyweight),
  };
}

// Get age bracket description for display
export function getAgeBracket(age: number): string {
  if (age < 20) return 'Teen (under 20)';
  if (age < 30) return '20s';
  if (age < 40) return '30s';
  if (age < 50) return '40s';
  if (age < 60) return '50s';
  if (age < 70) return '60s';
  if (age < 80) return '70s';
  return '80+';
}

// Calculate overall strength score from multiple lifts
export function calculateOverallStrengthScore(
  liftStats: Array<{ oneRepMax: number; targets: Record<StrengthLevel, number> }>,
  bodyweight: number
): { score: number; percentile: string; level: StrengthLevel } {
  if (liftStats.length === 0) {
    return { score: 0, percentile: '', level: 'beginner' };
  }

  // For each lift, calculate normalized score as percentage of elite
  const normalizedScores = liftStats.map((lift) => {
    return (lift.oneRepMax / lift.targets.elite) * 100;
  });

  // Average all normalized scores
  const averageScore = Math.round(
    normalizedScores.reduce((sum, score) => sum + score, 0) / normalizedScores.length
  );

  // Map to level based on score
  let level: StrengthLevel;
  let percentile: string;

  if (averageScore >= 75) {
    level = 'elite';
    percentile = 'Top 1%';
  } else if (averageScore >= 50) {
    level = 'advanced';
    percentile = 'Top 10%';
  } else if (averageScore >= 25) {
    level = 'intermediate';
    percentile = 'Top 30%';
  } else {
    level = 'beginner';
    percentile = 'Building';
  }

  return {
    score: averageScore,
    percentile,
    level,
  };
}
