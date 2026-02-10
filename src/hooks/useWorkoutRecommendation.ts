import { useMemo } from 'react';
import { WorkoutTemplate, WorkoutSession, MuscleGroup, WorkoutRecommendation } from '../types';

interface MuscleRecoveryMap {
  [key: string]: number; // days since trained
}

// Calculate how many days ago a date was
const daysSince = (date: Date): number => {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};

// Check if a session was on a given date
const isOnDate = (session: WorkoutSession, date: Date): boolean => {
  const sessionDate = new Date(session.startTime);
  return (
    sessionDate.getFullYear() === date.getFullYear() &&
    sessionDate.getMonth() === date.getMonth() &&
    sessionDate.getDate() === date.getDate()
  );
};

// Calculate consecutive workout days
const calculateConsecutiveDays = (sessions: WorkoutSession[]): number => {
  if (sessions.length === 0) return 0;

  const sortedSessions = [...sessions].sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let consecutive = 0;
  let checkDate = new Date(today);

  // Check if worked out today
  const workedOutToday = sortedSessions.some(s => isOnDate(s, today));
  if (workedOutToday) {
    consecutive = 1;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Check previous days
  for (let i = 0; i < 14; i++) {
    const hadWorkout = sortedSessions.some(s => isOnDate(s, checkDate));
    if (hadWorkout) {
      consecutive++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return consecutive;
};

// Build a map of how many days since each muscle was trained
const buildMuscleRecoveryMap = (sessions: WorkoutSession[]): MuscleRecoveryMap => {
  const muscleMap: MuscleRecoveryMap = {};

  // Initialize all muscles as "fresh" (14+ days)
  const allMuscles: MuscleGroup[] = [
    'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
    'core', 'quads', 'hamstrings', 'glutes', 'calves', 'traps', 'lats'
  ];
  allMuscles.forEach(m => muscleMap[m] = 14);

  // Only look at last 14 days
  const recentSessions = sessions.filter(s => daysSince(new Date(s.startTime)) <= 14);

  // Find most recent training for each muscle
  recentSessions.forEach(session => {
    session.exercises.forEach(exercise => {
      if (exercise.exercise) {
        const muscles = [
          ...exercise.exercise.primaryMuscles,
          ...exercise.exercise.secondaryMuscles
        ];
        const daysAgo = daysSince(new Date(session.startTime));
        muscles.forEach(muscle => {
          if (muscleMap[muscle] === undefined || daysAgo < muscleMap[muscle]) {
            muscleMap[muscle] = daysAgo;
          }
        });
      }
    });
  });

  return muscleMap;
};

// Score a template based on muscle freshness
const scoreTemplate = (template: WorkoutTemplate, muscleMap: MuscleRecoveryMap): number => {
  let score = 0;

  template.targetMuscles.forEach(muscle => {
    const daysSince = muscleMap[muscle] || 14;

    if (daysSince >= 3) {
      // Fresh muscles: +3 points
      score += 3;
    } else if (daysSince >= 2) {
      // Recovering: +1 point
      score += 1;
    } else {
      // Fatigued (< 2 days): -2 points
      score -= 2;
    }
  });

  // Bonus for templates used less frequently
  if (template.timesCompleted < 3) {
    score += 1;
  }

  // Penalty for templates used very recently
  if (template.lastUsed) {
    const daysSinceUsed = daysSince(new Date(template.lastUsed));
    if (daysSinceUsed < 2) {
      score -= 3;
    } else if (daysSinceUsed < 4) {
      score -= 1;
    }
  } else {
    // Bonus for never-used templates
    score += 2;
  }

  return score;
};

// Generate reasoning text
const generateReasoning = (
  template: WorkoutTemplate,
  muscleMap: MuscleRecoveryMap,
  consecutiveDays: number
): string => {
  const freshMuscles = template.targetMuscles.filter(m => (muscleMap[m] || 14) >= 3);

  if (freshMuscles.length === template.targetMuscles.length) {
    const muscleNames = freshMuscles.slice(0, 2).map(m =>
      m.charAt(0).toUpperCase() + m.slice(1)
    );
    return `${muscleNames.join(' & ')} are fully recovered`;
  }

  if (freshMuscles.length > 0) {
    const muscleNames = freshMuscles.slice(0, 2).map(m =>
      m.charAt(0).toUpperCase() + m.slice(1)
    );
    return `${muscleNames.join(' & ')} are ready to train`;
  }

  if (!template.lastUsed) {
    return "Try this workout you haven't done yet";
  }

  const daysSinceUsed = daysSince(new Date(template.lastUsed));
  return `Last done ${daysSinceUsed} days ago`;
};

export function useWorkoutRecommendation(
  templates: WorkoutTemplate[],
  sessions: WorkoutSession[]
): WorkoutRecommendation {
  return useMemo(() => {
    // Calculate consecutive days
    const consecutiveDays = calculateConsecutiveDays(sessions);

    // Check if should suggest rest day (4+ consecutive days)
    if (consecutiveDays >= 4) {
      return {
        template: null,
        reasoning: `You've trained ${consecutiveDays} days in a row. Recovery is part of the process.`,
        isRestDay: true,
        alternatives: templates.slice(0, 3),
        consecutiveWorkoutDays: consecutiveDays,
      };
    }

    // If no templates, return empty recommendation
    if (templates.length === 0) {
      return {
        template: null,
        reasoning: 'Create a workout to get started',
        isRestDay: false,
        alternatives: [],
        consecutiveWorkoutDays: consecutiveDays,
      };
    }

    // Build muscle recovery map
    const muscleMap = buildMuscleRecoveryMap(sessions);

    // Score all templates
    const scoredTemplates = templates.map(template => ({
      template,
      score: scoreTemplate(template, muscleMap),
    }));

    // Sort by score (highest first)
    scoredTemplates.sort((a, b) => b.score - a.score);

    const bestTemplate = scoredTemplates[0].template;
    const alternatives = scoredTemplates.slice(1, 4).map(s => s.template);
    const reasoning = generateReasoning(bestTemplate, muscleMap, consecutiveDays);

    return {
      template: bestTemplate,
      reasoning,
      isRestDay: false,
      alternatives,
      consecutiveWorkoutDays: consecutiveDays,
    };
  }, [templates, sessions]);
}
