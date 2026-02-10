import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { WorkoutStats, VolumeChartData } from '../types';
import { getWeekNumber } from '../utils/calculations';

export function useStats() {
  const sessions = useLiveQuery(() => db.workoutSessions.toArray());
  const personalRecords = useLiveQuery(() => db.personalRecords.toArray());

  const stats = useMemo((): WorkoutStats | null => {
    if (!sessions) return null;

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const totalVolume = sessions.reduce((sum, s) => sum + (s.totalVolume || 0), 0);
    const totalSets = sessions.reduce((sum, s) => sum + (s.totalSets || 0), 0);
    const totalReps = sessions.reduce((sum, s) => {
      return sum + s.exercises.reduce((exSum, ex) => {
        return exSum + ex.sets.reduce((setSum, set) => setSum + (set.actualReps || 0), 0);
      }, 0);
    }, 0);

    const durations = sessions.filter(s => s.duration).map(s => s.duration!);
    const avgDuration = durations.length > 0
      ? durations.reduce((a, b) => a + b, 0) / durations.length
      : 0;

    const workoutsThisWeek = sessions.filter(s => new Date(s.startTime) >= weekAgo).length;
    const workoutsThisMonth = sessions.filter(s => new Date(s.startTime) >= monthAgo).length;

    // Calculate streak
    let currentStreak = 0;
    let longestStreak = 0;

    const sortedSessions = [...sessions].sort((a, b) =>
      new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get unique workout days
    const workoutDays = new Set<string>();
    sortedSessions.forEach(s => {
      const date = new Date(s.startTime);
      date.setHours(0, 0, 0, 0);
      workoutDays.add(date.toISOString());
    });

    // Check consecutive days from today backwards
    let checkDate = new Date(today);
    let streakCount = 0;

    // Allow for today not having a workout yet
    if (!workoutDays.has(checkDate.toISOString())) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (workoutDays.has(checkDate.toISOString())) {
      streakCount++;
      checkDate.setDate(checkDate.getDate() - 1);
    }
    currentStreak = streakCount;

    // Calculate longest streak
    const sortedDays = Array.from(workoutDays).sort();
    let tempStreak = 1;

    for (let i = 1; i < sortedDays.length; i++) {
      const prevDate = new Date(sortedDays[i - 1]);
      const currDate = new Date(sortedDays[i]);
      const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000));

      if (diffDays === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, currentStreak, 1);

    // Find favorite exercise (most performed)
    const exerciseCounts: Record<string, { name: string; count: number }> = {};
    sessions.forEach(s => {
      s.exercises.forEach(e => {
        if (!exerciseCounts[e.exerciseId]) {
          exerciseCounts[e.exerciseId] = { name: e.exercise?.name || e.exerciseId, count: 0 };
        }
        exerciseCounts[e.exerciseId].count++;
      });
    });

    const favoriteExercise = Object.values(exerciseCounts).sort((a, b) => b.count - a.count)[0]?.name;

    return {
      totalWorkouts: sessions.length,
      totalVolume,
      totalSets,
      totalReps,
      averageWorkoutDuration: Math.round(avgDuration),
      workoutsThisWeek,
      workoutsThisMonth,
      currentStreak,
      longestStreak,
      favoriteExercise,
    };
  }, [sessions]);

  const volumeByWeek = useMemo((): VolumeChartData[] => {
    if (!sessions || sessions.length === 0) return [];

    const weeklyData: Record<string, { volume: number; sets: number }> = {};

    sessions.forEach(session => {
      const date = new Date(session.startTime);
      const weekKey = `${date.getFullYear()}-W${getWeekNumber(date).toString().padStart(2, '0')}`;

      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = { volume: 0, sets: 0 };
      }
      weeklyData[weekKey].volume += session.totalVolume || 0;
      weeklyData[weekKey].sets += session.totalSets || 0;
    });

    // Calculate cumulative totals
    const sortedWeeks = Object.entries(weeklyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12);

    let cumulativeVolume = 0;
    // Calculate the starting cumulative from weeks before the slice
    const allWeeksSorted = Object.entries(weeklyData).sort(([a], [b]) => a.localeCompare(b));
    const sliceStartIndex = Math.max(0, allWeeksSorted.length - 12);
    for (let i = 0; i < sliceStartIndex; i++) {
      cumulativeVolume += allWeeksSorted[i][1].volume;
    }

    return sortedWeeks.map(([date, data]) => {
      cumulativeVolume += data.volume;
      return {
        date,
        volume: cumulativeVolume,
        sets: data.sets,
      };
    });
  }, [sessions]);

  const recentPRs = useMemo(() => {
    if (!personalRecords) return [];

    return [...personalRecords]
      .sort((a, b) => new Date(b.achievedAt).getTime() - new Date(a.achievedAt).getTime())
      .slice(0, 10);
  }, [personalRecords]);

  const muscleGroupVolume = useMemo(() => {
    if (!sessions) return {};

    const volumeByMuscle: Record<string, number> = {};

    sessions.forEach(session => {
      session.exercises.forEach(ex => {
        const exercise = ex.exercise;
        if (!exercise) return;

        const exerciseVolume = ex.sets.reduce((sum, set) => {
          if (!set.completed || set.isWarmup) return sum;
          return sum + (set.actualWeight || 0) * (set.actualReps || 0);
        }, 0);

        exercise.primaryMuscles.forEach(muscle => {
          volumeByMuscle[muscle] = (volumeByMuscle[muscle] || 0) + exerciseVolume;
        });
        exercise.secondaryMuscles.forEach(muscle => {
          volumeByMuscle[muscle] = (volumeByMuscle[muscle] || 0) + exerciseVolume * 0.5;
        });
      });
    });

    return volumeByMuscle;
  }, [sessions]);

  // Calculate muscle group volume filtered by time period
  const getMuscleGroupVolumeByPeriod = (period: '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL'): Record<string, number> => {
    if (!sessions) return {};

    const now = new Date();
    let cutoffDate: Date;

    switch (period) {
      case '1W':
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '1M':
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '3M':
        cutoffDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '6M':
        cutoffDate = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
        break;
      case '1Y':
        cutoffDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        cutoffDate = new Date(0);
    }

    const filteredSessions = sessions.filter(s => new Date(s.startTime) >= cutoffDate);
    const volumeByMuscle: Record<string, number> = {};

    filteredSessions.forEach(session => {
      session.exercises.forEach(ex => {
        const exercise = ex.exercise;
        if (!exercise) return;

        const exerciseVolume = ex.sets.reduce((sum, set) => {
          if (!set.completed || set.isWarmup) return sum;
          return sum + (set.actualWeight || 0) * (set.actualReps || 0);
        }, 0);

        exercise.primaryMuscles.forEach(muscle => {
          volumeByMuscle[muscle] = (volumeByMuscle[muscle] || 0) + exerciseVolume;
        });
        exercise.secondaryMuscles.forEach(muscle => {
          volumeByMuscle[muscle] = (volumeByMuscle[muscle] || 0) + exerciseVolume * 0.5;
        });
      });
    });

    return volumeByMuscle;
  };

  return {
    stats,
    volumeByWeek,
    recentPRs,
    muscleGroupVolume,
    getMuscleGroupVolumeByPeriod,
    loading: sessions === undefined || personalRecords === undefined,
  };
}

// Calculate birth date for 35 years old
const birthDateFor35 = new Date();
birthDateFor35.setFullYear(birthDateFor35.getFullYear() - 35);

const defaultSettings = {
  id: 'default',
  displayName: 'Your Name',
  username: 'username',
  profilePicture: undefined as string | undefined,
  birthDate: birthDateFor35 as Date | undefined,
  gender: 'male' as 'male' | 'female' | undefined,
  bodyweight: 94 as number | undefined,
  weightUnit: 'kg' as const,
  defaultRestSeconds: 90,
  enableRestTimer: true,
  enableVibration: true,
  enableSound: true,
  deloadFrequencyWeeks: 4,
  deloadPercentage: 40,
  showWarmupSets: true,
  autoProgressWeight: 2.5,
  theme: 'dark' as const,
};

export function useUserSettings() {
  const dbSettings = useLiveQuery(() => db.userSettings.get('default'));

  // Merge database settings with defaults to ensure all fields exist
  const settings = dbSettings ? { ...defaultSettings, ...dbSettings } : defaultSettings;

  const updateSettings = async (updates: Record<string, unknown>) => {
    const current = await db.userSettings.get('default');
    if (current) {
      await db.userSettings.put({ ...current, ...updates });
    } else {
      // Create settings if they don't exist
      await db.userSettings.put({ ...defaultSettings, ...updates });
    }
  };

  return {
    settings,
    updateSettings,
    loading: dbSettings === undefined,
  };
}
