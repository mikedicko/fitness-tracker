import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, ChevronRight, Flame, Target, Dumbbell, Moon, Heart, Zap, Battery, Footprints, Timer, Calendar, Activity, LayoutGrid, Users, CheckCircle, Trophy, TrendingUp } from 'lucide-react';
import CardCustomizer from '../components/common/CardCustomizer';
import { useCardConfig } from '../contexts/CardConfigContext';
import { formatNumber } from '../utils/calculations';
import TopNav from '../components/layout/TopNav';
import { useStats, useUserSettings } from '../hooks/useStats';
import { useWorkoutTemplates, useWorkoutSessions } from '../hooks/useWorkouts';
import { seedDatabase } from '../db/seed';
import {
  useWhoop,
} from '../hooks/useWhoop';
import {
  useAppleHealth,
  formatSteps,
} from '../hooks/useAppleHealth';
import {
  useWellnessGoals,
  calculateDailyProgress,
} from '../hooks/useWellnessGoals';

// Get time-based greeting
function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

// Motivational messages
const motivationalMessages = [
  "Let's get it!",
  "Time to grow 💪",
  "Consistency beats perfection",
  "One rep at a time",
  "You've got this",
  "Make it count",
];

function getMotivationalMessage(): string {
  // Use day of year to rotate messages
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  return motivationalMessages[dayOfYear % motivationalMessages.length];
}

// Section Label component
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="pt-6 pb-1.5 flex items-center gap-3">
      <span className="text-xs text-white/40 uppercase tracking-wider font-medium">
        {children}
      </span>
      <div className="flex-1 h-px bg-white/10" />
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { stats } = useStats();
  const { templates } = useWorkoutTemplates();
  const { sessions } = useWorkoutSessions();
  const { settings } = useUserSettings();
  const weightUnit = settings?.weightUnit || 'kg';
  const { sleep, strain, recovery, isConnected: whoopConnected, isLoading: whoopLoading } = useWhoop();
  const { data: appleHealthData, isConnected: appleHealthConnected, isLoading: appleHealthLoading } = useAppleHealth();
  const { activeGoals } = useWellnessGoals();

  const greeting = getGreeting();
  const firstName = settings?.displayName?.split(' ')[0] || '';
  const motivationalMessage = getMotivationalMessage();

  // Calculate goals progress
  const goalsProgress = calculateDailyProgress(activeGoals, {
    sleepHours: sleep ? sleep.totalSleepMs / (1000 * 60 * 60) : appleHealthData?.exerciseMinutes ? 7 : undefined,
    calories: strain?.calories || appleHealthData?.activeCalories,
    exerciseMinutes: appleHealthData?.exerciseMinutes,
    restingHR: recovery?.restingHeartRate || appleHealthData?.restingHeartRate,
    strain: strain?.strain,
    recovery: recovery?.recoveryScore,
    steps: appleHealthData?.steps,
  });

  const [showCustomizer, setShowCustomizer] = useState(false);
  const [restDayDismissed, setRestDayDismissed] = useState(false);
  const { homeCards, setHomeCards, resetToDefaults } = useCardConfig();

  const isCardVisible = (cardId: string) => {
    const card = homeCards.find(c => c.id === cardId);
    return card?.visible ?? true;
  };

  // Seed database on first load
  useEffect(() => {
    seedDatabase();
  }, []);

  // Get suggested workout based on history
  const getSuggestedWorkout = () => {
    if (templates.length === 0) return null;
    const sorted = [...templates].sort((a, b) => {
      if (!a.lastUsed) return -1;
      if (!b.lastUsed) return 1;
      return new Date(a.lastUsed).getTime() - new Date(b.lastUsed).getTime();
    });
    return sorted[0];
  };

  const suggestedWorkout = getSuggestedWorkout();

  // Calculate week progress
  const daysThisWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const today = new Date().getDay();
  const adjustedToday = today === 0 ? 6 : today - 1;

  // Calculate last workout info
  const getLastWorkoutInfo = () => {
    if (sessions.length === 0) return null;
    const sortedSessions = [...sessions].sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );
    const lastSession = sortedSessions[0];
    const lastDate = new Date(lastSession.startTime);
    const now = new Date();
    const diffTime = now.getTime() - lastDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // Calculate duration in minutes
    const durationMs = lastSession.endTime
      ? new Date(lastSession.endTime).getTime() - new Date(lastSession.startTime).getTime()
      : 0;
    const durationMin = Math.round(durationMs / (1000 * 60));

    return {
      id: lastSession.id,
      name: lastSession.name,
      daysAgo: diffDays,
      date: lastDate,
      duration: durationMin,
      volume: lastSession.totalVolume || 0,
    };
  };

  const lastWorkout = getLastWorkoutInfo();

  // Check if user has worked out today
  const hasWorkedOutToday = () => {
    if (sessions.length === 0) return false;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return sessions.some(s => new Date(s.startTime) >= todayStart);
  };

  const workedOutToday = hasWorkedOutToday();

  // Get today's workout info if completed
  const getTodaysWorkoutInfo = () => {
    if (!workedOutToday) return null;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todaysSessions = sessions.filter(s => new Date(s.startTime) >= todayStart);
    const totalVolume = todaysSessions.reduce((sum, s) => sum + (s.totalVolume || 0), 0);
    return {
      name: todaysSessions[0]?.name || 'Workout',
      volume: totalVolume,
    };
  };

  const todaysWorkoutInfo = getTodaysWorkoutInfo();

  // Check consecutive workout days
  const getConsecutiveWorkoutDays = () => {
    if (sessions.length === 0) return 0;
    const sortedSessions = [...sessions].sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );

    let consecutive = 0;
    let checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);

    // If worked out today, start counting from today
    if (workedOutToday) {
      consecutive = 1;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Check previous days
    for (let i = 0; i < 7; i++) {
      const dayStart = new Date(checkDate);
      const dayEnd = new Date(checkDate);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const hadWorkout = sortedSessions.some(s => {
        const sessionDate = new Date(s.startTime);
        return sessionDate >= dayStart && sessionDate < dayEnd;
      });

      if (hadWorkout) {
        consecutive++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return consecutive;
  };

  const consecutiveDays = getConsecutiveWorkoutDays();

  // Should suggest rest day?
  const shouldSuggestRestDay = consecutiveDays >= 3 && !workedOutToday && !restDayDismissed;

  // Mock muscle freshness data
  const getMuscleStatus = (lastTrainedHoursAgo: number) => {
    if (lastTrainedHoursAgo >= 48) return 'fresh';
    if (lastTrainedHoursAgo >= 24) return 'recovering';
    return 'fatigued';
  };

  // Mock data - in real app, this would come from workout history
  const mockMuscleData = [
    { name: 'Chest', hoursAgo: 72 },
    { name: 'Back', hoursAgo: 24 },
    { name: 'Shoulders', hoursAgo: 72 },
    { name: 'Legs', hoursAgo: 36 },
    { name: 'Arms', hoursAgo: 48 },
    { name: 'Core', hoursAgo: 24 },
  ];

  const freshMuscles = mockMuscleData.filter(m => getMuscleStatus(m.hoursAgo) === 'fresh');
  const recoveringMuscles = mockMuscleData.filter(m => getMuscleStatus(m.hoursAgo) === 'recovering');

  // Mock friend activity
  const mockFriendActivity = {
    latestActivity: 'Jake hit a PR on Squats',
    friendsTrainedToday: 3,
  };

  // Mock PR data
  const mockPRData: {
    recentPRs: { id: string; exercise: string; exerciseId: string; workoutSessionId: string; previousWeight: number; newWeight: number; date: Date; improvement: number }[];
    nearPRs: { id: string; exercise: string; exerciseId: string; currentBest: number; potentialPR: number; confidence: number }[];
  } = {
    recentPRs: [
      { id: '1', exercise: 'Bench Press', exerciseId: 'bench-press', workoutSessionId: 'session-123', previousWeight: 100, newWeight: 102.5, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), improvement: 2.5 },
    ],
    nearPRs: [
      { id: '3', exercise: 'Squat', exerciseId: 'barbell-squat', currentBest: 140, potentialPR: 145, confidence: 92 },
    ],
  };

  const confirmRestDay = () => {
    // In real app, would log rest day
    setRestDayDismissed(true);
  };

  const dismissRestDay = () => {
    setRestDayDismissed(true);
  };

  return (
    <div className="min-h-screen">
      <TopNav
        customActions={
          <button
            onClick={() => setShowCustomizer(true)}
            className="btn-icon-ghost flex-shrink-0"
          >
            <LayoutGrid size={22} />
          </button>
        }
      />

      <div className="px-4 py-6 space-y-4">
        {/* ===== TOP - NO LABEL ===== */}

        {/* Personalized Greeting */}
        <div className="mb-2">
          <h1 className="text-2xl font-bold text-white">
            {greeting}{firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="text-white/50 text-sm mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} • {motivationalMessage}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/workout/active')}
            className="btn-primary py-4"
          >
            <Play size={20} fill="currentColor" />
            Quick Start
          </button>
          <button
            onClick={() => navigate('/workouts')}
            className="btn-secondary py-4"
          >
            <Dumbbell size={20} />
            Workouts
          </button>
        </div>

        {/* ===== YOUR WORKOUT ===== */}
        <SectionLabel>Your Workout</SectionLabel>

        {/* Dynamic Card: Suggested / Rest Day / Workout Complete */}
        {isCardVisible('suggested-workout') && (
          <>
            {workedOutToday && todaysWorkoutInfo ? (
              // Post-Workout Complete State
              <div className="card">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-white/70" />
                  </div>
                  <span className="text-lg font-semibold text-white">Workout Complete!</span>
                </div>

                <p className="text-white/60 text-sm mb-2">
                  Great work on {todaysWorkoutInfo.name} today. You logged {formatNumber(todaysWorkoutInfo.volume)} {weightUnit} volume.
                </p>

                <div className="p-3 rounded-xl bg-white/5 mt-3">
                  <p className="text-white/50 text-xs mb-1">Tomorrow</p>
                  <p className="text-white font-medium">
                    {consecutiveDays >= 3 ? '😴 Rest Day recommended' : suggestedWorkout ? `🏋️ ${suggestedWorkout.name} suggested` : '🏋️ Ready to train'}
                  </p>
                </div>
              </div>
            ) : shouldSuggestRestDay ? (
              // Rest Day Suggestion
              <div className="card">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                    <Moon className="w-4 h-4 text-white/70" />
                  </div>
                  <span className="text-lg font-semibold text-white">Rest Day?</span>
                </div>

                <p className="text-white/60 text-sm mb-4">
                  You've trained {consecutiveDays} days in a row. Recovery is part of the process.
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={confirmRestDay}
                    className="flex-1 py-2.5 rounded-xl bg-purple-500 text-black font-medium"
                  >
                    Confirm Rest Day
                  </button>
                  <button
                    onClick={dismissRestDay}
                    className="flex-1 py-2.5 rounded-xl bg-white/5 text-white/70 font-medium"
                  >
                    Train Anyway
                  </button>
                </div>
              </div>
            ) : suggestedWorkout ? (
              // Suggested Workout
              <button
                onClick={() => navigate(`/workout/active/${suggestedWorkout.id}`)}
                className="w-full card flex items-center gap-3 text-left"
              >
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Target size={20} className="text-white/70" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-primary font-medium mb-0.5">Suggested for Today</p>
                  <p className="font-semibold text-white">{suggestedWorkout.name}</p>
                  <p className="text-xs text-dark-500">
                    {suggestedWorkout.exercises.length} exercises
                  </p>
                </div>
                <ChevronRight size={20} className="text-dark-400 flex-shrink-0" />
              </button>
            ) : null}
          </>
        )}

        {/* Muscle Freshness Card */}
        {isCardVisible('suggested-workout') && (freshMuscles.length > 0 || recoveringMuscles.length > 0) && (
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white/70" />
              </div>
              <span className="text-lg font-semibold text-white">Muscle Freshness</span>
            </div>

            {/* Ready to train */}
            {freshMuscles.length > 0 && (
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-green-400"></div>
                  <span className="text-sm text-white/50">Ready</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {freshMuscles.map(m => (
                    <span key={m.name} className="px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-sm">
                      {m.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Recovering */}
            {recoveringMuscles.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                  <span className="text-sm text-white/50">Recovering</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recoveringMuscles.map(m => (
                    <span key={m.name} className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-sm">
                      {m.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Last Workout - with divider and label */}
            {lastWorkout && (
              <div className="mt-4 pt-4 border-t border-white/10">
                {/* Label */}
                <p className="text-white/40 text-xs mb-2">Last workout</p>

                {/* Last Workout card */}
                <button
                  onClick={() => navigate(`/workout/history/${lastWorkout.id}`)}
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3"
                >
                  {/* Workout icon */}
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <Dumbbell className="w-5 h-5 text-white/50" />
                  </div>

                  {/* Workout details */}
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium">{lastWorkout.name}</span>
                      <span className="text-white/30 text-xs">
                        • {lastWorkout.daysAgo === 0 ? 'Today' : lastWorkout.daysAgo === 1 ? 'Yesterday' : `${lastWorkout.daysAgo} days ago`}
                      </span>
                    </div>
                    <p className="text-white/40 text-xs">
                      {lastWorkout.duration > 0 ? `${lastWorkout.duration} min • ` : ''}{formatNumber(lastWorkout.volume)} {weightUnit} volume
                    </p>
                  </div>

                  {/* Arrow */}
                  <ChevronRight className="w-4 h-4 text-white/30" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* ===== THIS WEEK ===== */}
        <SectionLabel>This Week</SectionLabel>

        {/* This Week Progress */}
        {isCardVisible('this-week') && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-white flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-white/70" />
                </div>
                This Week
              </h2>
              <span className="text-sm text-dark-500">
                {stats?.workoutsThisWeek || 0} workouts
              </span>
            </div>
            <div className="flex justify-between">
              {daysThisWeek.map((day, index) => {
                const mockWorkoutDays = [true, false, true, true, true, false, false];
                const hasWorkout = mockWorkoutDays[index] && index <= adjustedToday;
                const isToday = index === adjustedToday;
                const isPast = index < adjustedToday;
                const isRestDay = isPast && !hasWorkout;

                return (
                  <div key={index} className="flex flex-col items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        hasWorkout
                          ? 'bg-primary text-white'
                          : isRestDay
                          ? 'bg-dark-100 text-dark-500'
                          : 'bg-dark-100 text-dark-400'
                      } ${isToday ? 'ring-2 ring-primary/50' : ''}`}
                    >
                      {hasWorkout && <Flame size={14} />}
                      {isRestDay && <Moon size={14} />}
                    </div>
                    <span className={`text-xs ${isToday ? 'text-white font-medium' : 'text-dark-500'}`}>
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Personal Records Card */}
        <div className="card">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Trophy size={16} className="text-white/60" />
              </div>
              <span className="font-semibold text-white">Personal Records</span>
            </div>
            <button
              onClick={() => navigate('/personal-records?tab=recent')}
              className="flex items-center gap-1 text-sm text-primary hover:text-primary/80"
            >
              View All
              <ChevronRight size={16} />
            </button>
          </div>

          {/* PR Items */}
          <div className="space-y-3">
            {/* Recent PRs */}
            {mockPRData.recentPRs.map((pr) => {
              const daysAgo = Math.floor((Date.now() - pr.date.getTime()) / (1000 * 60 * 60 * 24));
              return (
                <button
                  key={pr.id}
                  onClick={() => navigate(`/workout/history/${pr.workoutSessionId}`)}
                  className="w-full p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-left"
                >
                  {/* Row 1: Label + Exercise + Time */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-white">new pr · {pr.exercise}</span>
                    <span className="text-xs text-white/40">
                      {daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo}d ago`}
                    </span>
                  </div>
                  {/* Row 2: Numbers + Accent */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl font-semibold text-white">{pr.previousWeight} {weightUnit}</span>
                      <div className="flex items-center text-white/30">
                        <div className="w-5 h-0.5 bg-white/30" />
                        <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-[5px] border-l-white/30" />
                      </div>
                      <span className="text-xl font-semibold text-white">{pr.newWeight} {weightUnit}</span>
                    </div>
                    <span className="text-sm text-green-400 font-semibold">+{pr.improvement} {weightUnit}</span>
                  </div>
                </button>
              );
            })}

            {/* Near PRs */}
            {mockPRData.nearPRs.map((nearPR) => {
              const toGo = nearPR.potentialPR - nearPR.currentBest;
              return (
                <button
                  key={nearPR.id}
                  onClick={() => navigate(`/exercise/${nearPR.exerciseId}`)}
                  className="w-full p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-left"
                >
                  {/* Row 1: Label + Exercise + Percentage */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-white">close · {nearPR.exercise}</span>
                    <span className="text-xs text-white/40">{nearPR.confidence}% to pr</span>
                  </div>
                  {/* Row 2: Numbers + Accent */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl font-semibold text-white">{nearPR.currentBest} {weightUnit}</span>
                      <div className="flex items-center text-white/30">
                        <div className="w-5 h-0.5 bg-white/30" />
                        <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-[5px] border-l-white/30" />
                      </div>
                      <span className="text-xl font-semibold text-white">{nearPR.potentialPR} {weightUnit}</span>
                    </div>
                    <span className="text-sm text-primary font-semibold">{toGo} {weightUnit} to go</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Friend Activity Card */}
        <button
          onClick={() => navigate('/feed')}
          className="w-full card flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-3">
            <img
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
              alt="Jake"
              className="w-8 h-8 rounded-full object-cover"
            />
            <div>
              <span className="font-medium text-white">{mockFriendActivity.latestActivity} 🔥</span>
              <p className="text-white/50 text-xs">{mockFriendActivity.friendsTrainedToday} friends trained today</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-white/30" />
        </button>

        {/* ===== TODAY'S STATS ===== */}
        <SectionLabel>Today's Stats</SectionLabel>

        {/* Daily Goals Card - Simplified */}
        {isCardVisible('daily-goals') && (
          <button
            onClick={() => navigate('/wellness-goals')}
            className="w-full card flex items-center gap-3 text-left"
          >
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
              <Target size={16} className="text-white/70" />
            </div>
            <div className="flex-1">
              <p className="text-white font-medium">Daily Goals</p>
              {activeGoals && goalsProgress.totalGoals > 0 ? (
                <p className="text-sm text-dark-500">
                  {goalsProgress.goalsHit} of {goalsProgress.totalGoals} completed
                </p>
              ) : (
                <p className="text-sm text-dark-500">Set up your goals</p>
              )}
            </div>
            {activeGoals && goalsProgress.totalGoals > 0 && (
              <span className="text-2xl font-bold text-white">
                {goalsProgress.goalsHit}/{goalsProgress.totalGoals}
              </span>
            )}
            <ChevronRight size={20} className="text-dark-400 flex-shrink-0" />
          </button>
        )}

        {/* Consolidated WHOOP Card */}
        {isCardVisible('whoop-wellness') && whoopConnected && !whoopLoading && (recovery || sleep || strain) && (
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Activity className="w-4 h-4 text-white/70" />
              </div>
              <span className="text-white font-medium">WHOOP</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {recovery && (
                <div className="text-center">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-2">
                    <Battery size={18} className="text-white/70" />
                  </div>
                  <p className="text-2xl font-bold text-white">{recovery.recoveryScore}%</p>
                  <p className="text-xs text-dark-500">Recovery</p>
                </div>
              )}
              {sleep && (
                <div className="text-center">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-2">
                    <Moon size={18} className="text-white/70" />
                  </div>
                  <p className="text-2xl font-bold text-white">{sleep.sleepScore}%</p>
                  <p className="text-xs text-dark-500">Sleep</p>
                </div>
              )}
              {strain && (
                <div className="text-center">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-2">
                    <Zap size={18} className="text-white/70" />
                  </div>
                  <p className="text-2xl font-bold text-white">{strain.strain.toFixed(1)}</p>
                  <p className="text-xs text-dark-500">Strain</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Apple Health Card */}
        {isCardVisible('apple-health') && appleHealthConnected && !appleHealthLoading && appleHealthData && (
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Heart size={16} className="text-white/70" />
              </div>
              <span className="text-white font-medium">Activity</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Steps */}
              {(() => {
                const stepsGoal = activeGoals?.steps || appleHealthData.stepsGoal;
                return (
                  <div className="bg-dark-100 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1 text-white/70 text-sm">
                      <Footprints size={16} />
                      <span>Steps</span>
                    </div>
                    <p className="text-xl font-bold text-white mb-1">
                      {formatSteps(appleHealthData.steps)}
                    </p>
                    <div className="relative h-1.5 rounded-full overflow-visible bg-dark-200">
                      <div
                        className="h-full rounded-full transition-all bg-primary"
                        style={{
                          width: `${Math.min((appleHealthData.steps / stepsGoal) * 100, 100)}%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-dark-500 mt-1">
                      {formatSteps(stepsGoal)} goal
                    </p>
                  </div>
                );
              })()}

              {/* Active Calories */}
              {(() => {
                const calGoal = activeGoals?.calories || appleHealthData.activeCaloriesGoal;
                return (
                  <div className="bg-dark-100 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1 text-white/70 text-sm">
                      <Flame size={16} />
                      <span>Active Cal</span>
                    </div>
                    <p className="text-xl font-bold text-white mb-1">
                      {appleHealthData.activeCalories} <span className="text-sm font-normal text-white/70">cal</span>
                    </p>
                    <div className="relative h-1.5 rounded-full overflow-visible bg-dark-200">
                      <div
                        className="h-full rounded-full transition-all bg-primary"
                        style={{
                          width: `${Math.min((appleHealthData.activeCalories / calGoal) * 100, 100)}%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-dark-500 mt-1">
                      {calGoal} goal
                    </p>
                  </div>
                );
              })()}

              {/* Exercise Minutes */}
              {(() => {
                const exerciseGoal = activeGoals?.exerciseMinutes || appleHealthData.exerciseGoal;
                return (
                  <div className="bg-dark-100 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1 text-white/70 text-sm">
                      <Timer size={16} />
                      <span>Exercise</span>
                    </div>
                    <p className="text-xl font-bold text-white mb-1">
                      {appleHealthData.exerciseMinutes} <span className="text-sm font-normal text-white/70">min</span>
                    </p>
                    <div className="relative h-1.5 rounded-full overflow-visible bg-dark-200">
                      <div
                        className="h-full rounded-full transition-all bg-primary"
                        style={{
                          width: `${Math.min((appleHealthData.exerciseMinutes / exerciseGoal) * 100, 100)}%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-dark-500 mt-1">
                      {exerciseGoal}min goal
                    </p>
                  </div>
                );
              })()}

              {/* Resting HR */}
              {(() => {
                const hrGoal = activeGoals?.restingHRMax || 65;
                return (
                  <div className="bg-dark-100 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1 text-white/70 text-sm">
                      <Heart size={16} />
                      <span>Resting HR</span>
                    </div>
                    <p className="text-xl font-bold text-white mb-1">
                      {appleHealthData.restingHeartRate || '--'} <span className="text-sm font-normal text-white/70">bpm</span>
                    </p>
                    <div className="relative h-1.5 rounded-full overflow-visible bg-dark-200">
                      <div
                        className="h-full rounded-full transition-all bg-primary"
                        style={{
                          width: appleHealthData.restingHeartRate ? `${Math.min((appleHealthData.restingHeartRate / 100) * 100, 100)}%` : '0%',
                        }}
                      />
                    </div>
                    <p className="text-xs text-dark-500 mt-1">
                      ≤{hrGoal}bpm goal
                    </p>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Empty state for new users */}
        {stats?.totalWorkouts === 0 && (
          <div className="empty-state">
            <Flame className="empty-state-icon" />
            <h3 className="empty-state-title">Ready to start?</h3>
            <p className="empty-state-text">
              Create your first workout and begin tracking your progress
            </p>
            <button
              onClick={() => navigate('/workouts')}
              className="btn-primary"
            >
              Get Started
            </button>
          </div>
        )}
      </div>

      {/* Card Customizer */}
      {showCustomizer && (
        <CardCustomizer
          cards={homeCards}
          onSave={setHomeCards}
          onClose={() => setShowCustomizer(false)}
          onReset={() => resetToDefaults('home')}
          title="Customize Home"
        />
      )}

    </div>
  );
}
