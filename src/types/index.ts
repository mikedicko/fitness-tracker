// Core Types for the Fitness Tracker

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'core'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'traps'
  | 'lats';

export type ExerciseCategory =
  | 'barbell'
  | 'dumbbell'
  | 'cable'
  | 'machine'
  | 'bodyweight'
  | 'kettlebell'
  | 'smith-machine';

export type WeightUnit = 'lbs' | 'kg';

// Exercise definition (from the predefined list)
export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  instructions?: string;
  tips?: string[];
  isCompound: boolean;
}

// A single set within a workout
export interface WorkoutSet {
  id: string;
  setNumber: number;
  targetReps?: number;      // What you're aiming for
  actualReps?: number;      // What you actually did
  targetWeight?: number;    // Target weight
  actualWeight?: number;    // Actual weight used
  rpe?: number;             // Rate of Perceived Exertion (1-10)
  isWarmup: boolean;
  isDropSet: boolean;
  isFailure: boolean;       // Went to failure
  completed: boolean;
  notes?: string;
}

// An exercise within a workout session
export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exercise?: Exercise;      // Populated from exercise list
  sets: WorkoutSet[];
  restSeconds: number;      // Rest time between sets
  notes?: string;
  supersetWith?: string;    // ID of another exercise if it's a superset
  order: number;
}

// Workout template (saved workout that can be reused)
export interface WorkoutTemplate {
  id: string;
  name: string;
  description?: string;
  exercises: WorkoutExercise[];
  estimatedDuration?: number;  // in minutes
  targetMuscles: MuscleGroup[];
  createdAt: Date;
  updatedAt: Date;
  lastUsed?: Date;
  timesCompleted: number;
  isDeloadTemplate: boolean;
}

// A completed workout session
export interface WorkoutSession {
  id: string;
  templateId?: string;        // If based on a template
  templateName?: string;      // Snapshot of template name
  name: string;
  exercises: WorkoutExercise[];
  startTime: Date;
  endTime?: Date;
  duration?: number;          // in seconds
  totalVolume: number;        // sets * reps * weight
  totalSets: number;
  notes?: string;
  rating?: number;            // 1-5 how the workout felt
  isDeload: boolean;
  personalRecords: PersonalRecord[];
  createdAt: Date;
  caption?: string;           // Caption for social feed
  photoUrl?: string;          // Photo for social feed
}

// Personal Record
export interface PersonalRecord {
  id: string;
  exerciseId: string;
  exerciseName: string;
  type: 'weight' | 'reps' | 'volume' | 'estimated1rm';
  value: number;
  previousValue?: number;
  reps?: number;              // For weight PRs, how many reps
  weight?: number;            // For rep PRs, what weight
  achievedAt: Date;
  workoutSessionId: string;
}

// Progress entry for tracking over time
export interface ProgressEntry {
  id: string;
  exerciseId: string;
  date: Date;
  maxWeight: number;
  maxReps: number;
  totalVolume: number;
  totalSets: number;
  estimated1RM: number;
  workoutSessionId: string;
}

// User settings
export interface UserSettings {
  id: string;
  // Profile
  displayName: string;
  username: string;
  profilePicture?: string;         // URL or base64 data URL
  birthDate?: Date;                // For age-based strength standards
  gender?: 'male' | 'female';      // For strength standards adjustments
  bodyweight?: number;             // Current bodyweight for strength standards
  height?: number;                 // Height in cm (used for BMI, body composition)
  // Preferences
  weightUnit: WeightUnit;
  defaultRestSeconds: number;
  enableRestTimer: boolean;
  enableVibration: boolean;
  enableSound: boolean;
  deloadFrequencyWeeks: number;    // Suggest deload every X weeks
  deloadPercentage: number;        // Reduce weight by X%
  showWarmupSets: boolean;
  autoProgressWeight: number;      // Auto-suggest weight increase (in lbs/kg)
  theme: 'dark' | 'light';
}

// Body weight tracking
export interface BodyWeight {
  id: string;
  weight: number;
  unit: WeightUnit;
  date: Date;
  notes?: string;
}

// Week stats for deload tracking
export interface WeekStats {
  weekNumber: number;
  year: number;
  totalVolume: number;
  totalSets: number;
  workoutCount: number;
  startDate: Date;
  endDate: Date;
}

// Utility types for UI
export interface ExerciseWithStats extends Exercise {
  lastWeight?: number;
  lastReps?: number;
  pr?: PersonalRecord;
  lastUsed?: Date;
  timesPerformed: number;
}

export interface WorkoutStats {
  totalWorkouts: number;
  totalVolume: number;
  totalSets: number;
  totalReps: number;
  averageWorkoutDuration: number;
  workoutsThisWeek: number;
  workoutsThisMonth: number;
  currentStreak: number;
  longestStreak: number;
  favoriteExercise?: string;
  strongestLift?: {
    exerciseName: string;
    weight: number;
    reps: number;
  };
}

// Chart data types
export interface ProgressChartData {
  date: string;
  weight: number;
  volume: number;
  estimated1RM: number;
}

export interface VolumeChartData {
  date: string;
  volume: number;
  sets: number;
}

// Timer state
export interface TimerState {
  isRunning: boolean;
  remainingSeconds: number;
  totalSeconds: number;
}

// Active workout state
export interface ActiveWorkoutState {
  workout: WorkoutSession | null;
  currentExerciseIndex: number;
  currentSetIndex: number;
  timer: TimerState;
  startTime: Date | null;
  isPaused: boolean;
}

// ========== SOCIAL FEATURES ==========

export type FriendStatus = 'pending_sent' | 'pending_received' | 'accepted' | 'blocked';

export interface TopLift {
  weight: number;
  unit: string;
  date: Date;
}

export interface FriendStats {
  totalWorkouts: number;
  currentStreak: number;
  longestStreak: number;
  totalPRs: number;
}

export interface Friend {
  id: string;
  odiaId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  status: FriendStatus;
  friendsSince?: Date;
  requestedAt?: Date;
  mutedUntil?: Date;
  isOnline?: boolean;
  lastWorkout?: Date;
  stats: FriendStats;
  topLifts: {
    bench?: TopLift;
    squat?: TopLift;
    deadlift?: TopLift;
    [key: string]: TopLift | undefined;
  };
}

export type FeedItemType = 'workout' | 'pr' | 'streak' | 'challenge_complete';

export interface WorkoutFeedData {
  workoutName: string;
  duration: number; // minutes
  totalVolume: number;
  exerciseCount: number;
  topExercise: {
    name: string;
    sets: string;
    weight: string;
  };
  prCount: number;
  caption?: string;      // User's post-workout caption
  photoUrl?: string;     // Base64 or blob URL of photo
}

export interface PRFeedData {
  exerciseName: string;
  newWeight: number;
  previousWeight: number;
  unit: string;
  reps: number;
}

export interface StreakFeedData {
  streakDays: number;
  message: string;
}

export interface ChallengeFeedData {
  challengeName: string;
  position: number;
  totalParticipants: number;
  finalScore: number;
}

export interface FeedReaction {
  odiaId: string;
  type: 'fire';
}

export interface FeedComment {
  id: string;
  odiaId: string;
  username?: string;
  displayName?: string;
  avatarUrl?: string;
  text: string;
  timestamp: Date;
}

export interface FeedItem {
  id: string;
  odiaId: string;
  username?: string;
  displayName?: string;
  avatarUrl?: string;
  type: FeedItemType;
  timestamp: Date;
  data: WorkoutFeedData | PRFeedData | StreakFeedData | ChallengeFeedData;
  reactions: FeedReaction[];
  highFives: string[];
  comments: FeedComment[];
}

export type ChallengeType = 'volume' | 'workouts' | 'streak' | 'exercise_pr';
export type ChallengeStatus = 'upcoming' | 'active' | 'completed';

export interface ChallengeParticipant {
  odiaId: string;
  odiaName: string;
  avatarUrl?: string;
  progress: number;
  joinedAt: Date;
  position?: number;
}

export interface Challenge {
  id: string;
  name: string;
  description: string;
  type: ChallengeType;
  exerciseId?: string;
  createdBy: string;
  creatorName?: string;
  startDate: Date;
  endDate: Date;
  target?: number;
  status: ChallengeStatus;
  participants: ChallengeParticipant[];
}

export type SocialNotificationType =
  | 'friend_request'
  | 'friend_accepted'
  | 'high_five'
  | 'comment'
  | 'challenge_invite'
  | 'pr'
  | 'streak';

export interface SocialNotification {
  id: string;
  type: SocialNotificationType;
  fromUserId?: string;
  fromUserName?: string;
  fromUserAvatar?: string;
  message: string;
  data?: Record<string, unknown>;
  read: boolean;
  timestamp: Date;
  actionable?: boolean;
  linkTo?: string;
  challengeId?: string;
}

export type ProfileVisibility = 'public' | 'friends' | 'private';
export type FriendRequestSetting = 'everyone' | 'nobody';

export interface PrivacySettings {
  profileVisibility: ProfileVisibility;
  showInSearch: boolean;
  shareWorkouts: boolean;
  sharePRs: boolean;
  shareStreaks: boolean;
  allowFriendRequests: FriendRequestSetting;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  joinedDate: Date;
  stats: {
    totalWorkouts: number;
    currentStreak: number;
    longestStreak: number;
    totalPRs: number;
    friendCount: number;
  };
  topLifts: {
    bench?: TopLift;
    squat?: TopLift;
    deadlift?: TopLift;
    [key: string]: TopLift | undefined;
  };
  privacy: PrivacySettings;
}

// ========== WORKOUT PROGRAMS ==========

export interface ProgramDay {
  dayNumber: number;        // 1-7 (Mon-Sun)
  templateId?: string;      // Optional - rest days have none
  templateName?: string;    // Cached name for display
  isRestDay: boolean;
}

export interface ProgramWeek {
  weekNumber: number;
  days: ProgramDay[];
  isDeload: boolean;
}

export interface WorkoutProgram {
  id: string;
  name: string;
  description?: string;
  weeks: ProgramWeek[];
  durationWeeks: number;
  currentWeek: number;      // User's progress (1-indexed)
  currentDay: number;       // User's progress (1-7)
  isActive: boolean;
  startDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ========== CLUBS ==========

export type ClubPrivacy = 'public' | 'private' | 'invite-only';
export type ClubMemberRole = 'owner' | 'admin' | 'member';

export interface ClubMember {
  odiaId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  role: ClubMemberRole;
  joinedAt: Date;
  stats: {
    workoutsThisWeek: number;
    totalVolume: number;
    currentStreak: number;
  };
}

export interface ClubWeeklyLeaderboard {
  odiaId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  workouts: number;
  volume: number;
  points: number;
}

export interface ClubChallenge {
  id: string;
  name: string;
  description: string;
  type: 'volume' | 'workouts' | 'streak';
  target: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
}

export interface Club {
  id: string;
  name: string;
  description?: string;
  coverImageUrl?: string;
  iconUrl?: string;
  privacy: ClubPrivacy;
  createdBy: string;
  createdAt: Date;
  memberCount: number;
  members: ClubMember[];
  weeklyLeaderboard: ClubWeeklyLeaderboard[];
  activeChallenge?: ClubChallenge;
  tags: string[];
  stats: {
    totalWorkoutsThisWeek: number;
    totalVolumeThisWeek: number;
    averageStreak: number;
  };
  isMember?: boolean;
  isAdmin?: boolean;
}

export interface ClubFeedItem extends Omit<FeedItem, 'odiaId'> {
  odiaId: string;
  clubId: string;
  clubName: string;
}

// ========== EXERCISE GOALS ==========

export interface ExerciseGoal {
  id: string;
  exerciseId: string;
  exerciseName: string;
  targetWeight: number;
  targetDate?: Date;
  createdAt: Date;
  achievedAt?: Date;
  metric: 'e1rm' | 'weight';
}

// ========== WORKOUTS PAGE REDESIGN ==========

// Trainer Profile
export interface TrainerProfile {
  id: string;
  name: string;
  avatarUrl?: string;
  isVerified: boolean;
  specialties: string[];
}

// Curated Pro Workout
export interface CuratedWorkout {
  id: string;
  title: string;
  coverImageUrl?: string;
  trainer: TrainerProfile;
  rating: number;
  saveCount: number;
  targetMuscles: MuscleGroup[];
  estimatedDuration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  exercises: WorkoutExercise[];
}

// Friend Activity
export interface FriendWorkoutActivity {
  id: string;
  odiaId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  workoutName: string;
  completedAt: Date;
  duration: number;
  totalVolume: number;
  prCount: number;
  likeCount: number;
  templateId?: string;
}

// Recommendation
export interface WorkoutRecommendation {
  template: WorkoutTemplate | null;
  reasoning: string;
  isRestDay: boolean;
  alternatives: WorkoutTemplate[];
  consecutiveWorkoutDays: number;
}

// View preferences
export type WorkoutViewMode = 'cards' | 'list';
export type WorkoutSortOption = 'lastUsed' | 'mostUsed' | 'alphabetical' | 'recentlyCreated';
