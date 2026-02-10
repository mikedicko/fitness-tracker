import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Exercise, ExerciseWithStats, MuscleGroup, ExerciseCategory } from '../types';

export function useExercises() {
  const exercises = useLiveQuery(() => db.exercises.toArray());
  const sessions = useLiveQuery(() => db.workoutSessions.toArray());
  const personalRecords = useLiveQuery(() => db.personalRecords.toArray());

  const exercisesWithStats = useMemo((): ExerciseWithStats[] => {
    if (!exercises || !sessions || !personalRecords) return [];

    return exercises.map(exercise => {
      const exerciseSessions = sessions.filter(s =>
        s.exercises.some(e => e.exerciseId === exercise.id)
      );

      let lastWeight: number | undefined;
      let lastReps: number | undefined;
      let lastUsed: Date | undefined;

      if (exerciseSessions.length > 0) {
        const sortedSessions = [...exerciseSessions].sort(
          (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
        );
        const lastSession = sortedSessions[0];
        const lastExercise = lastSession.exercises.find(e => e.exerciseId === exercise.id);

        if (lastExercise) {
          const completedSets = lastExercise.sets.filter(s => s.completed && !s.isWarmup);
          if (completedSets.length > 0) {
            const lastSet = completedSets[completedSets.length - 1];
            lastWeight = lastSet.actualWeight;
            lastReps = lastSet.actualReps;
          }
          lastUsed = new Date(lastSession.startTime);
        }
      }

      const prs = personalRecords.filter(pr => pr.exerciseId === exercise.id);
      const weightPR = prs.find(pr => pr.type === 'weight');

      return {
        ...exercise,
        lastWeight,
        lastReps,
        lastUsed,
        pr: weightPR,
        timesPerformed: exerciseSessions.length,
      };
    });
  }, [exercises, sessions, personalRecords]);

  const getExercisesByMuscle = (muscle: MuscleGroup): ExerciseWithStats[] => {
    return exercisesWithStats.filter(e =>
      e.primaryMuscles.includes(muscle) || e.secondaryMuscles.includes(muscle)
    );
  };

  const getExercisesByCategory = (category: ExerciseCategory): ExerciseWithStats[] => {
    return exercisesWithStats.filter(e => e.category === category);
  };

  const searchExercises = (query: string): ExerciseWithStats[] => {
    const lowerQuery = query.toLowerCase();
    return exercisesWithStats.filter(e =>
      e.name.toLowerCase().includes(lowerQuery) ||
      e.primaryMuscles.some(m => m.toLowerCase().includes(lowerQuery)) ||
      e.category.toLowerCase().includes(lowerQuery)
    );
  };

  const getCompoundExercises = (): ExerciseWithStats[] => {
    return exercisesWithStats.filter(e => e.isCompound);
  };

  const getIsolationExercises = (): ExerciseWithStats[] => {
    return exercisesWithStats.filter(e => !e.isCompound);
  };

  return {
    exercises: exercisesWithStats,
    loading: exercises === undefined || sessions === undefined || personalRecords === undefined,
    getExercisesByMuscle,
    getExercisesByCategory,
    searchExercises,
    getCompoundExercises,
    getIsolationExercises,
  };
}

export function useExerciseProgress(exerciseId: string) {
  const progressEntries = useLiveQuery(
    () => db.progressEntries.where('exerciseId').equals(exerciseId).reverse().toArray(),
    [exerciseId]
  );

  const personalRecords = useLiveQuery(
    () => db.personalRecords.where('exerciseId').equals(exerciseId).toArray(),
    [exerciseId]
  );

  const chartData = useMemo(() => {
    if (!progressEntries) return [];

    return progressEntries.reverse().map(entry => ({
      date: new Date(entry.date).toLocaleDateString(),
      weight: entry.maxWeight,
      volume: entry.totalVolume,
      estimated1RM: entry.estimated1RM,
      reps: entry.maxReps,
    }));
  }, [progressEntries]);

  return {
    progressEntries: progressEntries || [],
    personalRecords: personalRecords || [],
    chartData,
    loading: progressEntries === undefined || personalRecords === undefined,
  };
}
