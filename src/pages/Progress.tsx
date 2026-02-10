import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Check for mockup mode
const isMockupMode = new URLSearchParams(window.location.search).get('mockup') === 'true';
import {
  TrendingUp,
  TrendingDown,
  Trophy,
  Calendar,
  ChevronRight,
  ChevronDown,
  Info,
  Dumbbell,
  Search,
  X,
  User,
  Bell,
  BarChart3,
  Flame,
  Target,
  ArrowLeftRight,
  Activity,
  LineChart,
  LayoutGrid,
} from 'lucide-react';
import { useStats, useUserSettings } from '../hooks/useStats';
import { useWorkoutSessions } from '../hooks/useWorkouts';
import { useExercises, useExerciseProgress } from '../hooks/useExercises';
import { formatNumber, getWeekNumber } from '../utils/calculations';
import ProgressChart from '../components/stats/ProgressChart';
import MuscleGroupChart from '../components/stats/MuscleGroupChart';
import StrengthStandardsCard from '../components/stats/StrengthStandardsCard';
import BottomSheet from '../components/common/BottomSheet';
import ProfileSheet from '../components/layout/ProfileSheet';
import CardCustomizer from '../components/common/CardCustomizer';
import { useCardConfig } from '../contexts/CardConfigContext';

type TimePeriod = '1W' | '1M' | '6M' | '1Y' | 'ALL';
type ExerciseChartType = 'weight' | 'estimated1RM';

// Section Label component (same as Home page)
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

export default function Progress() {
  const navigate = useNavigate();
  const { stats, volumeByWeek, recentPRs, getMuscleGroupVolumeByPeriod } = useStats();
  const { settings } = useUserSettings();
  const { sessions } = useWorkoutSessions();
  const { exercises } = useExercises();
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('1M');
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [exerciseChartType, setExerciseChartType] = useState<ExerciseChartType>('weight');
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);

  const { progressCards, setProgressCards, resetToDefaults } = useCardConfig();
  const { chartData } = useExerciseProgress(selectedExercise || '');

  // Get exercises sorted by frequency for auto-select, alphabetically for picker
  const sortedByFrequency = useMemo(() => {
    return exercises
      .filter((e) => e.timesPerformed > 0)
      .sort((a, b) => b.timesPerformed - a.timesPerformed);
  }, [exercises]);

  const sortedAlphabetically = useMemo(() => {
    return exercises
      .filter((e) => e.timesPerformed > 0)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [exercises]);

  // Filter exercises by search
  const filteredExercises = useMemo(() => {
    if (!exerciseSearch) return sortedAlphabetically;
    const query = exerciseSearch.toLowerCase();
    return sortedAlphabetically.filter((e) =>
      e.name.toLowerCase().includes(query) ||
      e.primaryMuscles.some((m) => m.toLowerCase().includes(query))
    );
  }, [sortedAlphabetically, exerciseSearch]);

  // Filter chart data by time period (uses main page time period)
  const filteredChartData = useMemo(() => {
    if (!chartData || chartData.length === 0) return [];

    const now = new Date();
    let cutoffDate: Date;

    switch (selectedPeriod) {
      case '1W':
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '1M':
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '6M':
        cutoffDate = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
        break;
      case '1Y':
        cutoffDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        return chartData;
    }

    return chartData.filter((d) => new Date(d.date) >= cutoffDate);
  }, [chartData, selectedPeriod]);

  // Auto-select the most performed exercise on mount
  useEffect(() => {
    if (!selectedExercise && sortedByFrequency.length > 0) {
      setSelectedExercise(sortedByFrequency[0].id);
    }
  }, [sortedByFrequency, selectedExercise]);

  const selectedExerciseData = exercises.find((e) => e.id === selectedExercise);

  // Get muscle group volume filtered by selected period
  const filteredMuscleGroupVolume = useMemo(() => {
    return getMuscleGroupVolumeByPeriod(selectedPeriod);
  }, [getMuscleGroupVolumeByPeriod, selectedPeriod]);

  // Calculate period-filtered stats
  const periodStats = useMemo(() => {
    if (!sessions || sessions.length === 0) return null;

    const now = new Date();
    let cutoffDate: Date;

    switch (selectedPeriod) {
      case '1W':
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '1M':
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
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

    const filteredSessions = sessions.filter(
      (s) => new Date(s.startTime) >= cutoffDate
    );

    const totalVolume = filteredSessions.reduce(
      (sum, s) => sum + (s.totalVolume || 0),
      0
    );
    const avgVolume =
      filteredSessions.length > 0 ? totalVolume / filteredSessions.length : 0;

    // Calculate prior period for comparison
    const priorCutoff = new Date(
      cutoffDate.getTime() - (now.getTime() - cutoffDate.getTime())
    );
    const priorSessions = sessions.filter(
      (s) =>
        new Date(s.startTime) >= priorCutoff &&
        new Date(s.startTime) < cutoffDate
    );
    const priorVolume = priorSessions.reduce(
      (sum, s) => sum + (s.totalVolume || 0),
      0
    );
    const priorAvg =
      priorSessions.length > 0 ? priorVolume / priorSessions.length : 0;

    const percentChange =
      priorAvg > 0 ? ((avgVolume - priorAvg) / priorAvg) * 100 : 0;

    return {
      totalVolume,
      avgVolume: Math.round(avgVolume),
      workoutCount: filteredSessions.length,
      percentChange: Math.round(percentChange),
    };
  }, [sessions, selectedPeriod]);

  // Calculate weekly training summary
  const weeklySummary = useMemo(() => {
    if (!sessions || sessions.length === 0) return [];

    const weeks: {
      weekNum: number;
      year: number;
      days: boolean[];
      volume: number;
      change: number | null;
    }[] = [];

    // Get last 7 weeks
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay() - i * 7 + 1);
      weekStart.setHours(0, 0, 0, 0);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      const weekSessions = sessions.filter((s) => {
        const date = new Date(s.startTime);
        return date >= weekStart && date <= weekEnd;
      });

      const days = [false, false, false, false, false, false, false];
      weekSessions.forEach((s) => {
        const day = new Date(s.startTime).getDay();
        const adjustedDay = day === 0 ? 6 : day - 1;
        days[adjustedDay] = true;
      });

      const volume = weekSessions.reduce(
        (sum, s) => sum + (s.totalVolume || 0),
        0
      );

      weeks.push({
        weekNum: getWeekNumber(weekStart),
        year: weekStart.getFullYear(),
        days,
        volume,
        change: null,
      });
    }

    // Calculate week-over-week change
    for (let i = 0; i < weeks.length - 1; i++) {
      const current = weeks[i].volume;
      const prev = weeks[i + 1].volume;
      if (prev > 0) {
        weeks[i].change = Math.round(((current - prev) / prev) * 100);
      }
    }

    return weeks.reverse();
  }, [sessions]);

  const periods: TimePeriod[] = ['1W', '1M', '6M', '1Y', 'ALL'];

  // Mock data for new cards
  const consistencyData = {
    currentStreak: 12,
    bestStreak: 28,
    weeklyGoal: 5,
    weeklyCompleted: 4,
    daysSinceLastWorkout: 1, // 0 = today, 1 = yesterday, etc.
    daysLeftInWeek: 2,
  };

  // Generate motivational message based on status
  const getMotivationalMessage = () => {
    const { weeklyCompleted, weeklyGoal, currentStreak, daysSinceLastWorkout, daysLeftInWeek } = consistencyData;
    const remaining = weeklyGoal - weeklyCompleted;

    // Streak at risk - no workout in 2+ days
    if (daysSinceLastWorkout >= 2) {
      return `Don't break your ${currentStreak} workout streak! Get after it today 🔥`;
    }

    // Weekly goal complete
    if (weeklyCompleted >= weeklyGoal) {
      return "Weekly goal smashed! Keep the momentum going 🎯";
    }

    // Behind on weekly goal
    if (remaining > 0) {
      return `Hit ${remaining} more workout${remaining > 1 ? 's' : ''} in the next ${daysLeftInWeek} day${daysLeftInWeek > 1 ? 's' : ''} to maintain your streak. You've got this! 💪`;
    }

    return "You're on track! Keep pushing 💪";
  };

  const weekComparisonData = useMemo(() => {
    // Mock data for testing
    const useMockData = true;
    if (useMockData) {
      return {
        thisWeek: { workouts: 4, volume: 72500 },
        lastWeek: { workouts: 6, volume: 86200 },
        volumeChange: -16,
      };
    }

    // Calculate this week's data
    const now = new Date();
    const thisWeekStart = new Date(now);
    thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
    thisWeekStart.setHours(0, 0, 0, 0);

    const lastWeekStart = new Date(thisWeekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekEnd = new Date(thisWeekStart);
    lastWeekEnd.setMilliseconds(-1);

    const thisWeekSessions = sessions.filter(s => new Date(s.startTime) >= thisWeekStart);
    const lastWeekSessions = sessions.filter(s => {
      const date = new Date(s.startTime);
      return date >= lastWeekStart && date < thisWeekStart;
    });

    const thisWeekVolume = thisWeekSessions.reduce((sum, s) => sum + (s.totalVolume || 0), 0);
    const lastWeekVolume = lastWeekSessions.reduce((sum, s) => sum + (s.totalVolume || 0), 0);

    const volumeChange = lastWeekVolume > 0
      ? Math.round(((thisWeekVolume - lastWeekVolume) / lastWeekVolume) * 100)
      : 0;

    return {
      thisWeek: { workouts: thisWeekSessions.length, volume: thisWeekVolume },
      lastWeek: { workouts: lastWeekSessions.length, volume: lastWeekVolume },
      volumeChange,
    };
  }, [sessions]);

  const mostImprovedData = {
    topImproved: { name: 'Romanian Deadlift', from: 85, to: 97, percent: 14 },
    runnerUp: { name: 'Bench Press', percent: 8 },
    thirdPlace: { name: 'Squat', percent: 6 },
  };

  // Get period label for display
  const getPeriodLabel = (period: TimePeriod) => {
    switch (period) {
      case '1W': return 'This week';
      case '1M': return 'This month';
      case '6M': return 'Last 6 months';
      case '1Y': return 'This year';
      case 'ALL': return 'All time';
      default: return 'This month';
    }
  };

  // Get section divider label based on period
  const getPeriodSectionLabel = (period: TimePeriod) => {
    switch (period) {
      case '1W': return 'This Week';
      case '1M': return 'This Month';
      case '6M': return 'Last 6 Months';
      case '1Y': return 'This Year';
      case 'ALL': return 'All Time';
      default: return 'This Month';
    }
  };

  // Get comparison text based on period
  const getComparisonText = (period: TimePeriod) => {
    switch (period) {
      case '1W': return { current: 'This Week', previous: 'Last Week' };
      case '1M': return { current: 'This Month', previous: 'Last Month' };
      case '6M': return { current: 'This 6 Months', previous: 'Previous 6 Months' };
      case '1Y': return { current: 'This Year', previous: 'Last Year' };
      case 'ALL': return { current: 'All Time', previous: 'N/A' };
      default: return { current: 'This Month', previous: 'Last Month' };
    }
  };

  const comparisonLabels = getComparisonText(selectedPeriod);

  // Check if a card is visible based on config
  const isCardVisible = (cardId: string) => {
    const card = progressCards.find(c => c.id === cardId);
    return card?.visible ?? true;
  };

  // Get sorted visible cards for rendering
  const visibleCards = progressCards.filter(c => c.visible);

  return (
    <div className="min-h-screen">
      {/* Combined Header with Nav and Period Selector */}
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: isMockupMode ? 'calc(env(safe-area-inset-top, 0px) + 50px)' : 'env(safe-area-inset-top, 0px)',
          paddingLeft: '16px',
          paddingRight: 'max(1rem, env(safe-area-inset-right, 0px))',
        }}
      >
        {/* Top row - Nav */}
        <div className="flex items-center justify-between" style={{ height: '68px' }}>
          <img src="/strada-logo.png" alt="Strada" className="h-[24px] flex-shrink-0 brightness-0 invert" />
          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate('/search')}
              className="btn-icon-ghost flex-shrink-0"
            >
              <Search size={22} />
            </button>
            <button
              onClick={() => navigate('/notifications')}
              className="btn-icon-ghost flex-shrink-0"
            >
              <Bell size={22} />
            </button>
            <button
              onClick={() => setShowCustomizer(true)}
              className="btn-icon-ghost flex-shrink-0"
            >
              <LayoutGrid size={22} />
            </button>
            <button
              onClick={() => setShowProfile(true)}
              className="avatar flex-shrink-0 ml-1 overflow-hidden"
            >
              {settings?.profilePicture ? (
                <img
                  src={settings.profilePicture}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={20} />
              )}
            </button>
          </div>
        </div>

        {/* Period Selector */}
        <div className="pb-3">
          <div className="period-selector">
            {periods.map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`period-pill flex-1 ${
                  selectedPeriod === period ? 'active' : ''
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div style={{ height: isMockupMode ? 'calc(env(safe-area-inset-top, 0px) + 166px)' : 'calc(env(safe-area-inset-top, 0px) + 116px)' }} />

      <div className="px-4 pb-6 space-y-4">

        {/* ===== RECORDS SECTION ===== */}
        <SectionLabel>Records</SectionLabel>

        {/* 1. Personal Records - TOP */}
        {isCardVisible('personal-records') && recentPRs.length > 0 && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Trophy className="w-4 h-4 text-white/70" />
                </div>
                Personal Records
              </h2>
              <button
                onClick={() => navigate('/personal-records')}
                className="text-sm text-primary font-medium"
              >
                See all
              </button>
            </div>
            <div className="space-y-2">
              {recentPRs.slice(0, 5).map((pr) => (
                <button
                  key={pr.id}
                  onClick={() => navigate(`/exercise/${pr.exerciseId}`)}
                  className="w-full list-item-interactive"
                >
                  <Dumbbell size={18} className="text-dark-500" />
                  <div className="flex-1">
                    <p className="font-medium text-white text-sm">
                      {pr.exerciseName}
                    </p>
                    <p className="text-xs text-dark-500">
                      {new Date(pr.achievedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="pr-badge">
                    {pr.type === 'weight' && `${pr.value} ${settings?.weightUnit || 'kg'}`}
                    {pr.type === 'reps' && `${pr.value} reps`}
                    {pr.type === 'estimated1rm' && `${pr.value} E1RM`}
                  </span>
                  <ChevronRight size={18} className="text-dark-400" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ===== DYNAMIC PERIOD SECTION ===== */}
        <SectionLabel>{getPeriodSectionLabel(selectedPeriod)}</SectionLabel>

        {/* 2. Consistency Streak - NEW */}
        {isCardVisible('consistency-streak') && (
        <div className="card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Flame className="w-4 h-4 text-white/70" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{consistencyData.currentStreak} workouts</div>
                <div className="text-white/50 text-sm">No Skips</div>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end gap-1.5">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Trophy className="w-4 h-4 text-white/70" />
                </div>
                <span className="text-lg font-semibold text-amber-400">{consistencyData.bestStreak}</span>
              </div>
              <div className="text-white/50 text-sm">Best Run</div>
            </div>
          </div>

          {/* Weekly goal progress */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-white/50">Weekly Goal</span>
              <span className="text-white">{consistencyData.weeklyCompleted}/{consistencyData.weeklyGoal} workouts</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${(consistencyData.weeklyCompleted / consistencyData.weeklyGoal) * 100}%` }}
              />
            </div>

            {/* Motivational message */}
            <div className="mt-4 p-3 rounded-xl bg-primary/10 border border-primary/20">
              <p className="text-sm text-primary-300">
                {getMotivationalMessage()}
              </p>
            </div>
          </div>
        </div>
        )}

        {/* 3. Period Comparison - NEW */}
        {isCardVisible('week-comparison') && (
        <div className="card">
          {/* Header */}
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <ArrowLeftRight className="w-4 h-4 text-white/70" />
            </div>
            <h3 className="text-lg font-semibold text-white">{comparisonLabels.current} vs {comparisonLabels.previous}</h3>
          </div>

          {/* Main comparison - Volume as hero */}
          <div className="flex items-center justify-between mb-4">
            {/* Previous Period - Left side */}
            <div className="text-center">
              <div className="text-white/50 text-xs mb-1">{comparisonLabels.previous}</div>
              <div className="text-3xl font-bold text-white/60">{formatNumber(weekComparisonData.lastWeek.volume)}</div>
              <div className="text-white/50 text-sm">{settings?.weightUnit || 'kg'} volume</div>
            </div>

            {/* Comparison indicator in middle */}
            <div className="flex flex-col items-center px-4">
              <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full ${
                weekComparisonData.volumeChange >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
              }`}>
                {weekComparisonData.volumeChange >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span className="font-semibold">{Math.abs(weekComparisonData.volumeChange)}%</span>
              </div>
            </div>

            {/* Current Period - Right side */}
            <div className="text-center">
              <div className="text-white/50 text-xs mb-1">{comparisonLabels.current}</div>
              <div className="text-3xl font-bold text-white">{formatNumber(weekComparisonData.thisWeek.volume)}</div>
              <div className="text-white/50 text-sm">{settings?.weightUnit || 'kg'} volume</div>
            </div>
          </div>

          {/* Workouts comparison - secondary, smaller */}
          <div className="flex items-center justify-between pt-3 border-t border-white/10 text-sm">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${weekComparisonData.lastWeek.workouts > weekComparisonData.thisWeek.workouts ? 'bg-green-400' : 'bg-red-400'}`}></div>
              <span className="text-white/70">{weekComparisonData.lastWeek.workouts} workouts</span>
            </div>
            <span className="text-white/40">vs</span>
            <div className="flex items-center gap-2">
              <span className="text-white/70">{weekComparisonData.thisWeek.workouts} workouts</span>
              <div className={`w-2 h-2 rounded-full ${weekComparisonData.thisWeek.workouts >= weekComparisonData.lastWeek.workouts ? 'bg-green-400' : 'bg-red-400'}`}></div>
            </div>
          </div>
        </div>
        )}

        {/* ===== STRENGTH SECTION ===== */}
        <SectionLabel>Strength</SectionLabel>

        {/* 4. Strength Level */}
        {isCardVisible('strength-level') && (
        <div className="card">
          <StrengthStandardsCard />
        </div>
        )}

        {/* 5. Exercise Progress */}
        {isCardVisible('exercise-progress') && (
        <div className="card">
          {/* Header with Weight/1RM toggle */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <LineChart className="w-4 h-4 text-white/70" />
              </div>
              Exercise Progress
            </h2>
            <div className="flex gap-1">
              <button
                onClick={() => setExerciseChartType('weight')}
                className={`px-2 py-1 text-xs rounded-md transition-colors ${
                  exerciseChartType === 'weight'
                    ? 'bg-primary/20 text-primary'
                    : 'text-dark-500 hover:text-white'
                }`}
              >
                Weight
              </button>
              <button
                onClick={() => setExerciseChartType('estimated1RM')}
                className={`px-2 py-1 text-xs rounded-md transition-colors ${
                  exerciseChartType === 'estimated1RM'
                    ? 'bg-primary/20 text-primary'
                    : 'text-dark-500 hover:text-white'
                }`}
              >
                1RM
              </button>
            </div>
          </div>

          {/* Exercise selector dropdown */}
          {sortedByFrequency.length > 0 && (
            <button
              onClick={() => setShowExercisePicker(true)}
              className="w-full flex items-center justify-between p-3 mb-4 bg-dark-100 rounded-xl border border-dark-200 hover:border-primary/30 transition-colors"
            >
              <span className="text-white font-medium">
                {selectedExerciseData?.name || 'Select Exercise'}
              </span>
              <ChevronDown size={18} className="text-dark-500" />
            </button>
          )}

          {/* Single Chart */}
          {sortedByFrequency.length > 0 && selectedExercise && filteredChartData.length > 0 ? (
            <ProgressChart
              data={filteredChartData}
              dataKey={exerciseChartType}
              title=""
              unit="{settings?.weightUnit || 'kg'}"
              color={exerciseChartType === 'estimated1RM' ? '#a855f7' : '#5ec8ea'}
            />
          ) : sortedByFrequency.length > 0 && selectedExercise ? (
            <div className="text-center py-12 text-dark-500">
              No data for this exercise yet
            </div>
          ) : (
            <div className="text-center py-8 text-dark-500">
              Complete a workout to see progress
            </div>
          )}
        </div>
        )}

        {/* Exercise Picker Bottom Sheet */}
        {showExercisePicker && (
          <div className="fixed inset-0 z-50">
            <div
              className="absolute inset-0 bg-black/60"
              onClick={() => {
                setShowExercisePicker(false);
                setExerciseSearch('');
              }}
            />
            <div
              className="absolute bottom-0 left-0 right-0 rounded-t-3xl border-t border-white/10"
              style={{
                maxHeight: '70vh',
                paddingBottom: 'env(safe-area-inset-bottom, 0px)',
                background: '#1c1c1e',
              }}
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-dark-300 rounded-full" />
              </div>

              {/* Header */}
              <div className="px-4 pb-3 border-b border-dark-200">
                <h3 className="text-lg font-semibold text-white text-center mb-3">
                  Select Exercise
                </h3>
                {/* Search */}
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" />
                  <input
                    type="text"
                    placeholder="Search exercises..."
                    value={exerciseSearch}
                    onChange={(e) => setExerciseSearch(e.target.value)}
                    className="w-full bg-dark-100 border border-dark-200 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-dark-500 focus:outline-none focus:border-primary/50"
                    autoFocus
                  />
                  {exerciseSearch && (
                    <button
                      onClick={() => setExerciseSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-white"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Exercise List */}
              <div className="overflow-y-auto" style={{ maxHeight: 'calc(70vh - 120px)' }}>
                {filteredExercises.length > 0 ? (
                  <div className="py-2">
                    {filteredExercises.map((exercise) => (
                      <button
                        key={exercise.id}
                        onClick={() => {
                          setSelectedExercise(exercise.id);
                          setShowExercisePicker(false);
                          setExerciseSearch('');
                        }}
                        className={`w-full px-4 py-3 text-left flex items-center justify-between hover:bg-dark-100 transition-colors ${
                          selectedExercise === exercise.id ? 'bg-primary/10' : ''
                        }`}
                      >
                        <div>
                          <p className={`font-medium ${
                            selectedExercise === exercise.id ? 'text-primary' : 'text-white'
                          }`}>
                            {exercise.name}
                          </p>
                          <p className="text-xs text-dark-500 mt-0.5">
                            {exercise.primaryMuscles.join(', ')}
                          </p>
                        </div>
                        {selectedExercise === exercise.id && (
                          <div className="w-2 h-2 rounded-full bg-primary" />
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-dark-500">
                    No exercises found
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 6. Most Improved - NEW */}
        {isCardVisible('most-improved') && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white/70" />
            </div>
            <h3 className="text-lg font-semibold text-white">Most Improved</h3>
            <span className="text-white/40 text-sm ml-auto">{getPeriodLabel(selectedPeriod)}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white/70" />
              </div>
              <div>
                <div className="font-medium text-white">{mostImprovedData.topImproved.name}</div>
                <div className="text-white/50 text-sm">
                  {mostImprovedData.topImproved.from} {settings?.weightUnit || 'kg'} → {mostImprovedData.topImproved.to} {settings?.weightUnit || 'kg'}
                </div>
              </div>
            </div>
            <div className="text-green-400 font-bold text-lg">+{mostImprovedData.topImproved.percent}%</div>
          </div>

          {/* Runner up */}
          <div className="flex items-center justify-between mt-2 px-3 py-2 text-sm text-white/40">
            <span>2. {mostImprovedData.runnerUp.name}</span>
            <span className="text-green-400">+{mostImprovedData.runnerUp.percent}%</span>
          </div>

          {/* Third place */}
          <div className="flex items-center justify-between px-3 py-2 text-sm text-white/40">
            <span>3. {mostImprovedData.thirdPlace.name}</span>
            <span className="text-green-400">+{mostImprovedData.thirdPlace.percent}%</span>
          </div>
        </div>
        )}

        {/* ===== VOLUME SECTION ===== */}
        <SectionLabel>Volume</SectionLabel>

        {/* 7. Total Volume Load */}
        {isCardVisible('total-volume') && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Activity className="w-4 h-4 text-white/70" />
              </div>
              Total Volume Load
            </h2>
            <Info size={16} className="text-white/40" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">
              {formatNumber(periodStats?.totalVolume || 0)}
            </span>
            <span className="text-white/50">{settings?.weightUnit || 'kg'}</span>
          </div>
          {periodStats?.percentChange !== 0 && (
            <div
              className={`stat-change flex items-center gap-1 ${
                (periodStats?.percentChange || 0) >= 0 ? 'positive' : 'negative'
              }`}
            >
              {(periodStats?.percentChange || 0) >= 0 ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              {Math.abs(periodStats?.percentChange || 0)}% vs prior period
            </div>
          )}

          {/* Volume Chart */}
          {volumeByWeek.length > 0 && (
            <div className="mt-4">
              <ProgressChart
                data={volumeByWeek}
                dataKey="volume"
                title=""
                unit={settings?.weightUnit || 'kg'}
              />
            </div>
          )}
        </div>
        )}

        {/* 8. Muscle Group Volume */}
        {isCardVisible('muscle-group-volume') && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-white/70" />
            </div>
            <h2 className="text-lg font-semibold text-white">Muscle Group Volume</h2>
          </div>
          <MuscleGroupChart
            volumeByMuscle={filteredMuscleGroupVolume}
            title=""
            weightUnit={settings?.weightUnit || 'kg'}
          />
        </div>
        )}

        {/* 9. Training Summary */}
        {isCardVisible('training-summary') && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-white/70" />
              </div>
              Training Summary
            </h2>
            <span className="text-sm text-white/50">
              {periodStats?.workoutCount || 0} workouts
            </span>
          </div>

          {/* Weekly Grid */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-white/40 px-2">
              <span className="w-8"></span>
              <span className="w-4 text-center">S</span>
              <span className="w-4 text-center">M</span>
              <span className="w-4 text-center">T</span>
              <span className="w-4 text-center">W</span>
              <span className="w-4 text-center">T</span>
              <span className="w-4 text-center">F</span>
              <span className="w-4 text-center">S</span>
              <span className="flex-1 text-right">load</span>
              <span className="w-12 text-right">Δ</span>
            </div>

            {weeklySummary.slice(-7).map((week) => (
              <div
                key={`${week.year}-${week.weekNum}`}
                className="flex items-center gap-2 py-1 px-2"
              >
                <span className="w-8 text-xs text-white/40">
                  W{week.weekNum.toString().padStart(2, '0')}
                </span>
                {[6, 0, 1, 2, 3, 4, 5].map((dayIndex) => (
                  <div key={dayIndex} className="w-4 flex justify-center">
                    <div
                      className={`activity-dot ${
                        week.days[dayIndex === 6 ? 6 : dayIndex]
                          ? week.volume > 5000
                            ? 'heavy'
                            : week.volume > 2000
                            ? 'medium'
                            : 'light'
                          : 'empty'
                      }`}
                    />
                  </div>
                ))}
                <span className="flex-1 text-right text-sm text-white">
                  {formatNumber(week.volume)}
                </span>
                <span
                  className={`w-12 text-right text-xs ${
                    week.change === null
                      ? 'text-white/40'
                      : week.change >= 0
                      ? 'text-success'
                      : 'text-error'
                  }`}
                >
                  {week.change !== null
                    ? `${week.change >= 0 ? '+' : ''}${week.change}%`
                    : '-'}
                </span>
              </div>
            ))}
          </div>
        </div>
        )}

        {/* ===== HISTORY SECTION ===== */}
        <SectionLabel>History</SectionLabel>

        {/* 10. History - BOTTOM */}
        {isCardVisible('history') && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-white/70" />
              </div>
              History
            </h2>
            {sessions.length > 5 && (
              <button
                onClick={() => setShowAllHistory(true)}
                className="text-sm text-primary font-medium"
              >
                View All
              </button>
            )}
          </div>
          <div className="space-y-2">
            {sessions.slice(0, 5).map((session) => (
              <button
                key={session.id}
                onClick={() => navigate(`/workout/history/${session.id}`)}
                className="w-full list-item-interactive"
              >
                <div className="flex-1">
                  <p className="font-medium text-white text-sm">
                    {session.name}
                  </p>
                  <p className="text-xs text-dark-500">
                    {new Date(session.startTime).toLocaleDateString()} •{' '}
                    {session.exercises.length} exercises
                  </p>
                </div>
                <span className="text-sm text-primary font-medium">
                  {formatNumber(session.totalVolume)} {settings?.weightUnit || 'kg'}
                </span>
                <ChevronRight size={18} className="text-dark-400" />
              </button>
            ))}
          </div>
        </div>
        )}
      </div>

      {/* All History Bottom Sheet */}
      <BottomSheet
        isOpen={showAllHistory}
        onClose={() => setShowAllHistory(false)}
        title="Workout History"
      >
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => {
                navigate(`/workout/history/${session.id}`);
                setShowAllHistory(false);
              }}
              className="w-full list-item-interactive"
            >
              <div className="flex-1">
                <p className="font-medium text-white text-sm">
                  {session.name}
                </p>
                <p className="text-xs text-dark-500">
                  {new Date(session.startTime).toLocaleDateString()} •{' '}
                  {session.exercises.length} exercises
                </p>
              </div>
              <span className="text-sm text-primary font-medium">
                {formatNumber(session.totalVolume)} {settings?.weightUnit || 'kg'}
              </span>
              <ChevronRight size={18} className="text-dark-400" />
            </button>
          ))}
        </div>
      </BottomSheet>


      {/* Profile Sheet */}
      <ProfileSheet isOpen={showProfile} onClose={() => setShowProfile(false)} />

      {/* Card Customizer */}
      {showCustomizer && (
        <CardCustomizer
          cards={progressCards}
          onSave={setProgressCards}
          onClose={() => setShowCustomizer(false)}
          onReset={() => resetToDefaults('progress')}
          title="Customize Progress Cards"
        />
      )}
    </div>
  );
}
