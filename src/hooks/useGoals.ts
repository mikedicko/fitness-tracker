import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { ExerciseGoal } from '../types';

export function useGoals() {
  const goals = useLiveQuery(() => db.exerciseGoals.toArray());

  const activeGoals = useMemo(() => {
    if (!goals) return [];
    return goals.filter((g) => !g.achievedAt);
  }, [goals]);

  const achievedGoals = useMemo(() => {
    if (!goals) return [];
    return goals.filter((g) => g.achievedAt);
  }, [goals]);

  const getGoalForExercise = (exerciseId: string): ExerciseGoal | undefined => {
    if (!goals) return undefined;
    // Return the most recent active goal for this exercise
    return goals
      .filter((g) => g.exerciseId === exerciseId && !g.achievedAt)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  };

  const setGoal = async (
    goal: Omit<ExerciseGoal, 'id' | 'createdAt'>
  ): Promise<string> => {
    const newGoal: ExerciseGoal = {
      ...goal,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    await db.exerciseGoals.add(newGoal);
    return newGoal.id;
  };

  const updateGoal = async (
    id: string,
    updates: Partial<Omit<ExerciseGoal, 'id' | 'createdAt'>>
  ): Promise<void> => {
    await db.exerciseGoals.update(id, updates);
  };

  const deleteGoal = async (id: string): Promise<void> => {
    await db.exerciseGoals.delete(id);
  };

  const markGoalAchieved = async (id: string): Promise<void> => {
    await db.exerciseGoals.update(id, { achievedAt: new Date() });
  };

  const checkAndUpdateGoals = async (
    exerciseId: string,
    currentValue: number
  ): Promise<void> => {
    if (!goals) return;

    const activeGoalsForExercise = goals.filter(
      (g) => g.exerciseId === exerciseId && !g.achievedAt
    );

    for (const goal of activeGoalsForExercise) {
      if (currentValue >= goal.targetWeight) {
        await markGoalAchieved(goal.id);
      }
    }
  };

  return {
    goals: goals || [],
    activeGoals,
    achievedGoals,
    getGoalForExercise,
    setGoal,
    updateGoal,
    deleteGoal,
    markGoalAchieved,
    checkAndUpdateGoals,
    loading: goals === undefined,
  };
}
