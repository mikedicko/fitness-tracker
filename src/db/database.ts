import Dexie, { Table } from 'dexie';
import {
  Exercise,
  WorkoutTemplate,
  WorkoutSession,
  PersonalRecord,
  ProgressEntry,
  UserSettings,
  BodyWeight,
  Friend,
  FeedItem,
  Challenge,
  SocialNotification,
  UserProfile,
  WorkoutProgram,
  Club,
  ExerciseGoal,
} from '../types';

export class FitnessDatabase extends Dexie {
  exercises!: Table<Exercise>;
  workoutTemplates!: Table<WorkoutTemplate>;
  workoutSessions!: Table<WorkoutSession>;
  personalRecords!: Table<PersonalRecord>;
  progressEntries!: Table<ProgressEntry>;
  userSettings!: Table<UserSettings>;
  bodyWeights!: Table<BodyWeight>;
  // Social tables
  friends!: Table<Friend>;
  feedItems!: Table<FeedItem>;
  challenges!: Table<Challenge>;
  socialNotifications!: Table<SocialNotification>;
  userProfile!: Table<UserProfile>;
  // Programs table
  workoutPrograms!: Table<WorkoutProgram>;
  // Clubs table
  clubs!: Table<Club>;
  // Exercise Goals table
  exerciseGoals!: Table<ExerciseGoal>;

  constructor() {
    super('FitnessTrackerDB');

    this.version(1).stores({
      exercises: 'id, name, category, *primaryMuscles',
      workoutTemplates: 'id, name, createdAt, updatedAt, lastUsed',
      workoutSessions: 'id, templateId, startTime, createdAt',
      personalRecords: 'id, exerciseId, type, achievedAt, workoutSessionId',
      progressEntries: 'id, exerciseId, date, workoutSessionId',
      userSettings: 'id',
      bodyWeights: 'id, date',
    });

    // Version 2: Add social features
    this.version(2).stores({
      exercises: 'id, name, category, *primaryMuscles',
      workoutTemplates: 'id, name, createdAt, updatedAt, lastUsed',
      workoutSessions: 'id, templateId, startTime, createdAt',
      personalRecords: 'id, exerciseId, type, achievedAt, workoutSessionId',
      progressEntries: 'id, exerciseId, date, workoutSessionId',
      userSettings: 'id',
      bodyWeights: 'id, date',
      friends: 'id, odiaId, username, status, friendsSince',
      feedItems: 'id, odiaId, type, timestamp',
      challenges: 'id, status, startDate, endDate, createdBy',
      socialNotifications: 'id, type, read, timestamp',
      userProfile: 'id',
    });

    // Version 3: Add workout programs
    this.version(3).stores({
      exercises: 'id, name, category, *primaryMuscles',
      workoutTemplates: 'id, name, createdAt, updatedAt, lastUsed',
      workoutSessions: 'id, templateId, startTime, createdAt',
      personalRecords: 'id, exerciseId, type, achievedAt, workoutSessionId',
      progressEntries: 'id, exerciseId, date, workoutSessionId',
      userSettings: 'id',
      bodyWeights: 'id, date',
      friends: 'id, odiaId, username, status, friendsSince',
      feedItems: 'id, odiaId, type, timestamp',
      challenges: 'id, status, startDate, endDate, createdBy',
      socialNotifications: 'id, type, read, timestamp',
      userProfile: 'id',
      workoutPrograms: 'id, name, isActive, createdAt, updatedAt',
    });

    // Version 4: Add clubs
    this.version(4).stores({
      exercises: 'id, name, category, *primaryMuscles',
      workoutTemplates: 'id, name, createdAt, updatedAt, lastUsed',
      workoutSessions: 'id, templateId, startTime, createdAt',
      personalRecords: 'id, exerciseId, type, achievedAt, workoutSessionId',
      progressEntries: 'id, exerciseId, date, workoutSessionId',
      userSettings: 'id',
      bodyWeights: 'id, date',
      friends: 'id, odiaId, username, status, friendsSince',
      feedItems: 'id, odiaId, type, timestamp',
      challenges: 'id, status, startDate, endDate, createdBy',
      socialNotifications: 'id, type, read, timestamp',
      userProfile: 'id',
      workoutPrograms: 'id, name, isActive, createdAt, updatedAt',
      clubs: 'id, name, privacy, createdBy, createdAt, *tags',
    });

    // Version 5: Add exercise goals
    this.version(5).stores({
      exercises: 'id, name, category, *primaryMuscles',
      workoutTemplates: 'id, name, createdAt, updatedAt, lastUsed',
      workoutSessions: 'id, templateId, startTime, createdAt',
      personalRecords: 'id, exerciseId, type, achievedAt, workoutSessionId',
      progressEntries: 'id, exerciseId, date, workoutSessionId',
      userSettings: 'id',
      bodyWeights: 'id, date',
      friends: 'id, odiaId, username, status, friendsSince',
      feedItems: 'id, odiaId, type, timestamp',
      challenges: 'id, status, startDate, endDate, createdBy',
      socialNotifications: 'id, type, read, timestamp',
      userProfile: 'id',
      workoutPrograms: 'id, name, isActive, createdAt, updatedAt',
      clubs: 'id, name, privacy, createdBy, createdAt, *tags',
      exerciseGoals: 'id, exerciseId, createdAt, achievedAt',
    });
  }
}

export const db = new FitnessDatabase();

// Helper functions for database operations

export async function getExerciseById(id: string): Promise<Exercise | undefined> {
  return db.exercises.get(id);
}

export async function getAllExercises(): Promise<Exercise[]> {
  return db.exercises.toArray();
}

export async function getExercisesByMuscle(muscle: string): Promise<Exercise[]> {
  return db.exercises.where('primaryMuscles').equals(muscle).toArray();
}

export async function getAllTemplates(): Promise<WorkoutTemplate[]> {
  return db.workoutTemplates.orderBy('updatedAt').reverse().toArray();
}

export async function getTemplateById(id: string): Promise<WorkoutTemplate | undefined> {
  return db.workoutTemplates.get(id);
}

export async function saveTemplate(template: WorkoutTemplate): Promise<string> {
  return db.workoutTemplates.put(template);
}

export async function deleteTemplate(id: string): Promise<void> {
  await db.workoutTemplates.delete(id);
}

export async function getAllSessions(): Promise<WorkoutSession[]> {
  return db.workoutSessions.orderBy('startTime').reverse().toArray();
}

export async function getSessionById(id: string): Promise<WorkoutSession | undefined> {
  return db.workoutSessions.get(id);
}

export async function saveSession(session: WorkoutSession): Promise<string> {
  return db.workoutSessions.put(session);
}

export async function getSessionsByDateRange(start: Date, end: Date): Promise<WorkoutSession[]> {
  return db.workoutSessions
    .where('startTime')
    .between(start, end)
    .toArray();
}

export async function getPersonalRecords(exerciseId?: string): Promise<PersonalRecord[]> {
  if (exerciseId) {
    return db.personalRecords.where('exerciseId').equals(exerciseId).toArray();
  }
  return db.personalRecords.toArray();
}

export async function getLatestPR(exerciseId: string, type: string): Promise<PersonalRecord | undefined> {
  return db.personalRecords
    .where('[exerciseId+type]')
    .equals([exerciseId, type])
    .last();
}

export async function savePersonalRecord(pr: PersonalRecord): Promise<string> {
  return db.personalRecords.put(pr);
}

export async function getProgressEntries(exerciseId: string, limit?: number): Promise<ProgressEntry[]> {
  let query = db.progressEntries
    .where('exerciseId')
    .equals(exerciseId)
    .reverse();

  if (limit) {
    return query.limit(limit).toArray();
  }
  return query.toArray();
}

export async function saveProgressEntry(entry: ProgressEntry): Promise<string> {
  return db.progressEntries.put(entry);
}

export async function getUserSettings(): Promise<UserSettings | undefined> {
  return db.userSettings.get('default');
}

export async function saveUserSettings(settings: UserSettings): Promise<string> {
  return db.userSettings.put({ ...settings, id: 'default' });
}

export async function getBodyWeights(limit?: number): Promise<BodyWeight[]> {
  let query = db.bodyWeights.orderBy('date').reverse();
  if (limit) {
    return query.limit(limit).toArray();
  }
  return query.toArray();
}

export async function saveBodyWeight(entry: BodyWeight): Promise<string> {
  return db.bodyWeights.put(entry);
}

// Stats calculations
export async function getWorkoutStats() {
  const sessions = await getAllSessions();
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
  let tempStreak = 0;
  const sortedSessions = [...sessions].sort((a, b) =>
    new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < sortedSessions.length; i++) {
    const sessionDate = new Date(sortedSessions[i].startTime);
    sessionDate.setHours(0, 0, 0, 0);

    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);
    expectedDate.setHours(0, 0, 0, 0);

    if (sessionDate.getTime() === expectedDate.getTime()) {
      tempStreak++;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    } else {
      if (i === 0) {
        // Allow for today not having a workout yet
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        if (sessionDate.getTime() === yesterday.getTime()) {
          tempStreak = 1;
          continue;
        }
      }
      break;
    }
  }
  currentStreak = tempStreak;

  return {
    totalWorkouts: sessions.length,
    totalVolume,
    totalSets,
    totalReps,
    averageWorkoutDuration: avgDuration,
    workoutsThisWeek,
    workoutsThisMonth,
    currentStreak,
    longestStreak,
  };
}

// Check and create PRs
export async function checkForPRs(
  session: WorkoutSession
): Promise<PersonalRecord[]> {
  const prs: PersonalRecord[] = [];

  for (const exercise of session.exercises) {
    const completedSets = exercise.sets.filter(s => s.completed && !s.isWarmup);
    if (completedSets.length === 0) continue;

    // Find max weight and max reps
    let maxWeight = 0;
    let maxWeightReps = 0;
    let maxReps = 0;
    let maxRepsWeight = 0;
    let totalVolume = 0;

    for (const set of completedSets) {
      const weight = set.actualWeight || 0;
      const reps = set.actualReps || 0;
      totalVolume += weight * reps;

      if (weight > maxWeight) {
        maxWeight = weight;
        maxWeightReps = reps;
      }
      if (reps > maxReps) {
        maxReps = reps;
        maxRepsWeight = weight;
      }
    }

    // Calculate estimated 1RM (Epley formula)
    const estimated1RM = maxWeight * (1 + maxWeightReps / 30);

    // Get previous records
    const existingPRs = await db.personalRecords
      .where('exerciseId')
      .equals(exercise.exerciseId)
      .toArray();

    const weightPR = existingPRs.find(p => p.type === 'weight');
    const repsPR = existingPRs.find(p => p.type === 'reps');
    const volumePR = existingPRs.find(p => p.type === 'volume');
    const e1rmPR = existingPRs.find(p => p.type === 'estimated1rm');

    const exerciseData = await getExerciseById(exercise.exerciseId);
    const exerciseName = exerciseData?.name || 'Unknown';

    // Check for new weight PR
    if (!weightPR || maxWeight > weightPR.value) {
      const newPR: PersonalRecord = {
        id: crypto.randomUUID(),
        exerciseId: exercise.exerciseId,
        exerciseName,
        type: 'weight',
        value: maxWeight,
        previousValue: weightPR?.value,
        reps: maxWeightReps,
        achievedAt: new Date(),
        workoutSessionId: session.id,
      };
      prs.push(newPR);
      await savePersonalRecord(newPR);
    }

    // Check for new reps PR (at same or higher weight)
    if (!repsPR || (maxReps > repsPR.value && maxRepsWeight >= (repsPR.weight || 0))) {
      const newPR: PersonalRecord = {
        id: crypto.randomUUID(),
        exerciseId: exercise.exerciseId,
        exerciseName,
        type: 'reps',
        value: maxReps,
        previousValue: repsPR?.value,
        weight: maxRepsWeight,
        achievedAt: new Date(),
        workoutSessionId: session.id,
      };
      prs.push(newPR);
      await savePersonalRecord(newPR);
    }

    // Check for estimated 1RM PR
    if (!e1rmPR || estimated1RM > e1rmPR.value) {
      const newPR: PersonalRecord = {
        id: crypto.randomUUID(),
        exerciseId: exercise.exerciseId,
        exerciseName,
        type: 'estimated1rm',
        value: Math.round(estimated1RM),
        previousValue: e1rmPR?.value,
        achievedAt: new Date(),
        workoutSessionId: session.id,
      };
      prs.push(newPR);
      await savePersonalRecord(newPR);
    }

    // Save progress entry
    const progressEntry: ProgressEntry = {
      id: crypto.randomUUID(),
      exerciseId: exercise.exerciseId,
      date: new Date(),
      maxWeight,
      maxReps,
      totalVolume,
      totalSets: completedSets.length,
      estimated1RM: Math.round(estimated1RM),
      workoutSessionId: session.id,
    };
    await saveProgressEntry(progressEntry);
  }

  return prs;
}
