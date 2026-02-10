import { useState, useEffect, useCallback } from 'react';

// Fitness objectives for auto-generation
export type FitnessObjective = 'lean' | 'lose_weight' | 'gain_muscle' | 'improve_endurance' | 'general_health';

export const FITNESS_OBJECTIVES: { id: FitnessObjective; label: string; description: string }[] = [
  { id: 'lean', label: 'Get Lean', description: 'Reduce body fat while maintaining muscle' },
  { id: 'lose_weight', label: 'Lose Weight', description: 'Focus on calorie deficit and cardio' },
  { id: 'gain_muscle', label: 'Build Muscle', description: 'Increase strength and muscle mass' },
  { id: 'improve_endurance', label: 'Improve Endurance', description: 'Better cardiovascular fitness' },
  { id: 'general_health', label: 'General Health', description: 'Balanced approach to wellness' },
];

// Weekly goals structure
export interface WellnessGoals {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: Date;
  objectives: FitnessObjective[];

  // Daily targets
  sleepHours: number;           // Target hours of sleep per night
  calories: number;             // Target active calories burned
  exerciseMinutes: number;      // Target exercise minutes
  restingHRMax: number;         // Target max resting HR (lower is better)
  strainMin: number;            // Minimum daily strain
  recoveryMin: number;          // Minimum recovery score
  steps: number;                // Daily step goal
}

// Daily progress tracking
export interface DailyProgress {
  date: string;
  goalsHit: number;
  totalGoals: number;
  details: {
    sleep: { hit: boolean; current: number; target: number };
    calories: { hit: boolean; current: number; target: number };
    exercise: { hit: boolean; current: number; target: number };
    restingHR: { hit: boolean; current: number; target: number };
    strain: { hit: boolean; current: number; target: number };
    recovery: { hit: boolean; current: number; target: number };
    steps: { hit: boolean; current: number; target: number };
  };
}

// Default goals template
const DEFAULT_GOALS: Omit<WellnessGoals, 'id' | 'name' | 'isActive' | 'createdAt' | 'objectives'> = {
  sleepHours: 7,
  calories: 500,
  exerciseMinutes: 30,
  restingHRMax: 65,
  strainMin: 10,
  recoveryMin: 50,
  steps: 10000,
};

// Generate goals based on user profile and objectives
export function generateGoals(
  objectives: FitnessObjective[],
  userProfile: {
    age?: number;
    weight?: number; // in kg
    height?: number; // in cm
    gender?: 'male' | 'female';
  }
): Omit<WellnessGoals, 'id' | 'name' | 'isActive' | 'createdAt' | 'objectives'> {
  const { age = 30, weight = 75, gender = 'male' } = userProfile;

  // Base values
  let goals = { ...DEFAULT_GOALS };

  // Adjust based on age
  if (age > 50) {
    goals.restingHRMax = 70;
    goals.recoveryMin = 55;
  } else if (age < 25) {
    goals.recoveryMin = 45;
  }

  // Adjust based on gender
  if (gender === 'female') {
    goals.calories = Math.round(goals.calories * 0.85);
    goals.strainMin = goals.strainMin - 1;
  }

  // Adjust based on objectives
  if (objectives.includes('lose_weight')) {
    goals.calories = Math.round(weight * 8);
    goals.steps = 12000;
    goals.exerciseMinutes = 45;
    goals.strainMin = 12;
  }

  if (objectives.includes('gain_muscle')) {
    goals.sleepHours = 8;
    goals.recoveryMin = 60;
    goals.strainMin = 12;
  }

  if (objectives.includes('lean')) {
    goals.calories = Math.round(weight * 7);
    goals.exerciseMinutes = 40;
    goals.steps = 10000;
    goals.strainMin = 11;
  }

  if (objectives.includes('improve_endurance')) {
    goals.strainMin = 14;
    goals.exerciseMinutes = 45;
    goals.steps = 12000;
  }

  if (objectives.includes('general_health')) {
    goals.sleepHours = 7.5;
  }

  return goals;
}

// Calculate today's goal progress
export function calculateDailyProgress(
  goals: WellnessGoals | null,
  currentData: {
    sleepHours?: number;
    calories?: number;
    exerciseMinutes?: number;
    restingHR?: number;
    strain?: number;
    recovery?: number;
    steps?: number;
  }
): DailyProgress {
  const today = new Date().toISOString().split('T')[0];

  if (!goals) {
    return {
      date: today,
      goalsHit: 0,
      totalGoals: 0,
      details: {
        sleep: { hit: false, current: 0, target: 0 },
        calories: { hit: false, current: 0, target: 0 },
        exercise: { hit: false, current: 0, target: 0 },
        restingHR: { hit: false, current: 0, target: 0 },
        strain: { hit: false, current: 0, target: 0 },
        recovery: { hit: false, current: 0, target: 0 },
        steps: { hit: false, current: 0, target: 0 },
      },
    };
  }

  const details = {
    sleep: {
      hit: (currentData.sleepHours ?? 0) >= goals.sleepHours,
      current: currentData.sleepHours ?? 0,
      target: goals.sleepHours,
    },
    calories: {
      hit: (currentData.calories ?? 0) >= goals.calories,
      current: currentData.calories ?? 0,
      target: goals.calories,
    },
    exercise: {
      hit: (currentData.exerciseMinutes ?? 0) >= goals.exerciseMinutes,
      current: currentData.exerciseMinutes ?? 0,
      target: goals.exerciseMinutes,
    },
    restingHR: {
      hit: currentData.restingHR ? currentData.restingHR <= goals.restingHRMax : false,
      current: currentData.restingHR ?? 0,
      target: goals.restingHRMax,
    },
    strain: {
      hit: (currentData.strain ?? 0) >= goals.strainMin,
      current: currentData.strain ?? 0,
      target: goals.strainMin,
    },
    recovery: {
      hit: (currentData.recovery ?? 0) >= goals.recoveryMin,
      current: currentData.recovery ?? 0,
      target: goals.recoveryMin,
    },
    steps: {
      hit: (currentData.steps ?? 0) >= goals.steps,
      current: currentData.steps ?? 0,
      target: goals.steps,
    },
  };

  const goalsHit = Object.values(details).filter(d => d.hit).length;
  const totalGoals = Object.keys(details).length;

  return { date: today, goalsHit, totalGoals, details };
}

const GOALS_STORAGE_KEY = 'wellness_goals';
const TEMPLATES_STORAGE_KEY = 'wellness_templates';

export function useWellnessGoals() {
  const [activeGoals, setActiveGoals] = useState<WellnessGoals | null>(null);
  const [templates, setTemplates] = useState<WellnessGoals[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage
  useEffect(() => {
    const storedGoals = localStorage.getItem(GOALS_STORAGE_KEY);
    const storedTemplates = localStorage.getItem(TEMPLATES_STORAGE_KEY);

    if (storedGoals) {
      try {
        const parsed = JSON.parse(storedGoals);
        setActiveGoals({
          ...parsed,
          createdAt: new Date(parsed.createdAt),
        });
      } catch (e) {
        console.error('Failed to parse goals:', e);
      }
    }

    if (storedTemplates) {
      try {
        const parsed = JSON.parse(storedTemplates);
        setTemplates(parsed.map((t: WellnessGoals) => ({
          ...t,
          createdAt: new Date(t.createdAt),
        })));
      } catch (e) {
        console.error('Failed to parse templates:', e);
      }
    }

    setIsLoading(false);
  }, []);

  // Save active goals
  const saveGoals = useCallback((goals: WellnessGoals) => {
    setActiveGoals(goals);
    localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
  }, []);

  // Create new goals from scratch or auto-generate
  const createGoals = useCallback((
    name: string,
    objectives: FitnessObjective[],
    userProfile: { age?: number; weight?: number; height?: number; gender?: 'male' | 'female' },
    customGoals?: Partial<Omit<WellnessGoals, 'id' | 'name' | 'isActive' | 'createdAt' | 'objectives'>>
  ): WellnessGoals => {
    const generatedGoals = generateGoals(objectives, userProfile);

    const newGoals: WellnessGoals = {
      id: `goals_${Date.now()}`,
      name,
      isActive: true,
      createdAt: new Date(),
      objectives,
      ...generatedGoals,
      ...customGoals,
    };

    saveGoals(newGoals);
    return newGoals;
  }, [saveGoals]);

  // Save current goals as template
  const saveAsTemplate = useCallback((name: string) => {
    if (!activeGoals) return;

    const template: WellnessGoals = {
      ...activeGoals,
      id: `template_${Date.now()}`,
      name,
      isActive: false,
    };

    const newTemplates = [...templates, template];
    setTemplates(newTemplates);
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(newTemplates));
  }, [activeGoals, templates]);

  // Load template as active goals
  const loadTemplate = useCallback((templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      const newGoals: WellnessGoals = {
        ...template,
        id: `goals_${Date.now()}`,
        isActive: true,
        createdAt: new Date(),
      };
      saveGoals(newGoals);
    }
  }, [templates, saveGoals]);

  // Delete template
  const deleteTemplate = useCallback((templateId: string) => {
    const newTemplates = templates.filter(t => t.id !== templateId);
    setTemplates(newTemplates);
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(newTemplates));
  }, [templates]);

  // Update specific goal value
  const updateGoal = useCallback(<K extends keyof WellnessGoals>(key: K, value: WellnessGoals[K]) => {
    if (!activeGoals) return;

    const updated = { ...activeGoals, [key]: value };
    saveGoals(updated);
  }, [activeGoals, saveGoals]);

  // Clear active goals
  const clearGoals = useCallback(() => {
    setActiveGoals(null);
    localStorage.removeItem(GOALS_STORAGE_KEY);
  }, []);

  return {
    activeGoals,
    templates,
    isLoading,
    createGoals,
    saveGoals,
    saveAsTemplate,
    loadTemplate,
    deleteTemplate,
    updateGoal,
    clearGoals,
    calculateProgress: calculateDailyProgress,
  };
}
