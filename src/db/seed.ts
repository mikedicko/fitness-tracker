import { db } from './database';
import { defaultExercises } from '../data/exercises';
import {
  UserSettings,
  WorkoutTemplate,
  WorkoutSession,
  WorkoutExercise,
  WorkoutSet,
  PersonalRecord,
  ProgressEntry,
  MuscleGroup,
  Friend,
  FeedItem,
  Challenge,
  SocialNotification,
  UserProfile,
  Club,
  ClubMember,
} from '../types';

// Helper to generate UUIDs
const uuid = () => crypto.randomUUID();

// Helper to create a date X days ago
const daysAgo = (days: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

// Helper to create workout sets
const createSets = (
  count: number,
  targetWeight: number,
  targetReps: number,
  completed: boolean = true,
  variance: number = 0
): WorkoutSet[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: uuid(),
    setNumber: i + 1,
    targetWeight,
    targetReps,
    actualWeight: completed ? targetWeight + Math.floor(Math.random() * variance * 2 - variance) : undefined,
    actualReps: completed ? targetReps + Math.floor(Math.random() * 3 - 1) : undefined,
    rpe: completed ? 7 + Math.floor(Math.random() * 3) : undefined,
    isWarmup: false,
    isDropSet: false,
    isFailure: i === count - 1 && Math.random() > 0.7,
    completed,
  }));
};

// Create workout exercise
const createExercise = (
  exerciseId: string,
  order: number,
  sets: WorkoutSet[],
  restSeconds: number = 90
): WorkoutExercise => ({
  id: uuid(),
  exerciseId,
  sets,
  restSeconds,
  order,
});

// Workout Templates (weights in kg for a 94kg intermediate male lifter)
const workoutTemplates: WorkoutTemplate[] = [
  {
    id: 'template-push',
    name: 'Push Day',
    description: 'Chest, shoulders, and triceps',
    exercises: [
      createExercise('bench-press', 0, createSets(4, 80, 8, false)),      // Start at 80kg, will progress
      createExercise('incline-dumbbell-press', 1, createSets(3, 28, 10, false)),
      createExercise('overhead-press', 2, createSets(4, 50, 8, false)),
      createExercise('lateral-raise', 3, createSets(3, 10, 15, false)),
      createExercise('tricep-pushdown', 4, createSets(3, 25, 12, false)),
      createExercise('cable-fly', 5, createSets(3, 15, 12, false)),
    ],
    estimatedDuration: 60,
    targetMuscles: ['chest', 'shoulders', 'triceps'] as MuscleGroup[],
    createdAt: daysAgo(90),
    updatedAt: daysAgo(5),
    lastUsed: daysAgo(3),
    timesCompleted: 12,
    isDeloadTemplate: false,
  },
  {
    id: 'template-pull',
    name: 'Pull Day',
    description: 'Back and biceps',
    exercises: [
      createExercise('deadlift', 0, createSets(4, 120, 5, false)),        // Start at 120kg
      createExercise('barbell-row', 1, createSets(4, 70, 8, false)),
      createExercise('lat-pulldown', 2, createSets(3, 60, 10, false)),
      createExercise('cable-row', 3, createSets(3, 55, 10, false)),
      createExercise('face-pull', 4, createSets(3, 20, 15, false)),
      createExercise('barbell-curl', 5, createSets(3, 30, 10, false)),
      createExercise('hammer-curl', 6, createSets(3, 14, 12, false)),
    ],
    estimatedDuration: 65,
    targetMuscles: ['back', 'lats', 'biceps', 'traps'] as MuscleGroup[],
    createdAt: daysAgo(90),
    updatedAt: daysAgo(7),
    lastUsed: daysAgo(5),
    timesCompleted: 11,
    isDeloadTemplate: false,
  },
  {
    id: 'template-legs',
    name: 'Leg Day',
    description: 'Quads, hamstrings, glutes, calves',
    exercises: [
      createExercise('squat', 0, createSets(4, 100, 6, false)),           // Start at 100kg
      createExercise('romanian-deadlift', 1, createSets(3, 80, 10, false)),
      createExercise('leg-press', 2, createSets(4, 160, 12, false)),
      createExercise('leg-curl', 3, createSets(3, 40, 12, false)),
      createExercise('leg-extension', 4, createSets(3, 45, 12, false)),
      createExercise('standing-calf-raise', 5, createSets(4, 70, 15, false)),
    ],
    estimatedDuration: 70,
    targetMuscles: ['quads', 'hamstrings', 'glutes', 'calves'] as MuscleGroup[],
    createdAt: daysAgo(85),
    updatedAt: daysAgo(10),
    lastUsed: daysAgo(7),
    timesCompleted: 10,
    isDeloadTemplate: false,
  },
  {
    id: 'template-upper',
    name: 'Upper Body',
    description: 'Full upper body workout',
    exercises: [
      createExercise('bench-press', 0, createSets(4, 80, 8, false)),
      createExercise('barbell-row', 1, createSets(4, 70, 8, false)),
      createExercise('dumbbell-shoulder-press', 2, createSets(3, 24, 10, false)),
      createExercise('lat-pulldown', 3, createSets(3, 60, 10, false)),
      createExercise('dumbbell-curl', 4, createSets(3, 14, 12, false)),
      createExercise('rope-pushdown', 5, createSets(3, 22, 12, false)),
    ],
    estimatedDuration: 55,
    targetMuscles: ['chest', 'back', 'shoulders', 'biceps', 'triceps'] as MuscleGroup[],
    createdAt: daysAgo(60),
    updatedAt: daysAgo(14),
    lastUsed: daysAgo(14),
    timesCompleted: 6,
    isDeloadTemplate: false,
  },
  {
    id: 'template-chest',
    name: 'Chest Focus',
    description: 'Chest-focused workout with triceps',
    exercises: [
      createExercise('bench-press', 0, createSets(5, 80, 6, false)),
      createExercise('incline-bench-press', 1, createSets(4, 65, 8, false)),
      createExercise('dumbbell-fly', 2, createSets(3, 16, 12, false)),
      createExercise('cable-crossover', 3, createSets(3, 12, 15, false)),
      createExercise('dip-chest', 4, createSets(3, 0, 12, false)),
      createExercise('skull-crusher', 5, createSets(3, 28, 10, false)),
    ],
    estimatedDuration: 50,
    targetMuscles: ['chest', 'triceps'] as MuscleGroup[],
    createdAt: daysAgo(45),
    updatedAt: daysAgo(20),
    lastUsed: daysAgo(21),
    timesCompleted: 4,
    isDeloadTemplate: false,
  },
];

// Generate workout history for past 3 months
function generateWorkoutHistory(): {
  sessions: WorkoutSession[];
  progressEntries: ProgressEntry[];
  personalRecords: PersonalRecord[];
} {
  const sessions: WorkoutSession[] = [];
  const progressEntries: ProgressEntry[] = [];
  const personalRecords: PersonalRecord[] = [];

  // Track PRs for each exercise
  const exercisePRs: Record<string, { weight: number; reps: number; volume: number; e1rm: number }> = {};

  // Schedule: 4-5 workouts per week for 12 weeks
  // Typical PPL split with occasional rest days
  const schedule = [
    { day: 0, template: workoutTemplates[0] }, // Push
    { day: 1, template: workoutTemplates[1] }, // Pull
    { day: 2, template: workoutTemplates[2] }, // Legs
    { day: 4, template: workoutTemplates[0] }, // Push
    { day: 5, template: workoutTemplates[1] }, // Pull
    { day: 6, template: workoutTemplates[2] }, // Legs
  ];

  // Generate 8 weeks of workouts with clear progression
  for (let week = 7; week >= 0; week--) {
    const weekStartDays = week * 7;

    // Vary workouts per week (4-6)
    const workoutsThisWeek = schedule.slice(0, 4 + Math.floor(Math.random() * 3));

    for (const { day, template } of workoutsThisWeek) {
      const workoutDate = daysAgo(weekStartDays + (6 - day));
      const sessionId = uuid();

      // Progressive overload: increase weights over time
      // 2.5kg increase every 2 weeks for main lifts (about 3-4% per 2 weeks)
      // This creates visible progression: Week 1: 80kg -> Week 8: 90kg bench
      const weeksPassed = 7 - week;
      const progressMultiplier = 1 + weeksPassed * 0.025; // ~2.5% per week = 20% over 8 weeks

      // Generate exercises with actual completed data
      const exercises: WorkoutExercise[] = template.exercises.map((templateEx, index) => {
        const baseWeight = templateEx.sets[0]?.targetWeight || 100;
        const baseReps = templateEx.sets[0]?.targetReps || 8;
        // Round to nearest 2.5kg (standard metric plate increment)
        const adjustedWeight = Math.round(baseWeight * progressMultiplier / 2.5) * 2.5;

        // Small random variance (occasionally hit a 2.5kg higher weight)
        const variance = Math.random() > 0.8 ? 2.5 : 0;

        const sets = createSets(
          templateEx.sets.length,
          adjustedWeight + variance,
          baseReps,
          true,
          2.5  // variance in kg
        );

        // Calculate max values for this exercise
        let maxWeight = 0;
        let maxReps = 0;
        let totalVolume = 0;

        for (const set of sets) {
          const w = set.actualWeight || 0;
          const r = set.actualReps || 0;
          totalVolume += w * r;
          if (w > maxWeight) {
            maxWeight = w;
            maxReps = r;
          }
          if (r > maxReps && w >= maxWeight * 0.9) {
            maxReps = r;
          }
        }

        const estimated1RM = Math.round(maxWeight * (1 + maxReps / 30));

        // Create progress entry
        progressEntries.push({
          id: uuid(),
          exerciseId: templateEx.exerciseId,
          date: workoutDate,
          maxWeight,
          maxReps,
          totalVolume,
          totalSets: sets.filter(s => s.completed).length,
          estimated1RM,
          workoutSessionId: sessionId,
        });

        // Check for PRs
        const currentPR = exercisePRs[templateEx.exerciseId];
        const exerciseData = defaultExercises.find(e => e.id === templateEx.exerciseId);
        const exerciseName = exerciseData?.name || 'Unknown';

        if (!currentPR) {
          // First time doing this exercise - all values are PRs
          exercisePRs[templateEx.exerciseId] = { weight: maxWeight, reps: maxReps, volume: totalVolume, e1rm: estimated1RM };

          personalRecords.push({
            id: uuid(),
            exerciseId: templateEx.exerciseId,
            exerciseName,
            type: 'weight',
            value: maxWeight,
            reps: maxReps,
            achievedAt: workoutDate,
            workoutSessionId: sessionId,
          });
        } else {
          // Check for new PRs
          if (maxWeight > currentPR.weight) {
            personalRecords.push({
              id: uuid(),
              exerciseId: templateEx.exerciseId,
              exerciseName,
              type: 'weight',
              value: maxWeight,
              previousValue: currentPR.weight,
              reps: maxReps,
              achievedAt: workoutDate,
              workoutSessionId: sessionId,
            });
            currentPR.weight = maxWeight;
          }
          if (estimated1RM > currentPR.e1rm) {
            personalRecords.push({
              id: uuid(),
              exerciseId: templateEx.exerciseId,
              exerciseName,
              type: 'estimated1rm',
              value: estimated1RM,
              previousValue: currentPR.e1rm,
              achievedAt: workoutDate,
              workoutSessionId: sessionId,
            });
            currentPR.e1rm = estimated1RM;
          }
        }

        return {
          id: uuid(),
          exerciseId: templateEx.exerciseId,
          exercise: exerciseData, // Include exercise data for muscle group calculations
          sets,
          restSeconds: templateEx.restSeconds,
          order: index,
        };
      });

      // Calculate session totals
      let totalVolume = 0;
      let totalSets = 0;
      const sessionPRs: PersonalRecord[] = [];

      for (const ex of exercises) {
        for (const set of ex.sets) {
          if (set.completed) {
            totalSets++;
            totalVolume += (set.actualWeight || 0) * (set.actualReps || 0);
          }
        }
      }

      // Find PRs achieved in this session
      for (const pr of personalRecords) {
        if (pr.workoutSessionId === sessionId) {
          sessionPRs.push(pr);
        }
      }

      // Duration varies 45-80 min
      const duration = 2700 + Math.floor(Math.random() * 2100);

      const session: WorkoutSession = {
        id: sessionId,
        templateId: template.id,
        templateName: template.name,
        name: template.name,
        exercises,
        startTime: workoutDate,
        endTime: new Date(workoutDate.getTime() + duration * 1000),
        duration,
        totalVolume,
        totalSets,
        rating: 3 + Math.floor(Math.random() * 3),
        isDeload: week === 3, // Week 4 (index 3) is a deload week
        personalRecords: sessionPRs,
        createdAt: workoutDate,
      };

      sessions.push(session);
    }
  }

  // Sort sessions by date (newest first)
  sessions.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

  // Add explicit arm and core PRs to ensure these categories show (weights in kg)
  const armAndCorePRs: PersonalRecord[] = [
    // Arms - Biceps
    {
      id: uuid(),
      exerciseId: 'barbell-curl',
      exerciseName: 'Barbell Curl',
      type: 'weight',
      value: 40,  // 40kg barbell curl
      reps: 10,
      achievedAt: daysAgo(5),
      workoutSessionId: sessions[0]?.id || uuid(),
    },
    {
      id: uuid(),
      exerciseId: 'hammer-curl',
      exerciseName: 'Hammer Curl',
      type: 'weight',
      value: 18,  // 18kg dumbbells
      reps: 12,
      achievedAt: daysAgo(8),
      workoutSessionId: sessions[1]?.id || uuid(),
    },
    // Arms - Triceps
    {
      id: uuid(),
      exerciseId: 'tricep-pushdown',
      exerciseName: 'Tricep Pushdown',
      type: 'weight',
      value: 32,  // 32kg on cable
      reps: 12,
      achievedAt: daysAgo(3),
      workoutSessionId: sessions[0]?.id || uuid(),
    },
    {
      id: uuid(),
      exerciseId: 'skull-crusher',
      exerciseName: 'Skull Crusher',
      type: 'estimated1rm',
      value: 42,  // 42kg e1rm
      achievedAt: daysAgo(10),
      workoutSessionId: sessions[2]?.id || uuid(),
    },
    // Core
    {
      id: uuid(),
      exerciseId: 'cable-crunch',
      exerciseName: 'Cable Crunch',
      type: 'weight',
      value: 55,  // 55kg on cable
      reps: 15,
      achievedAt: daysAgo(4),
      workoutSessionId: sessions[0]?.id || uuid(),
    },
    {
      id: uuid(),
      exerciseId: 'hanging-leg-raise',
      exerciseName: 'Hanging Leg Raise',
      type: 'reps',
      value: 15,
      achievedAt: daysAgo(7),
      workoutSessionId: sessions[1]?.id || uuid(),
    },
  ];

  personalRecords.push(...armAndCorePRs);

  return { sessions, progressEntries, personalRecords };
}

// ========== MOCK SOCIAL DATA ==========

// Mock Friends (8 friends with varied stats)
const mockFriends: Friend[] = [
  {
    id: uuid(),
    odiaId: 'friend-marcus',
    username: 'marcus_lifts',
    displayName: 'Marcus Johnson',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus',
    bio: 'Powerlifting enthusiast. Chasing that 500lb deadlift.',
    status: 'accepted',
    friendsSince: daysAgo(180),
    isOnline: true,
    lastWorkout: daysAgo(0),
    stats: {
      totalWorkouts: 234,
      currentStreak: 12,
      longestStreak: 45,
      totalPRs: 67,
    },
    topLifts: {
      bench: { weight: 130, unit: 'kg', date: daysAgo(14) },
      squat: { weight: 166, unit: 'kg', date: daysAgo(7) },
      deadlift: { weight: 207, unit: 'kg', date: daysAgo(3) },
    },
  },
  {
    id: uuid(),
    odiaId: 'friend-sarah',
    username: 'sarah_strong',
    displayName: 'Sarah Chen',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    bio: 'Olympic weightlifting & CrossFit. Coach at Iron Box Gym.',
    status: 'accepted',
    friendsSince: daysAgo(120),
    isOnline: false,
    lastWorkout: daysAgo(1),
    stats: {
      totalWorkouts: 312,
      currentStreak: 8,
      longestStreak: 60,
      totalPRs: 89,
    },
    topLifts: {
      bench: { weight: 66, unit: 'kg', date: daysAgo(21) },
      squat: { weight: 102, unit: 'kg', date: daysAgo(10) },
      deadlift: { weight: 125, unit: 'kg', date: daysAgo(5) },
    },
  },
  {
    id: uuid(),
    odiaId: 'friend-jake',
    username: 'jake_gains',
    displayName: 'Jake Martinez',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake',
    bio: 'Bodybuilding prep. Natural athlete. WNBF competitor.',
    status: 'accepted',
    friendsSince: daysAgo(90),
    isOnline: true,
    lastWorkout: daysAgo(0),
    stats: {
      totalWorkouts: 456,
      currentStreak: 21,
      longestStreak: 90,
      totalPRs: 112,
    },
    topLifts: {
      bench: { weight: 143, unit: 'kg', date: daysAgo(2) },
      squat: { weight: 175, unit: 'kg', date: daysAgo(5) },
      deadlift: { weight: 225, unit: 'kg', date: daysAgo(8) },
    },
  },
  {
    id: uuid(),
    odiaId: 'friend-emma',
    username: 'emma_fitness',
    displayName: 'Emma Williams',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emma',
    bio: 'Strength training beginner. Learning to love the gym!',
    status: 'accepted',
    friendsSince: daysAgo(30),
    isOnline: false,
    lastWorkout: daysAgo(2),
    stats: {
      totalWorkouts: 45,
      currentStreak: 3,
      longestStreak: 14,
      totalPRs: 28,
    },
    topLifts: {
      bench: { weight: 39, unit: 'kg', date: daysAgo(7) },
      squat: { weight: 61, unit: 'kg', date: daysAgo(4) },
      deadlift: { weight: 70, unit: 'kg', date: daysAgo(2) },
    },
  },
  {
    id: uuid(),
    odiaId: 'friend-alex',
    username: 'alex_power',
    displayName: 'Alex Thompson',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
    bio: 'Competitive powerlifter. 83kg class. IPF raw.',
    status: 'accepted',
    friendsSince: daysAgo(200),
    isOnline: true,
    lastWorkout: daysAgo(1),
    stats: {
      totalWorkouts: 523,
      currentStreak: 5,
      longestStreak: 120,
      totalPRs: 156,
    },
    topLifts: {
      bench: { weight: 150, unit: 'kg', date: daysAgo(30) },
      squat: { weight: 204, unit: 'kg', date: daysAgo(14) },
      deadlift: { weight: 247, unit: 'kg', date: daysAgo(7) },
    },
  },
  {
    id: uuid(),
    odiaId: 'friend-mia',
    username: 'mia_lifts',
    displayName: 'Mia Rodriguez',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia',
    bio: 'Hybrid athlete. Running + lifting. Marathon PR: 3:42',
    status: 'accepted',
    friendsSince: daysAgo(60),
    isOnline: false,
    lastWorkout: daysAgo(0),
    stats: {
      totalWorkouts: 189,
      currentStreak: 15,
      longestStreak: 35,
      totalPRs: 52,
    },
    topLifts: {
      bench: { weight: 52, unit: 'kg', date: daysAgo(12) },
      squat: { weight: 84, unit: 'kg', date: daysAgo(6) },
      deadlift: { weight: 102, unit: 'kg', date: daysAgo(3) },
    },
  },
  // Pending friend requests
  {
    id: uuid(),
    odiaId: 'friend-tyler',
    username: 'tyler_iron',
    displayName: 'Tyler Brooks',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tyler',
    bio: 'Strongman competitor. Log press is life.',
    status: 'pending_received',
    requestedAt: daysAgo(2),
    stats: {
      totalWorkouts: 678,
      currentStreak: 30,
      longestStreak: 150,
      totalPRs: 201,
    },
    topLifts: {
      bench: { weight: 166, unit: 'kg', date: daysAgo(5) },
      squat: { weight: 227, unit: 'kg', date: daysAgo(10) },
      deadlift: { weight: 272, unit: 'kg', date: daysAgo(3) },
    },
  },
  {
    id: uuid(),
    odiaId: 'friend-nina',
    username: 'nina_strength',
    displayName: 'Nina Patel',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nina',
    bio: 'Personal trainer & nutrition coach',
    status: 'pending_sent',
    requestedAt: daysAgo(5),
    stats: {
      totalWorkouts: 412,
      currentStreak: 7,
      longestStreak: 80,
      totalPRs: 134,
    },
    topLifts: {
      bench: { weight: 61, unit: 'kg', date: daysAgo(8) },
      squat: { weight: 93, unit: 'kg', date: daysAgo(4) },
      deadlift: { weight: 120, unit: 'kg', date: daysAgo(1) },
    },
  },
];

// Friend data for generating feed items
const feedUsers = [
  { odiaId: 'friend-marcus', username: 'marcus_lifts', displayName: 'Marcus Johnson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus' },
  { odiaId: 'friend-sarah', username: 'sarah_strong', displayName: 'Sarah Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah' },
  { odiaId: 'friend-jake', username: 'jake_gains', displayName: 'Jake Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake' },
  { odiaId: 'friend-emma', username: 'emma_fitness', displayName: 'Emma Williams', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emma' },
  { odiaId: 'friend-alex', username: 'alex_power', displayName: 'Alex Thompson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex' },
  { odiaId: 'friend-mia', username: 'mia_lifts', displayName: 'Mia Rodriguez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia' },
];

const workoutNames = ['Push Day', 'Pull Day', 'Leg Day', 'Upper Body', 'Back & Biceps', 'Chest & Triceps', 'Full Body', 'Olympic Lifting', 'Morning Lift', 'Evening Session', 'Strength Training', 'Hypertrophy'];
const exercises = [
  { name: 'Bench Press', weight: [185, 205, 225, 245, 275, 315] },
  { name: 'Squat', weight: [225, 275, 315, 365, 405, 455] },
  { name: 'Deadlift', weight: [275, 315, 365, 405, 455, 495] },
  { name: 'Overhead Press', weight: [95, 115, 135, 155, 175] },
  { name: 'Barbell Row', weight: [135, 155, 185, 205, 225] },
  { name: 'Romanian Deadlift', weight: [135, 185, 205, 225, 275] },
  { name: 'Incline Bench', weight: [135, 155, 185, 205, 225] },
  { name: 'Clean & Jerk', weight: [135, 155, 175, 185, 205] },
  { name: 'Snatch', weight: [95, 115, 135, 155, 175] },
  { name: 'Lat Pulldown', weight: [120, 140, 160, 180, 200] },
];
const streakMessages = ['Consistency is key!', 'On fire!', 'Unstoppable!', 'Keep pushing!', 'Building habits!', 'Dedicated!'];
const commentTexts = [
  'Beast mode! 💪', 'Incredible work!', 'So strong!', 'Goals!', 'Crushing it!',
  'Nice lift!', 'Keep it up!', 'Absolute unit!', 'Inspired!', 'Let\'s go!',
  'Amazing progress!', 'You\'re killing it!', 'Monster!', 'Strong work!', 'Respect! 🔥'
];

// Generate 50 mock feed items
function generateMockFeedItems(): FeedItem[] {
  const items: FeedItem[] = [];
  let hoursAgo = 0;

  for (let i = 0; i < 50; i++) {
    const user = feedUsers[i % feedUsers.length];
    const otherUsers = feedUsers.filter(u => u.odiaId !== user.odiaId);

    // Determine type: 60% workouts, 25% PRs, 15% streaks
    const rand = Math.random();
    let type: 'workout' | 'pr' | 'streak';
    if (rand < 0.60) type = 'workout';
    else if (rand < 0.85) type = 'pr';
    else type = 'streak';

    // Calculate timestamp (spread items over ~14 days)
    hoursAgo += 2 + Math.floor(Math.random() * 6); // 2-8 hours between posts
    const timestamp = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);

    // Random high fives and reactions
    const numHighFives = Math.floor(Math.random() * 5);
    const highFives = otherUsers.slice(0, numHighFives).map(u => u.odiaId);
    const numReactions = Math.floor(Math.random() * 3);
    const reactions = otherUsers.slice(0, numReactions).map(u => ({ odiaId: u.odiaId, type: 'fire' as const }));

    // Random comments (30% chance)
    const comments = Math.random() > 0.7 ? [{
      id: uuid(),
      odiaId: otherUsers[0].odiaId,
      username: otherUsers[0].username,
      displayName: otherUsers[0].displayName,
      avatarUrl: otherUsers[0].avatarUrl,
      text: commentTexts[Math.floor(Math.random() * commentTexts.length)],
      timestamp: new Date(timestamp.getTime() + 30 * 60 * 1000),
    }] : [];

    let data: FeedItem['data'];

    if (type === 'workout') {
      const exercise = exercises[Math.floor(Math.random() * exercises.length)];
      const weight = exercise.weight[Math.floor(Math.random() * exercise.weight.length)];
      data = {
        workoutName: workoutNames[Math.floor(Math.random() * workoutNames.length)],
        duration: 45 + Math.floor(Math.random() * 50),
        totalVolume: 8000 + Math.floor(Math.random() * 35000),
        exerciseCount: 4 + Math.floor(Math.random() * 5),
        topExercise: {
          name: exercise.name,
          sets: `${3 + Math.floor(Math.random() * 3)} × ${5 + Math.floor(Math.random() * 8)}`,
          weight: `${weight} lbs`,
        },
        prCount: Math.random() > 0.8 ? 1 + Math.floor(Math.random() * 2) : 0,
      };
    } else if (type === 'pr') {
      const exercise = exercises[Math.floor(Math.random() * exercises.length)];
      const weightIdx = Math.floor(Math.random() * (exercise.weight.length - 1)) + 1;
      const newWeight = exercise.weight[weightIdx];
      const previousWeight = exercise.weight[weightIdx - 1];
      data = {
        exerciseName: exercise.name,
        newWeight,
        previousWeight,
        unit: 'lbs',
        reps: Math.random() > 0.7 ? 1 : 1 + Math.floor(Math.random() * 5),
      };
    } else {
      data = {
        streakDays: 7 + Math.floor(Math.random() * 50),
        message: streakMessages[Math.floor(Math.random() * streakMessages.length)],
      };
    }

    items.push({
      id: uuid(),
      odiaId: user.odiaId,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      type,
      timestamp,
      data,
      reactions,
      highFives,
      comments,
    });
  }

  return items;
}

// Generate the mock feed items
const mockFeedItems: FeedItem[] = generateMockFeedItems();

// Discoverable users for search feature (30+ users with varied stats)
export const discoverableUsers: Friend[] = [
  // Beginners
  {
    id: 'disc-1',
    odiaId: 'user-amy',
    username: 'amy_newbie',
    displayName: 'Amy Nelson',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=amy',
    bio: 'Just started lifting! Learning the basics.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 12,
      currentStreak: 2,
      longestStreak: 5,
      totalPRs: 8,
    },
    topLifts: {
      bench: { weight: 65, unit: 'lbs', date: daysAgo(3) },
      squat: { weight: 95, unit: 'lbs', date: daysAgo(5) },
      deadlift: { weight: 115, unit: 'lbs', date: daysAgo(7) },
    },
  },
  {
    id: 'disc-2',
    odiaId: 'user-ben',
    username: 'ben_lifting',
    displayName: 'Ben Carter',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ben',
    bio: 'Former runner, now learning to lift heavy.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 28,
      currentStreak: 4,
      longestStreak: 12,
      totalPRs: 15,
    },
    topLifts: {
      bench: { weight: 115, unit: 'lbs', date: daysAgo(4) },
      squat: { weight: 155, unit: 'lbs', date: daysAgo(6) },
      deadlift: { weight: 185, unit: 'lbs', date: daysAgo(2) },
    },
  },
  {
    id: 'disc-3',
    odiaId: 'user-cara',
    username: 'cara_fitness',
    displayName: 'Cara Mitchell',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cara',
    bio: 'Yoga instructor exploring strength training.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 45,
      currentStreak: 7,
      longestStreak: 21,
      totalPRs: 22,
    },
    topLifts: {
      bench: { weight: 75, unit: 'lbs', date: daysAgo(8) },
      squat: { weight: 115, unit: 'lbs', date: daysAgo(3) },
      deadlift: { weight: 135, unit: 'lbs', date: daysAgo(5) },
    },
  },
  // Intermediate lifters
  {
    id: 'disc-4',
    odiaId: 'user-daniel',
    username: 'dan_iron',
    displayName: 'Daniel Park',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=daniel',
    bio: 'Software dev by day, lifter by night. PPL enthusiast.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 156,
      currentStreak: 14,
      longestStreak: 45,
      totalPRs: 67,
    },
    topLifts: {
      bench: { weight: 205, unit: 'lbs', date: daysAgo(10) },
      squat: { weight: 275, unit: 'lbs', date: daysAgo(5) },
      deadlift: { weight: 335, unit: 'lbs', date: daysAgo(3) },
    },
  },
  {
    id: 'disc-5',
    odiaId: 'user-elena',
    username: 'elena_strong',
    displayName: 'Elena Vasquez',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=elena',
    bio: 'Physical therapist. Strength is medicine.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 234,
      currentStreak: 21,
      longestStreak: 60,
      totalPRs: 89,
    },
    topLifts: {
      bench: { weight: 135, unit: 'lbs', date: daysAgo(12) },
      squat: { weight: 225, unit: 'lbs', date: daysAgo(7) },
      deadlift: { weight: 275, unit: 'lbs', date: daysAgo(4) },
    },
  },
  {
    id: 'disc-6',
    odiaId: 'user-frank',
    username: 'frank_lifts',
    displayName: 'Frank Thompson',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=frank',
    bio: 'Dad strength is real. Training for longevity.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 312,
      currentStreak: 5,
      longestStreak: 90,
      totalPRs: 112,
    },
    topLifts: {
      bench: { weight: 245, unit: 'lbs', date: daysAgo(14) },
      squat: { weight: 315, unit: 'lbs', date: daysAgo(8) },
      deadlift: { weight: 385, unit: 'lbs', date: daysAgo(6) },
    },
  },
  {
    id: 'disc-7',
    odiaId: 'user-grace',
    username: 'grace_power',
    displayName: 'Grace Kim',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=grace',
    bio: 'Powerlifting enthusiast. 57kg class.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 278,
      currentStreak: 12,
      longestStreak: 75,
      totalPRs: 98,
    },
    topLifts: {
      bench: { weight: 155, unit: 'lbs', date: daysAgo(9) },
      squat: { weight: 245, unit: 'lbs', date: daysAgo(5) },
      deadlift: { weight: 295, unit: 'lbs', date: daysAgo(3) },
    },
  },
  {
    id: 'disc-8',
    odiaId: 'user-henry',
    username: 'henry_barbell',
    displayName: 'Henry Adams',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=henry',
    bio: 'Starting Strength devotee. The program works.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 189,
      currentStreak: 8,
      longestStreak: 55,
      totalPRs: 78,
    },
    topLifts: {
      bench: { weight: 225, unit: 'lbs', date: daysAgo(7) },
      squat: { weight: 295, unit: 'lbs', date: daysAgo(4) },
      deadlift: { weight: 365, unit: 'lbs', date: daysAgo(2) },
    },
  },
  // Advanced lifters
  {
    id: 'disc-9',
    odiaId: 'user-isabel',
    username: 'isabel_strength',
    displayName: 'Isabel Rodriguez',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=isabel',
    bio: 'USAPL competitor. 72kg class. Chasing nationals.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 456,
      currentStreak: 18,
      longestStreak: 120,
      totalPRs: 156,
    },
    topLifts: {
      bench: { weight: 185, unit: 'lbs', date: daysAgo(11) },
      squat: { weight: 315, unit: 'lbs', date: daysAgo(6) },
      deadlift: { weight: 365, unit: 'lbs', date: daysAgo(4) },
    },
  },
  {
    id: 'disc-10',
    odiaId: 'user-jack',
    username: 'jack_beast',
    displayName: 'Jack Williams',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jack',
    bio: 'Chasing the 1000lb club. Almost there!',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 523,
      currentStreak: 25,
      longestStreak: 150,
      totalPRs: 178,
    },
    topLifts: {
      bench: { weight: 285, unit: 'lbs', date: daysAgo(8) },
      squat: { weight: 365, unit: 'lbs', date: daysAgo(5) },
      deadlift: { weight: 435, unit: 'lbs', date: daysAgo(3) },
    },
  },
  {
    id: 'disc-11',
    odiaId: 'user-kate',
    username: 'kate_olympic',
    displayName: 'Kate Morrison',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=kate',
    bio: 'Olympic weightlifting coach. Clean & jerk enthusiast.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 678,
      currentStreak: 30,
      longestStreak: 180,
      totalPRs: 234,
    },
    topLifts: {
      bench: { weight: 145, unit: 'lbs', date: daysAgo(20) },
      squat: { weight: 285, unit: 'lbs', date: daysAgo(7) },
      deadlift: { weight: 335, unit: 'lbs', date: daysAgo(10) },
    },
  },
  {
    id: 'disc-12',
    odiaId: 'user-liam',
    username: 'liam_strong',
    displayName: 'Liam OBrien',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=liam',
    bio: 'Strongman competitor. Atlas stones are life.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 567,
      currentStreak: 15,
      longestStreak: 100,
      totalPRs: 189,
    },
    topLifts: {
      bench: { weight: 315, unit: 'lbs', date: daysAgo(9) },
      squat: { weight: 455, unit: 'lbs', date: daysAgo(5) },
      deadlift: { weight: 545, unit: 'lbs', date: daysAgo(2) },
    },
  },
  // Specialized athletes
  {
    id: 'disc-13',
    odiaId: 'user-maya',
    username: 'maya_crossfit',
    displayName: 'Maya Patel',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=maya',
    bio: 'CrossFit athlete. Box owner. Community builder.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 789,
      currentStreak: 28,
      longestStreak: 200,
      totalPRs: 267,
    },
    topLifts: {
      bench: { weight: 155, unit: 'lbs', date: daysAgo(15) },
      squat: { weight: 265, unit: 'lbs', date: daysAgo(8) },
      deadlift: { weight: 315, unit: 'lbs', date: daysAgo(4) },
    },
  },
  {
    id: 'disc-14',
    odiaId: 'user-nathan',
    username: 'nathan_bodybuilding',
    displayName: 'Nathan Chen',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nathan',
    bio: 'Classic physique competitor. Mind-muscle connection.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 892,
      currentStreak: 45,
      longestStreak: 240,
      totalPRs: 312,
    },
    topLifts: {
      bench: { weight: 295, unit: 'lbs', date: daysAgo(12) },
      squat: { weight: 365, unit: 'lbs', date: daysAgo(7) },
      deadlift: { weight: 425, unit: 'lbs', date: daysAgo(5) },
    },
  },
  {
    id: 'disc-15',
    odiaId: 'user-olivia',
    username: 'olivia_hybrid',
    displayName: 'Olivia James',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=olivia',
    bio: 'Hybrid athlete. Running + lifting + swimming.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 345,
      currentStreak: 10,
      longestStreak: 65,
      totalPRs: 98,
    },
    topLifts: {
      bench: { weight: 115, unit: 'lbs', date: daysAgo(10) },
      squat: { weight: 185, unit: 'lbs', date: daysAgo(6) },
      deadlift: { weight: 225, unit: 'lbs', date: daysAgo(3) },
    },
  },
  // More variety
  {
    id: 'disc-16',
    odiaId: 'user-peter',
    username: 'peter_gains',
    displayName: 'Peter Hall',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=peter',
    bio: 'College lifter. Bulking season year-round.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 198,
      currentStreak: 6,
      longestStreak: 40,
      totalPRs: 72,
    },
    topLifts: {
      bench: { weight: 235, unit: 'lbs', date: daysAgo(5) },
      squat: { weight: 305, unit: 'lbs', date: daysAgo(3) },
      deadlift: { weight: 375, unit: 'lbs', date: daysAgo(7) },
    },
  },
  {
    id: 'disc-17',
    odiaId: 'user-quinn',
    username: 'quinn_fitness',
    displayName: 'Quinn Taylor',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=quinn',
    bio: 'Personal trainer. Helping others get strong.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 567,
      currentStreak: 20,
      longestStreak: 90,
      totalPRs: 145,
    },
    topLifts: {
      bench: { weight: 185, unit: 'lbs', date: daysAgo(8) },
      squat: { weight: 275, unit: 'lbs', date: daysAgo(4) },
      deadlift: { weight: 335, unit: 'lbs', date: daysAgo(2) },
    },
  },
  {
    id: 'disc-18',
    odiaId: 'user-ryan',
    username: 'ryan_powerlifter',
    displayName: 'Ryan Cooper',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ryan',
    bio: 'IPF raw powerlifter. 93kg class.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 678,
      currentStreak: 35,
      longestStreak: 150,
      totalPRs: 234,
    },
    topLifts: {
      bench: { weight: 335, unit: 'lbs', date: daysAgo(10) },
      squat: { weight: 455, unit: 'lbs', date: daysAgo(5) },
      deadlift: { weight: 545, unit: 'lbs', date: daysAgo(3) },
    },
  },
  {
    id: 'disc-19',
    odiaId: 'user-sophia',
    username: 'sophia_fit',
    displayName: 'Sophia Lee',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sophia',
    bio: 'Fitness influencer. Sharing the journey.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 423,
      currentStreak: 17,
      longestStreak: 80,
      totalPRs: 134,
    },
    topLifts: {
      bench: { weight: 125, unit: 'lbs', date: daysAgo(7) },
      squat: { weight: 205, unit: 'lbs', date: daysAgo(4) },
      deadlift: { weight: 265, unit: 'lbs', date: daysAgo(2) },
    },
  },
  {
    id: 'disc-20',
    odiaId: 'user-tom',
    username: 'tom_barbell',
    displayName: 'Tom Anderson',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tom',
    bio: 'Former athlete. Still chasing PRs at 40.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 512,
      currentStreak: 9,
      longestStreak: 70,
      totalPRs: 167,
    },
    topLifts: {
      bench: { weight: 275, unit: 'lbs', date: daysAgo(12) },
      squat: { weight: 345, unit: 'lbs', date: daysAgo(6) },
      deadlift: { weight: 415, unit: 'lbs', date: daysAgo(4) },
    },
  },
  {
    id: 'disc-21',
    odiaId: 'user-uma',
    username: 'uma_strength',
    displayName: 'Uma Sharma',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=uma',
    bio: 'Medical student. Lifting keeps me sane.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 167,
      currentStreak: 5,
      longestStreak: 30,
      totalPRs: 56,
    },
    topLifts: {
      bench: { weight: 95, unit: 'lbs', date: daysAgo(5) },
      squat: { weight: 155, unit: 'lbs', date: daysAgo(3) },
      deadlift: { weight: 185, unit: 'lbs', date: daysAgo(7) },
    },
  },
  {
    id: 'disc-22',
    odiaId: 'user-victor',
    username: 'victor_lifts',
    displayName: 'Victor Nguyen',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=victor',
    bio: 'Garage gym warrior. Home is where the gains are.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 389,
      currentStreak: 22,
      longestStreak: 100,
      totalPRs: 123,
    },
    topLifts: {
      bench: { weight: 255, unit: 'lbs', date: daysAgo(8) },
      squat: { weight: 335, unit: 'lbs', date: daysAgo(5) },
      deadlift: { weight: 405, unit: 'lbs', date: daysAgo(3) },
    },
  },
  {
    id: 'disc-23',
    odiaId: 'user-wendy',
    username: 'wendy_strong',
    displayName: 'Wendy Brown',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wendy',
    bio: 'Mom of 3. Proving age is just a number.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 234,
      currentStreak: 11,
      longestStreak: 45,
      totalPRs: 78,
    },
    topLifts: {
      bench: { weight: 115, unit: 'lbs', date: daysAgo(10) },
      squat: { weight: 175, unit: 'lbs', date: daysAgo(6) },
      deadlift: { weight: 215, unit: 'lbs', date: daysAgo(4) },
    },
  },
  {
    id: 'disc-24',
    odiaId: 'user-xavier',
    username: 'xavier_power',
    displayName: 'Xavier Martinez',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xavier',
    bio: 'Strength coach. Building champions.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 1234,
      currentStreak: 50,
      longestStreak: 300,
      totalPRs: 456,
    },
    topLifts: {
      bench: { weight: 365, unit: 'lbs', date: daysAgo(14) },
      squat: { weight: 500, unit: 'lbs', date: daysAgo(7) },
      deadlift: { weight: 585, unit: 'lbs', date: daysAgo(5) },
    },
  },
  {
    id: 'disc-25',
    odiaId: 'user-yuki',
    username: 'yuki_barbell',
    displayName: 'Yuki Tanaka',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=yuki',
    bio: 'Powerlifting in Tokyo. International lifter.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 456,
      currentStreak: 19,
      longestStreak: 85,
      totalPRs: 167,
    },
    topLifts: {
      bench: { weight: 285, unit: 'lbs', date: daysAgo(9) },
      squat: { weight: 385, unit: 'lbs', date: daysAgo(4) },
      deadlift: { weight: 465, unit: 'lbs', date: daysAgo(2) },
    },
  },
  {
    id: 'disc-26',
    odiaId: 'user-zara',
    username: 'zara_fitness',
    displayName: 'Zara Ali',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zara',
    bio: 'Breaking stereotypes. Lifting heavy.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 289,
      currentStreak: 14,
      longestStreak: 55,
      totalPRs: 89,
    },
    topLifts: {
      bench: { weight: 135, unit: 'lbs', date: daysAgo(6) },
      squat: { weight: 225, unit: 'lbs', date: daysAgo(3) },
      deadlift: { weight: 275, unit: 'lbs', date: daysAgo(5) },
    },
  },
  {
    id: 'disc-27',
    odiaId: 'user-aaron',
    username: 'aaron_iron',
    displayName: 'Aaron Scott',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=aaron',
    bio: 'Former skinny guy. Transformation complete.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 345,
      currentStreak: 16,
      longestStreak: 70,
      totalPRs: 112,
    },
    topLifts: {
      bench: { weight: 225, unit: 'lbs', date: daysAgo(8) },
      squat: { weight: 295, unit: 'lbs', date: daysAgo(4) },
      deadlift: { weight: 365, unit: 'lbs', date: daysAgo(2) },
    },
  },
  {
    id: 'disc-28',
    odiaId: 'user-bella',
    username: 'bella_gains',
    displayName: 'Bella Thompson',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bella',
    bio: 'Bikini competitor turned powerlifter.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 512,
      currentStreak: 23,
      longestStreak: 90,
      totalPRs: 178,
    },
    topLifts: {
      bench: { weight: 145, unit: 'lbs', date: daysAgo(7) },
      squat: { weight: 245, unit: 'lbs', date: daysAgo(4) },
      deadlift: { weight: 295, unit: 'lbs', date: daysAgo(2) },
    },
  },
  {
    id: 'disc-29',
    odiaId: 'user-charlie',
    username: 'charlie_strong',
    displayName: 'Charlie Davis',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie',
    bio: 'Weekend warrior. Full-time lifter.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 234,
      currentStreak: 8,
      longestStreak: 35,
      totalPRs: 67,
    },
    topLifts: {
      bench: { weight: 195, unit: 'lbs', date: daysAgo(10) },
      squat: { weight: 255, unit: 'lbs', date: daysAgo(5) },
      deadlift: { weight: 315, unit: 'lbs', date: daysAgo(3) },
    },
  },
  {
    id: 'disc-30',
    odiaId: 'user-diana',
    username: 'diana_power',
    displayName: 'Diana Wilson',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=diana',
    bio: 'Nurse by day, lifter by evening.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 178,
      currentStreak: 6,
      longestStreak: 28,
      totalPRs: 45,
    },
    topLifts: {
      bench: { weight: 105, unit: 'lbs', date: daysAgo(9) },
      squat: { weight: 165, unit: 'lbs', date: daysAgo(5) },
      deadlift: { weight: 205, unit: 'lbs', date: daysAgo(3) },
    },
  },
];

// Suggested users to follow (original list for backwards compatibility)
export const suggestedUsers: Friend[] = [
  {
    id: uuid(),
    odiaId: 'suggested-chris',
    username: 'chris_powerlifts',
    displayName: 'Chris Anderson',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chris',
    bio: 'USAPL competitor. 93kg class. Coffee addict.',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 892,
      currentStreak: 45,
      longestStreak: 180,
      totalPRs: 234,
    },
    topLifts: {
      bench: { weight: 350, unit: 'lbs', date: daysAgo(7) },
      squat: { weight: 520, unit: 'lbs', date: daysAgo(14) },
      deadlift: { weight: 585, unit: 'lbs', date: daysAgo(21) },
    },
  },
  {
    id: uuid(),
    odiaId: 'suggested-jessica',
    username: 'jess_lifts',
    displayName: 'Jessica Park',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jessica',
    bio: 'Strength coach | Former D1 athlete | Mom of 2',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 567,
      currentStreak: 12,
      longestStreak: 90,
      totalPRs: 156,
    },
    topLifts: {
      bench: { weight: 165, unit: 'lbs', date: daysAgo(5) },
      squat: { weight: 285, unit: 'lbs', date: daysAgo(10) },
      deadlift: { weight: 335, unit: 'lbs', date: daysAgo(3) },
    },
  },
  {
    id: uuid(),
    odiaId: 'suggested-david',
    username: 'david_iron',
    displayName: 'David Kim',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=david',
    bio: 'Bodybuilding | Classic Physique | Natural for life',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 1203,
      currentStreak: 8,
      longestStreak: 200,
      totalPRs: 312,
    },
    topLifts: {
      bench: { weight: 295, unit: 'lbs', date: daysAgo(12) },
      squat: { weight: 365, unit: 'lbs', date: daysAgo(8) },
      deadlift: { weight: 455, unit: 'lbs', date: daysAgo(15) },
    },
  },
  {
    id: uuid(),
    odiaId: 'suggested-rachel',
    username: 'rach_strong',
    displayName: 'Rachel Torres',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rachel',
    bio: 'CrossFit Games athlete 2023 | Box owner',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 978,
      currentStreak: 28,
      longestStreak: 150,
      totalPRs: 267,
    },
    topLifts: {
      bench: { weight: 155, unit: 'lbs', date: daysAgo(20) },
      squat: { weight: 265, unit: 'lbs', date: daysAgo(6) },
      deadlift: { weight: 315, unit: 'lbs', date: daysAgo(4) },
    },
  },
  {
    id: uuid(),
    odiaId: 'suggested-mike',
    username: 'mike_barbell',
    displayName: 'Mike Chen',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike',
    bio: 'Starting Strength coach | Podcast host',
    status: 'pending_sent',
    stats: {
      totalWorkouts: 2341,
      currentStreak: 3,
      longestStreak: 365,
      totalPRs: 456,
    },
    topLifts: {
      bench: { weight: 315, unit: 'lbs', date: daysAgo(30) },
      squat: { weight: 455, unit: 'lbs', date: daysAgo(45) },
      deadlift: { weight: 545, unit: 'lbs', date: daysAgo(60) },
    },
  },
];

// Mock Clubs (similar to Strava clubs)
export const mockClubs: Club[] = [
  {
    id: 'club-powerlifting-crew',
    name: 'Powerlifting Crew',
    description: 'A community for powerlifters of all levels. Share PRs, form checks, and support each other on the platform!',
    coverImageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=powerlifting',
    privacy: 'public',
    createdBy: 'friend-marcus',
    createdAt: daysAgo(120),
    memberCount: 156,
    members: [
      { odiaId: 'friend-marcus', username: 'marcus_j', displayName: 'Marcus Johnson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus', role: 'owner', joinedAt: daysAgo(120), stats: { workoutsThisWeek: 5, totalVolume: 45000, currentStreak: 21 } },
      { odiaId: 'friend-jake', username: 'jake_lifts', displayName: 'Jake Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake', role: 'admin', joinedAt: daysAgo(100), stats: { workoutsThisWeek: 6, totalVolume: 52000, currentStreak: 14 } },
      { odiaId: 'friend-sarah', username: 'sarah_strong', displayName: 'Sarah Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', role: 'member', joinedAt: daysAgo(80), stats: { workoutsThisWeek: 4, totalVolume: 32000, currentStreak: 8 } },
      { odiaId: 'current-user', username: 'you', displayName: 'You', role: 'member', joinedAt: daysAgo(30), stats: { workoutsThisWeek: 4, totalVolume: 38000, currentStreak: 12 } },
    ],
    weeklyLeaderboard: [
      { odiaId: 'friend-jake', username: 'jake_lifts', displayName: 'Jake Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake', workouts: 6, volume: 52000, points: 580 },
      { odiaId: 'friend-marcus', username: 'marcus_j', displayName: 'Marcus Johnson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus', workouts: 5, volume: 45000, points: 500 },
      { odiaId: 'current-user', username: 'you', displayName: 'You', workouts: 4, volume: 38000, points: 420 },
      { odiaId: 'friend-sarah', username: 'sarah_strong', displayName: 'Sarah Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', workouts: 4, volume: 32000, points: 360 },
    ],
    activeChallenge: {
      id: 'club-challenge-1',
      name: 'February Volume Challenge',
      description: 'Highest total volume this month wins!',
      type: 'volume',
      target: 200000,
      startDate: daysAgo(14),
      endDate: new Date(new Date().setDate(new Date().getDate() + 14)),
      isActive: true,
    },
    tags: ['powerlifting', 'strength', 'competition'],
    stats: {
      totalWorkoutsThisWeek: 89,
      totalVolumeThisWeek: 890000,
      averageStreak: 12,
    },
  },
  {
    id: 'club-5am-club',
    name: '5AM Workout Club',
    description: 'For the early birds who crush it before sunrise. No excuses, just gains.',
    coverImageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=5am',
    privacy: 'public',
    createdBy: 'friend-emma',
    createdAt: daysAgo(90),
    memberCount: 234,
    members: [
      { odiaId: 'friend-emma', username: 'emma_fit', displayName: 'Emma Williams', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emma', role: 'owner', joinedAt: daysAgo(90), stats: { workoutsThisWeek: 7, totalVolume: 28000, currentStreak: 45 } },
      { odiaId: 'friend-alex', username: 'alex_gains', displayName: 'Alex Thompson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', role: 'admin', joinedAt: daysAgo(85), stats: { workoutsThisWeek: 6, totalVolume: 35000, currentStreak: 30 } },
      { odiaId: 'friend-mia', username: 'mia_strong', displayName: 'Mia Rodriguez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia', role: 'member', joinedAt: daysAgo(60), stats: { workoutsThisWeek: 5, totalVolume: 25000, currentStreak: 15 } },
    ],
    weeklyLeaderboard: [
      { odiaId: 'friend-emma', username: 'emma_fit', displayName: 'Emma Williams', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emma', workouts: 7, volume: 28000, points: 700 },
      { odiaId: 'friend-alex', username: 'alex_gains', displayName: 'Alex Thompson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', workouts: 6, volume: 35000, points: 610 },
      { odiaId: 'friend-mia', username: 'mia_strong', displayName: 'Mia Rodriguez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia', workouts: 5, volume: 25000, points: 500 },
    ],
    tags: ['early-bird', 'consistency', 'motivation'],
    stats: {
      totalWorkoutsThisWeek: 156,
      totalVolumeThisWeek: 620000,
      averageStreak: 22,
    },
  },
  {
    id: 'club-tech-lifters',
    name: 'Tech Industry Lifters',
    description: 'Software engineers, designers, and tech workers who lift. Debugging code and PRs.',
    coverImageUrl: 'https://images.unsplash.com/photo-1581009146145-b5ef050c149a?w=800',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=tech',
    privacy: 'public',
    createdBy: 'user-daniel',
    createdAt: daysAgo(60),
    memberCount: 89,
    members: [
      { odiaId: 'user-daniel', username: 'dan_iron', displayName: 'Daniel Park', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=daniel', role: 'owner', joinedAt: daysAgo(60), stats: { workoutsThisWeek: 4, totalVolume: 42000, currentStreak: 14 } },
      { odiaId: 'user-kevin', username: 'kevin_codes', displayName: 'Kevin Wu', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=kevin', role: 'admin', joinedAt: daysAgo(55), stats: { workoutsThisWeek: 3, totalVolume: 28000, currentStreak: 7 } },
    ],
    weeklyLeaderboard: [
      { odiaId: 'user-daniel', username: 'dan_iron', displayName: 'Daniel Park', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=daniel', workouts: 4, volume: 42000, points: 460 },
      { odiaId: 'user-kevin', username: 'kevin_codes', displayName: 'Kevin Wu', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=kevin', workouts: 3, volume: 28000, points: 310 },
    ],
    tags: ['tech', 'software', 'remote-friendly'],
    stats: {
      totalWorkoutsThisWeek: 67,
      totalVolumeThisWeek: 450000,
      averageStreak: 9,
    },
  },
  {
    id: 'club-womens-strength',
    name: "Women's Strength Collective",
    description: 'Empowering women through strength training. All experience levels welcome!',
    coverImageUrl: 'https://images.unsplash.com/photo-1550345332-09e3ac987658?w=800',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=womens',
    privacy: 'public',
    createdBy: 'user-elena',
    createdAt: daysAgo(180),
    memberCount: 312,
    members: [
      { odiaId: 'user-elena', username: 'elena_strong', displayName: 'Elena Vasquez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=elena', role: 'owner', joinedAt: daysAgo(180), stats: { workoutsThisWeek: 5, totalVolume: 35000, currentStreak: 21 } },
      { odiaId: 'friend-sarah', username: 'sarah_strong', displayName: 'Sarah Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', role: 'admin', joinedAt: daysAgo(150), stats: { workoutsThisWeek: 4, totalVolume: 32000, currentStreak: 8 } },
      { odiaId: 'friend-mia', username: 'mia_strong', displayName: 'Mia Rodriguez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia', role: 'member', joinedAt: daysAgo(100), stats: { workoutsThisWeek: 5, totalVolume: 25000, currentStreak: 15 } },
    ],
    weeklyLeaderboard: [
      { odiaId: 'user-elena', username: 'elena_strong', displayName: 'Elena Vasquez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=elena', workouts: 5, volume: 35000, points: 500 },
      { odiaId: 'friend-mia', username: 'mia_strong', displayName: 'Mia Rodriguez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia', workouts: 5, volume: 25000, points: 450 },
      { odiaId: 'friend-sarah', username: 'sarah_strong', displayName: 'Sarah Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', workouts: 4, volume: 32000, points: 400 },
    ],
    tags: ['women', 'strength', 'supportive', 'beginner-friendly'],
    stats: {
      totalWorkoutsThisWeek: 245,
      totalVolumeThisWeek: 1200000,
      averageStreak: 14,
    },
  },
  {
    id: 'club-531-method',
    name: '5/3/1 Training Method',
    description: 'Dedicated to Jim Wendler\'s 5/3/1 program. Share templates, progress, and tips.',
    coverImageUrl: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?w=800',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=531',
    privacy: 'public',
    createdBy: 'friend-jake',
    createdAt: daysAgo(200),
    memberCount: 178,
    members: [
      { odiaId: 'friend-jake', username: 'jake_lifts', displayName: 'Jake Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake', role: 'owner', joinedAt: daysAgo(200), stats: { workoutsThisWeek: 4, totalVolume: 52000, currentStreak: 14 } },
      { odiaId: 'friend-marcus', username: 'marcus_j', displayName: 'Marcus Johnson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus', role: 'member', joinedAt: daysAgo(150), stats: { workoutsThisWeek: 4, totalVolume: 45000, currentStreak: 21 } },
    ],
    weeklyLeaderboard: [
      { odiaId: 'friend-jake', username: 'jake_lifts', displayName: 'Jake Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake', workouts: 4, volume: 52000, points: 520 },
      { odiaId: 'friend-marcus', username: 'marcus_j', displayName: 'Marcus Johnson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus', workouts: 4, volume: 45000, points: 490 },
    ],
    tags: ['531', 'program', 'wendler', 'intermediate'],
    stats: {
      totalWorkoutsThisWeek: 134,
      totalVolumeThisWeek: 890000,
      averageStreak: 16,
    },
  },
];

// Mock Challenges
const mockChallenges: Challenge[] = [
  // Active challenge - Volume
  {
    id: 'challenge-volume-feb',
    name: 'February Volume War',
    description: 'Total volume lifted this month. May the strongest lifter win!',
    type: 'volume',
    createdBy: 'friend-marcus',
    creatorName: 'Marcus Johnson',
    startDate: daysAgo(14),
    endDate: new Date(new Date().setDate(new Date().getDate() + 14)),
    target: 200000,
    status: 'active',
    participants: [
      { odiaId: 'current-user', odiaName: 'You', progress: 78500, joinedAt: daysAgo(14), position: 3 },
      { odiaId: 'friend-jake', odiaName: 'Jake Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake', progress: 95200, joinedAt: daysAgo(14), position: 1 },
      { odiaId: 'friend-marcus', odiaName: 'Marcus Johnson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus', progress: 82100, joinedAt: daysAgo(14), position: 2 },
      { odiaId: 'friend-alex', odiaName: 'Alex Thompson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', progress: 71300, joinedAt: daysAgo(12), position: 4 },
      { odiaId: 'friend-sarah', odiaName: 'Sarah Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', progress: 65800, joinedAt: daysAgo(14), position: 5 },
    ],
  },
  // Active challenge - Workouts
  {
    id: 'challenge-workouts-weekly',
    name: 'Weekly Warrior',
    description: 'Most workouts completed this week. Consistency is key!',
    type: 'workouts',
    createdBy: 'friend-sarah',
    creatorName: 'Sarah Chen',
    startDate: daysAgo(3),
    endDate: new Date(new Date().setDate(new Date().getDate() + 4)),
    target: 7,
    status: 'active',
    participants: [
      { odiaId: 'current-user', odiaName: 'You', progress: 3, joinedAt: daysAgo(3), position: 2 },
      { odiaId: 'friend-sarah', odiaName: 'Sarah Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', progress: 4, joinedAt: daysAgo(3), position: 1 },
      { odiaId: 'friend-mia', odiaName: 'Mia Rodriguez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia', progress: 3, joinedAt: daysAgo(3), position: 3 },
      { odiaId: 'friend-emma', odiaName: 'Emma Williams', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emma', progress: 2, joinedAt: daysAgo(2), position: 4 },
    ],
  },
  // Upcoming challenge
  {
    id: 'challenge-bench-pr',
    name: 'Bench Press PR Challenge',
    description: 'Who can hit the biggest bench PR? 1RM or rep PR counts!',
    type: 'exercise_pr',
    exerciseId: 'bench-press',
    createdBy: 'friend-jake',
    creatorName: 'Jake Martinez',
    startDate: new Date(new Date().setDate(new Date().getDate() + 7)),
    endDate: new Date(new Date().setDate(new Date().getDate() + 21)),
    status: 'upcoming',
    participants: [
      { odiaId: 'friend-jake', odiaName: 'Jake Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake', progress: 0, joinedAt: daysAgo(1) },
      { odiaId: 'friend-marcus', odiaName: 'Marcus Johnson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus', progress: 0, joinedAt: daysAgo(1) },
      { odiaId: 'friend-alex', odiaName: 'Alex Thompson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', progress: 0, joinedAt: daysAgo(0) },
    ],
  },
  // Completed challenge
  {
    id: 'challenge-jan-volume',
    name: 'January Volume Challenge',
    description: 'Total volume lifted in January. Epic battle!',
    type: 'volume',
    createdBy: 'friend-alex',
    creatorName: 'Alex Thompson',
    startDate: daysAgo(45),
    endDate: daysAgo(15),
    target: 150000,
    status: 'completed',
    participants: [
      { odiaId: 'friend-alex', odiaName: 'Alex Thompson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', progress: 156000, joinedAt: daysAgo(45), position: 1 },
      { odiaId: 'friend-jake', odiaName: 'Jake Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake', progress: 148500, joinedAt: daysAgo(45), position: 2 },
      { odiaId: 'current-user', odiaName: 'You', progress: 142000, joinedAt: daysAgo(44), position: 3 },
      { odiaId: 'friend-marcus', odiaName: 'Marcus Johnson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus', progress: 138200, joinedAt: daysAgo(45), position: 4 },
    ],
  },
  // Another completed challenge
  {
    id: 'challenge-streak-dec',
    name: 'December Streak Challenge',
    description: 'Longest workout streak in December. No rest days!',
    type: 'streak',
    createdBy: 'friend-marcus',
    creatorName: 'Marcus Johnson',
    startDate: daysAgo(60),
    endDate: daysAgo(30),
    status: 'completed',
    participants: [
      { odiaId: 'friend-jake', odiaName: 'Jake Martinez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake', progress: 25, joinedAt: daysAgo(60), position: 1 },
      { odiaId: 'friend-marcus', odiaName: 'Marcus Johnson', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus', progress: 21, joinedAt: daysAgo(60), position: 2 },
      { odiaId: 'current-user', odiaName: 'You', progress: 18, joinedAt: daysAgo(58), position: 3 },
      { odiaId: 'friend-sarah', odiaName: 'Sarah Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', progress: 15, joinedAt: daysAgo(60), position: 4 },
      { odiaId: 'friend-mia', odiaName: 'Mia Rodriguez', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia', progress: 12, joinedAt: daysAgo(55), position: 5 },
    ],
  },
];

// Mock Social Notifications
const mockNotifications: SocialNotification[] = [
  {
    id: uuid(),
    type: 'friend_request',
    fromUserId: 'friend-tyler',
    fromUserName: 'Tyler Brooks',
    fromUserAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tyler',
    message: 'Tyler Brooks wants to be your friend',
    read: false,
    timestamp: daysAgo(2),
    actionable: true,
  },
  {
    id: uuid(),
    type: 'high_five',
    fromUserId: 'friend-jake',
    fromUserName: 'Jake Martinez',
    fromUserAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake',
    message: 'Jake Martinez gave you a high five on your workout!',
    read: false,
    timestamp: daysAgo(0),
  },
  {
    id: uuid(),
    type: 'comment',
    fromUserId: 'friend-sarah',
    fromUserName: 'Sarah Chen',
    fromUserAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    message: 'Sarah Chen commented on your PR: "Amazing lift!"',
    read: false,
    timestamp: daysAgo(0),
  },
  {
    id: uuid(),
    type: 'challenge_invite',
    fromUserId: 'friend-jake',
    fromUserName: 'Jake Martinez',
    fromUserAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake',
    message: 'Jake Martinez invited you to "Bench Press PR Challenge"',
    data: { challengeId: 'challenge-bench-pr' },
    read: false,
    timestamp: daysAgo(1),
    actionable: true,
    challengeId: 'challenge-bench-pr',
  },
  {
    id: uuid(),
    type: 'pr',
    fromUserId: 'friend-marcus',
    fromUserName: 'Marcus Johnson',
    fromUserAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus',
    message: 'Marcus Johnson hit a new Deadlift PR: 455 lbs!',
    read: true,
    timestamp: daysAgo(3),
  },
  {
    id: uuid(),
    type: 'streak',
    fromUserId: 'friend-jake',
    fromUserName: 'Jake Martinez',
    fromUserAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jake',
    message: 'Jake Martinez is on a 21-day streak! 🔥',
    read: true,
    timestamp: daysAgo(1),
  },
  {
    id: uuid(),
    type: 'friend_accepted',
    fromUserId: 'friend-mia',
    fromUserName: 'Mia Rodriguez',
    fromUserAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia',
    message: 'Mia Rodriguez accepted your friend request',
    read: true,
    timestamp: daysAgo(60),
  },
];

// Mock User Profile
const mockUserProfile: UserProfile = {
  id: 'current-user',
  username: 'username',
  displayName: 'Your Name',
  avatarUrl: undefined,
  bio: 'Strength training enthusiast. Progress over perfection.',
  joinedDate: daysAgo(180),
  stats: {
    totalWorkouts: 156,
    currentStreak: 5,
    longestStreak: 28,
    totalPRs: 42,
    friendCount: 6,
  },
  topLifts: {
    bench: { weight: 225, unit: 'lbs', date: daysAgo(7) },
    squat: { weight: 275, unit: 'lbs', date: daysAgo(5) },
    deadlift: { weight: 315, unit: 'lbs', date: daysAgo(3) },
  },
  privacy: {
    profileVisibility: 'friends',
    showInSearch: true,
    shareWorkouts: true,
    sharePRs: true,
    shareStreaks: true,
    allowFriendRequests: 'everyone',
  },
};

export async function seedDatabase() {
  // Check if already seeded
  const exerciseCount = await db.exercises.count();
  const needsFullSeed = exerciseCount === 0;

  if (needsFullSeed) {
    console.log('Seeding database...');

    // Seed exercises
    await db.exercises.bulkAdd(defaultExercises);
    console.log(`Added ${defaultExercises.length} exercises`);

    // Calculate birth date for 35 years old
    const birthDateFor35 = new Date();
    birthDateFor35.setFullYear(birthDateFor35.getFullYear() - 35);

    // Seed default user settings
    const defaultSettings: UserSettings = {
      id: 'default',
      displayName: 'Your Name',
      username: 'username',
      profilePicture: undefined,
      birthDate: birthDateFor35,
      gender: 'male',
      bodyweight: 94,
      weightUnit: 'kg',
      defaultRestSeconds: 90,
      enableRestTimer: true,
      enableVibration: true,
      enableSound: true,
      deloadFrequencyWeeks: 4,
      deloadPercentage: 40,
      showWarmupSets: true,
      autoProgressWeight: 2.5,
      theme: 'dark',
    };

    await db.userSettings.put(defaultSettings);
    console.log('Added default settings');

    // Seed workout templates
    await db.workoutTemplates.bulkAdd(workoutTemplates);
    console.log(`Added ${workoutTemplates.length} workout templates`);

    // Generate and seed workout history
    const { sessions, progressEntries, personalRecords } = generateWorkoutHistory();

    await db.workoutSessions.bulkAdd(sessions);
    console.log(`Added ${sessions.length} workout sessions`);

    await db.progressEntries.bulkAdd(progressEntries);
    console.log(`Added ${progressEntries.length} progress entries`);

    await db.personalRecords.bulkAdd(personalRecords);
    console.log(`Added ${personalRecords.length} personal records`);

    // Add some body weight entries (in kg, around 94kg with small variance)
    const bodyWeights = [];
    for (let i = 90; i >= 0; i -= 7) {
      bodyWeights.push({
        id: uuid(),
        weight: 94 + Math.random() * 2 - 1,
        unit: 'kg' as const,
        date: daysAgo(i),
      });
    }
    await db.bodyWeights.bulkAdd(bodyWeights);
    console.log(`Added ${bodyWeights.length} body weight entries`);
  }

  // Always check and seed social data if missing (for database upgrades)
  await seedSocialDataIfMissing();

  if (needsFullSeed) {
    console.log('Database seeding complete!');
  }
}

// Reseed function to clear and regenerate all workout data (useful for demos)
export async function reseedWorkoutData() {
  console.log('Reseeding workout data...');

  // Clear existing workout data
  await db.workoutSessions.clear();
  await db.progressEntries.clear();
  await db.personalRecords.clear();
  await db.bodyWeights.clear();
  console.log('Cleared existing workout data');

  // Generate fresh workout history
  const { sessions, progressEntries, personalRecords } = generateWorkoutHistory();

  await db.workoutSessions.bulkAdd(sessions);
  console.log(`Added ${sessions.length} workout sessions`);

  await db.progressEntries.bulkAdd(progressEntries);
  console.log(`Added ${progressEntries.length} progress entries`);

  await db.personalRecords.bulkAdd(personalRecords);
  console.log(`Added ${personalRecords.length} personal records`);

  // Add fresh body weight entries (in kg, around 94kg with small variance showing slight cut)
  const bodyWeights = [];
  for (let i = 56; i >= 0; i -= 7) {
    // Start at ~95kg, end at ~93kg (slight cut over 8 weeks)
    const weekIndex = Math.floor((56 - i) / 7);
    const baseWeight = 95 - weekIndex * 0.25;
    bodyWeights.push({
      id: uuid(),
      weight: baseWeight + Math.random() * 0.5 - 0.25,
      unit: 'kg' as const,
      date: daysAgo(i),
    });
  }
  await db.bodyWeights.bulkAdd(bodyWeights);
  console.log(`Added ${bodyWeights.length} body weight entries`);

  console.log('Workout data reseed complete!');
}

// Separate function to seed social data - called on database upgrades
async function seedSocialDataIfMissing() {
  try {
    const feedCount = await db.feedItems.count();
    console.log(`Current feed count: ${feedCount}`);

    // If feed has less than 50 items, regenerate all feed data
    if (feedCount < 50) {
      console.log('Seeding social data...');

      // Clear existing feed items and add fresh ones
      if (feedCount > 0) {
        await db.feedItems.clear();
        console.log('Cleared existing feed items');
      }

      // Regenerate feed items each time to get fresh timestamps
      const freshFeedItems = generateMockFeedItems();
      console.log(`Generated ${freshFeedItems.length} feed items`);
      await db.feedItems.bulkAdd(freshFeedItems);
      console.log(`Added ${freshFeedItems.length} feed items to database`);

    // Check and seed each social table
    const friendsCount = await db.friends.count();
    if (friendsCount === 0) {
      await db.friends.bulkAdd(mockFriends);
      console.log(`Added ${mockFriends.length} friends`);
    }

    const challengesCount = await db.challenges.count();
    if (challengesCount === 0) {
      await db.challenges.bulkAdd(mockChallenges);
      console.log(`Added ${mockChallenges.length} challenges`);
    }

    const notificationsCount = await db.socialNotifications.count();
    if (notificationsCount === 0) {
      await db.socialNotifications.bulkAdd(mockNotifications);
      console.log(`Added ${mockNotifications.length} social notifications`);
    }

    const profileExists = await db.userProfile.get('current-user');
    if (!profileExists) {
      await db.userProfile.put(mockUserProfile);
      console.log('Added user profile');
    }

    // Seed clubs
    const clubsCount = await db.clubs.count();
    if (clubsCount === 0) {
      await db.clubs.bulkAdd(mockClubs);
      console.log(`Added ${mockClubs.length} clubs`);
    }

    console.log('Social data seeding complete!');
    }
  } catch (error) {
    console.error('Error seeding social data:', error);
    throw error;
  }
}

export async function resetDatabase() {
  await db.delete();
  await db.open();
  await seedDatabase();
}
