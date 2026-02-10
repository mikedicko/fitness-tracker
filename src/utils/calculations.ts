import { WorkoutSession, WorkoutExercise, WorkoutSet, WeightUnit } from '../types';

// Calculate estimated 1RM using various formulas
export function calculateE1RM(weight: number, reps: number, formula: 'epley' | 'brzycki' | 'lombardi' = 'epley'): number {
  if (reps === 1) return weight;
  if (reps === 0 || weight === 0) return 0;

  switch (formula) {
    case 'epley':
      return Math.round(weight * (1 + reps / 30));
    case 'brzycki':
      return Math.round(weight * (36 / (37 - reps)));
    case 'lombardi':
      return Math.round(weight * Math.pow(reps, 0.1));
    default:
      return Math.round(weight * (1 + reps / 30));
  }
}

// Calculate total volume for a workout
export function calculateWorkoutVolume(exercises: WorkoutExercise[]): number {
  return exercises.reduce((total, exercise) => {
    return total + exercise.sets.reduce((setTotal, set) => {
      if (!set.completed || set.isWarmup) return setTotal;
      return setTotal + (set.actualWeight || 0) * (set.actualReps || 0);
    }, 0);
  }, 0);
}

// Calculate total sets for a workout
export function calculateTotalSets(exercises: WorkoutExercise[]): number {
  return exercises.reduce((total, exercise) => {
    return total + exercise.sets.filter(s => s.completed && !s.isWarmup).length;
  }, 0);
}

// Convert weight between units
export function convertWeight(weight: number, from: WeightUnit, to: WeightUnit): number {
  if (from === to) return weight;
  if (from === 'lbs' && to === 'kg') return Math.round(weight * 0.453592 * 10) / 10;
  if (from === 'kg' && to === 'lbs') return Math.round(weight * 2.20462 * 10) / 10;
  return weight;
}

// Calculate what plates to load on the bar
export function calculatePlates(
  targetWeight: number,
  barWeight: number = 45,
  unit: WeightUnit = 'lbs'
): { plates: number[]; remainder: number } {
  const availablePlates = unit === 'lbs'
    ? [45, 35, 25, 10, 5, 2.5]
    : [20, 15, 10, 5, 2.5, 1.25];

  const weightPerSide = (targetWeight - barWeight) / 2;
  const plates: number[] = [];
  let remaining = weightPerSide;

  for (const plate of availablePlates) {
    while (remaining >= plate) {
      plates.push(plate);
      remaining -= plate;
    }
  }

  return { plates, remainder: remaining };
}

// Format weight with unit
export function formatWeight(weight: number, unit: WeightUnit): string {
  return `${weight} ${unit}`;
}

// Format duration in seconds to mm:ss or hh:mm:ss
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

// Format large numbers (1000 -> 1k, 1000000 -> 1M)
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toLocaleString();
}

// Calculate week number of the year
export function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

// Check if user should consider a deload
export function shouldSuggestDeload(
  sessions: WorkoutSession[],
  weeksWithoutDeload: number = 4
): boolean {
  if (sessions.length < weeksWithoutDeload * 3) return false; // Need enough data

  const now = new Date();
  const cutoffDate = new Date(now.getTime() - weeksWithoutDeload * 7 * 24 * 60 * 60 * 1000);

  const recentSessions = sessions.filter(s => new Date(s.startTime) >= cutoffDate);
  const hasDeload = recentSessions.some(s => s.isDeload);

  return !hasDeload && recentSessions.length >= weeksWithoutDeload * 2;
}

// Calculate progressive overload suggestion
export function suggestNextWeight(
  lastWeight: number,
  lastReps: number,
  targetReps: number,
  incrementAmount: number = 5
): number {
  // If hit target reps, suggest increase
  if (lastReps >= targetReps) {
    return lastWeight + incrementAmount;
  }
  // If close to target (within 2 reps), keep same weight
  if (lastReps >= targetReps - 2) {
    return lastWeight;
  }
  // If significantly below target, suggest decrease
  return Math.max(0, lastWeight - incrementAmount);
}

// Calculate RPE from reps in reserve (RIR)
export function rirToRPE(rir: number): number {
  return 10 - rir;
}

// Calculate estimated reps in reserve from RPE
export function rpeToRIR(rpe: number): number {
  return 10 - rpe;
}

// Get muscle group color for UI
export function getMuscleGroupColor(muscle: string): string {
  const colors: Record<string, string> = {
    chest: 'bg-red-500/20 text-red-300 border-red-500/30',
    back: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    shoulders: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    biceps: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    triceps: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
    forearms: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    core: 'bg-green-500/20 text-green-300 border-green-500/30',
    quads: 'bg-primary/20 text-primary-300 border-primary/30',
    hamstrings: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
    glutes: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    calves: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    traps: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    lats: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  };
  return colors[muscle] || 'bg-gray-500/20 text-gray-300 border-gray-500/30';
}

// Generate unique ID
export function generateId(): string {
  return crypto.randomUUID();
}

// Create empty set
export function createEmptySet(setNumber: number, isWarmup: boolean = false): WorkoutSet {
  return {
    id: generateId(),
    setNumber,
    completed: false,
    isWarmup,
    isDropSet: false,
    isFailure: false,
  };
}

// Clone a workout template for use
export function cloneWorkoutExercise(exercise: WorkoutExercise): WorkoutExercise {
  return {
    ...exercise,
    id: generateId(),
    sets: exercise.sets.map(set => ({
      ...set,
      id: generateId(),
      completed: false,
      actualReps: undefined,
      actualWeight: undefined,
    })),
  };
}
