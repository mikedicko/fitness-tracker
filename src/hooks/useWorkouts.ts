import { useState, useEffect, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, saveTemplate, deleteTemplate, saveSession, checkForPRs } from '../db/database';
import { WorkoutTemplate, WorkoutSession, WorkoutExercise, WorkoutSet, PersonalRecord } from '../types';
import { generateId, calculateWorkoutVolume, calculateTotalSets, cloneWorkoutExercise } from '../utils/calculations';

export function useWorkoutTemplates() {
  const templates = useLiveQuery(() => db.workoutTemplates.orderBy('updatedAt').reverse().toArray());

  const createTemplate = useCallback(async (template: Omit<WorkoutTemplate, 'id' | 'createdAt' | 'updatedAt' | 'timesCompleted'>) => {
    const newTemplate: WorkoutTemplate = {
      ...template,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      timesCompleted: 0,
    };
    await saveTemplate(newTemplate);
    return newTemplate;
  }, []);

  const updateTemplate = useCallback(async (template: WorkoutTemplate) => {
    const updated = { ...template, updatedAt: new Date() };
    await saveTemplate(updated);
    return updated;
  }, []);

  const duplicateTemplate = useCallback(async (template: WorkoutTemplate) => {
    const duplicate: WorkoutTemplate = {
      ...template,
      id: generateId(),
      name: `${template.name} (Copy)`,
      createdAt: new Date(),
      updatedAt: new Date(),
      timesCompleted: 0,
      lastUsed: undefined,
      exercises: template.exercises.map(cloneWorkoutExercise),
    };
    await saveTemplate(duplicate);
    return duplicate;
  }, []);

  const removeTemplate = useCallback(async (id: string) => {
    await deleteTemplate(id);
  }, []);

  return {
    templates: templates || [],
    loading: templates === undefined,
    createTemplate,
    updateTemplate,
    duplicateTemplate,
    removeTemplate,
  };
}

export function useWorkoutSessions() {
  const sessions = useLiveQuery(() => db.workoutSessions.orderBy('startTime').reverse().toArray());

  const getRecentSessions = useCallback((limit: number = 10) => {
    return (sessions || []).slice(0, limit);
  }, [sessions]);

  const getSessionsForExercise = useCallback((exerciseId: string) => {
    return (sessions || []).filter(s =>
      s.exercises.some(e => e.exerciseId === exerciseId)
    );
  }, [sessions]);

  return {
    sessions: sessions || [],
    loading: sessions === undefined,
    getRecentSessions,
    getSessionsForExercise,
  };
}

export function useActiveWorkout() {
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [newPRs, setNewPRs] = useState<PersonalRecord[]>([]);

  const startWorkout = useCallback((template?: WorkoutTemplate) => {
    const workout: WorkoutSession = {
      id: generateId(),
      templateId: template?.id,
      templateName: template?.name,
      name: template?.name || 'Quick Workout',
      exercises: template?.exercises.map(cloneWorkoutExercise) || [],
      startTime: new Date(),
      totalVolume: 0,
      totalSets: 0,
      isDeload: template?.isDeloadTemplate || false,
      personalRecords: [],
      createdAt: new Date(),
    };
    setActiveWorkout(workout);
    setCurrentExerciseIndex(0);
    setStartTime(new Date());
    setNewPRs([]);
    return workout;
  }, []);

  const addExercise = useCallback((exercise: WorkoutExercise) => {
    if (!activeWorkout) return;
    setActiveWorkout({
      ...activeWorkout,
      exercises: [...activeWorkout.exercises, { ...exercise, id: generateId() }],
    });
  }, [activeWorkout]);

  const removeExercise = useCallback((exerciseId: string) => {
    if (!activeWorkout) return;
    setActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.filter(e => e.id !== exerciseId),
    });
  }, [activeWorkout]);

  const reorderExercises = useCallback((fromIndex: number, toIndex: number) => {
    if (!activeWorkout) return;
    const newExercises = [...activeWorkout.exercises];
    const [removed] = newExercises.splice(fromIndex, 1);
    newExercises.splice(toIndex, 0, removed);
    // Update order numbers
    const updatedExercises = newExercises.map((ex, idx) => ({ ...ex, order: idx }));
    setActiveWorkout({
      ...activeWorkout,
      exercises: updatedExercises,
    });
  }, [activeWorkout]);

  const updateSet = useCallback((exerciseId: string, setId: string, updates: Partial<WorkoutSet>) => {
    if (!activeWorkout) return;
    setActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map(exercise => {
        if (exercise.id !== exerciseId) return exercise;
        return {
          ...exercise,
          sets: exercise.sets.map(set => {
            if (set.id !== setId) return set;
            return { ...set, ...updates };
          }),
        };
      }),
    });
  }, [activeWorkout]);

  const addSet = useCallback((exerciseId: string) => {
    if (!activeWorkout) return;
    setActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map(exercise => {
        if (exercise.id !== exerciseId) return exercise;
        const newSetNumber = exercise.sets.length + 1;
        const lastSet = exercise.sets[exercise.sets.length - 1];
        return {
          ...exercise,
          sets: [...exercise.sets, {
            id: generateId(),
            setNumber: newSetNumber,
            targetReps: lastSet?.targetReps,
            targetWeight: lastSet?.actualWeight || lastSet?.targetWeight,
            completed: false,
            isWarmup: false,
            isDropSet: false,
            isFailure: false,
          }],
        };
      }),
    });
  }, [activeWorkout]);

  const removeSet = useCallback((exerciseId: string, setId: string) => {
    if (!activeWorkout) return;
    setActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map(exercise => {
        if (exercise.id !== exerciseId) return exercise;
        return {
          ...exercise,
          sets: exercise.sets.filter(s => s.id !== setId),
        };
      }),
    });
  }, [activeWorkout]);

  const finishWorkout = useCallback(async (notes?: string, rating?: number) => {
    if (!activeWorkout || !startTime) return null;

    const endTime = new Date();
    const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

    const completedWorkout: WorkoutSession = {
      ...activeWorkout,
      endTime,
      duration,
      totalVolume: calculateWorkoutVolume(activeWorkout.exercises),
      totalSets: calculateTotalSets(activeWorkout.exercises),
      notes,
      rating,
    };

    // Check for PRs
    const prs = await checkForPRs(completedWorkout);
    completedWorkout.personalRecords = prs;
    setNewPRs(prs);

    // Save the session
    await saveSession(completedWorkout);

    // Update template stats if applicable
    if (completedWorkout.templateId) {
      const template = await db.workoutTemplates.get(completedWorkout.templateId);
      if (template) {
        await db.workoutTemplates.update(completedWorkout.templateId, {
          lastUsed: new Date(),
          timesCompleted: template.timesCompleted + 1,
        });
      }
    }

    setActiveWorkout(null);
    setCurrentExerciseIndex(0);
    setStartTime(null);

    return { workout: completedWorkout, prs };
  }, [activeWorkout, startTime]);

  const cancelWorkout = useCallback(() => {
    setActiveWorkout(null);
    setCurrentExerciseIndex(0);
    setStartTime(null);
    setNewPRs([]);
  }, []);

  const goToExercise = useCallback((index: number) => {
    if (!activeWorkout) return;
    if (index >= 0 && index < activeWorkout.exercises.length) {
      setCurrentExerciseIndex(index);
    }
  }, [activeWorkout]);

  return {
    activeWorkout,
    currentExerciseIndex,
    startTime,
    newPRs,
    startWorkout,
    addExercise,
    removeExercise,
    reorderExercises,
    updateSet,
    addSet,
    removeSet,
    finishWorkout,
    cancelWorkout,
    goToExercise,
    isActive: activeWorkout !== null,
  };
}
