import { useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { WorkoutProgram, ProgramWeek, ProgramDay } from '../types';

export function usePrograms() {
  const programs = useLiveQuery(() =>
    db.workoutPrograms.orderBy('updatedAt').reverse().toArray()
  );

  const createProgram = useCallback(async (program: Omit<WorkoutProgram, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
    const id = crypto.randomUUID();
    const now = new Date();
    await db.workoutPrograms.add({
      ...program,
      id,
      createdAt: now,
      updatedAt: now,
    });
    return id;
  }, []);

  const updateProgram = useCallback(async (id: string, updates: Partial<WorkoutProgram>): Promise<void> => {
    await db.workoutPrograms.update(id, {
      ...updates,
      updatedAt: new Date(),
    });
  }, []);

  const deleteProgram = useCallback(async (id: string): Promise<void> => {
    await db.workoutPrograms.delete(id);
  }, []);

  const duplicateProgram = useCallback(async (id: string): Promise<string> => {
    const program = await db.workoutPrograms.get(id);
    if (!program) throw new Error('Program not found');

    const newId = crypto.randomUUID();
    const now = new Date();
    await db.workoutPrograms.add({
      ...program,
      id: newId,
      name: `${program.name} (Copy)`,
      isActive: false,
      currentWeek: 1,
      currentDay: 1,
      startDate: undefined,
      createdAt: now,
      updatedAt: now,
    });
    return newId;
  }, []);

  return {
    programs: programs || [],
    loading: programs === undefined,
    createProgram,
    updateProgram,
    deleteProgram,
    duplicateProgram,
  };
}

export function useActiveProgram() {
  const activeProgram = useLiveQuery(() =>
    db.workoutPrograms.where('isActive').equals(1).first()
  );

  const startProgram = useCallback(async (programId: string): Promise<void> => {
    // Deactivate all other programs first
    const allPrograms = await db.workoutPrograms.toArray();
    for (const program of allPrograms) {
      if (program.isActive) {
        await db.workoutPrograms.update(program.id, { isActive: false });
      }
    }

    // Activate and reset the selected program
    await db.workoutPrograms.update(programId, {
      isActive: true,
      currentWeek: 1,
      currentDay: 1,
      startDate: new Date(),
      updatedAt: new Date(),
    });
  }, []);

  const pauseProgram = useCallback(async (): Promise<void> => {
    if (!activeProgram) return;
    await db.workoutPrograms.update(activeProgram.id, {
      isActive: false,
      updatedAt: new Date(),
    });
  }, [activeProgram]);

  const resumeProgram = useCallback(async (programId: string): Promise<void> => {
    // Deactivate all other programs first
    const allPrograms = await db.workoutPrograms.toArray();
    for (const program of allPrograms) {
      if (program.isActive && program.id !== programId) {
        await db.workoutPrograms.update(program.id, { isActive: false });
      }
    }

    // Resume the selected program
    await db.workoutPrograms.update(programId, {
      isActive: true,
      updatedAt: new Date(),
    });
  }, []);

  const advanceProgram = useCallback(async (): Promise<void> => {
    if (!activeProgram) return;

    let newWeek = activeProgram.currentWeek;
    let newDay = activeProgram.currentDay + 1;

    // If we've gone past day 7, move to next week
    if (newDay > 7) {
      newDay = 1;
      newWeek++;
    }

    // If we've completed all weeks, mark program as inactive
    if (newWeek > activeProgram.durationWeeks) {
      await db.workoutPrograms.update(activeProgram.id, {
        isActive: false,
        currentWeek: activeProgram.durationWeeks,
        currentDay: 7,
        updatedAt: new Date(),
      });
      return;
    }

    await db.workoutPrograms.update(activeProgram.id, {
      currentWeek: newWeek,
      currentDay: newDay,
      updatedAt: new Date(),
    });
  }, [activeProgram]);

  // Get today's scheduled workout from the active program
  const getTodaysWorkout = useCallback((): { templateId?: string; templateName?: string; isRestDay: boolean } | null => {
    if (!activeProgram) return null;

    const currentWeekData = activeProgram.weeks.find(w => w.weekNumber === activeProgram.currentWeek);
    if (!currentWeekData) return null;

    const todayDay = currentWeekData.days.find(d => d.dayNumber === activeProgram.currentDay);
    if (!todayDay) return null;

    return {
      templateId: todayDay.templateId,
      templateName: todayDay.templateName,
      isRestDay: todayDay.isRestDay,
    };
  }, [activeProgram]);

  // Calculate progress percentage
  const getProgressPercentage = useCallback((): number => {
    if (!activeProgram) return 0;

    const totalDays = activeProgram.durationWeeks * 7;
    const completedDays = (activeProgram.currentWeek - 1) * 7 + (activeProgram.currentDay - 1);
    return Math.round((completedDays / totalDays) * 100);
  }, [activeProgram]);

  return {
    activeProgram,
    loading: activeProgram === undefined,
    startProgram,
    pauseProgram,
    resumeProgram,
    advanceProgram,
    getTodaysWorkout,
    getProgressPercentage,
  };
}

// Helper to create a blank program structure
export function createBlankProgram(durationWeeks: number): Pick<WorkoutProgram, 'weeks' | 'durationWeeks' | 'currentWeek' | 'currentDay' | 'isActive'> {
  const weeks: ProgramWeek[] = [];

  for (let w = 1; w <= durationWeeks; w++) {
    const days: ProgramDay[] = [];
    for (let d = 1; d <= 7; d++) {
      days.push({
        dayNumber: d,
        isRestDay: true,
      });
    }
    weeks.push({
      weekNumber: w,
      days,
      isDeload: false,
    });
  }

  return {
    weeks,
    durationWeeks,
    currentWeek: 1,
    currentDay: 1,
    isActive: false,
  };
}
