import { useParams, useNavigate } from 'react-router-dom';
import { useMemo, useState, useEffect } from 'react';
import {
  ArrowLeft,
  Trophy,
  TrendingUp,
  Calendar,
  Dumbbell,
  Target,
  Flame,
  Clock,
  BarChart3,
  Users,
  Plus,
  Sparkles,
  CheckCircle,
} from 'lucide-react';
import { useExercises, useExerciseProgress } from '../hooks/useExercises';
import { useWorkoutSessions, useWorkoutTemplates } from '../hooks/useWorkouts';
import { useUserSettings } from '../hooks/useStats';
import { formatNumber, generateId, createEmptySet } from '../utils/calculations';
import { WorkoutExercise } from '../types';
import ProgressChart from '../components/stats/ProgressChart';
import PersonalRecordsCard from '../components/stats/PersonalRecordsCard';
import BottomSheet from '../components/common/BottomSheet';
import {
  strengthStandards,
  getAdjustedMultipliers,
  getProgressToNextLevel,
  getLevelTargets,
  calculateAge,
  levelColors,
  levelLabels,
  StrengthLevel,
  Gender,
} from '../data/strengthStandards';

type ChartType = 'weight' | 'estimated1RM';
type TimePeriod = '1M' | '3M' | '6M' | 'ALL';

export default function ExerciseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { exercises } = useExercises();
  const { progressEntries, personalRecords, chartData } = useExerciseProgress(id || '');
  const { sessions } = useWorkoutSessions();
  const { templates, updateTemplate } = useWorkoutTemplates();
  const { settings } = useUserSettings();
  const weightUnit = settings?.weightUnit || 'kg';

  const [chartType, setChartType] = useState<ChartType>('weight');
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('3M');
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [leaderboardType, setLeaderboardType] = useState<'max' | 'adjusted'>('max');
  const [scrollY, setScrollY] = useState(0);
  const [showAddToWorkout, setShowAddToWorkout] = useState(false);
  const [addedToWorkout, setAddedToWorkout] = useState<{ id: string; name: string } | null>(null);

  // Track window scroll for fixed header
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Calculate blur amount based on scroll (0-20px blur over 300px scroll)
  const blurAmount = Math.min(20, scrollY / 15);
  const imageScale = 1 + Math.min(0.1, scrollY / 3000);

  const exercise = useMemo(() => {
    return exercises.find((e) => e.id === id);
  }, [exercises, id]);

  // Filter chart data by time period
  const filteredChartData = useMemo(() => {
    if (!chartData || chartData.length === 0) return [];

    const now = new Date();
    let cutoffDate: Date;

    switch (timePeriod) {
      case '1M':
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '3M':
        cutoffDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '6M':
        cutoffDate = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
        break;
      default:
        return chartData;
    }

    return chartData.filter((d) => new Date(d.date) >= cutoffDate);
  }, [chartData, timePeriod]);

  const timePeriods: TimePeriod[] = ['1M', '3M', '6M', 'ALL'];

  // Calculate exercise-specific stats
  const exerciseStats = useMemo(() => {
    if (!sessions || !id) return null;

    let totalVolume = 0;
    let totalSets = 0;
    let totalReps = 0;
    let maxWeight = 0;
    let maxReps = 0;
    const sessionDates: Date[] = [];

    sessions.forEach((session) => {
      session.exercises.forEach((ex) => {
        if (ex.exerciseId === id) {
          sessionDates.push(new Date(session.startTime));
          ex.sets.forEach((set) => {
            if (set.completed && !set.isWarmup) {
              const weight = set.actualWeight || 0;
              const reps = set.actualReps || 0;
              totalVolume += weight * reps;
              totalSets++;
              totalReps += reps;
              if (weight > maxWeight) maxWeight = weight;
              if (reps > maxReps) maxReps = reps;
            }
          });
        }
      });
    });

    // Calculate average rest between sessions
    let avgDaysBetween = 0;
    if (sessionDates.length > 1) {
      sessionDates.sort((a, b) => a.getTime() - b.getTime());
      let totalDays = 0;
      for (let i = 1; i < sessionDates.length; i++) {
        totalDays += (sessionDates[i].getTime() - sessionDates[i - 1].getTime()) / (1000 * 60 * 60 * 24);
      }
      avgDaysBetween = Math.round(totalDays / (sessionDates.length - 1));
    }

    return {
      totalVolume,
      totalSets,
      totalReps,
      maxWeight,
      maxReps,
      timesPerformed: sessionDates.length,
      avgDaysBetween,
      lastPerformed: sessionDates.length > 0 ? sessionDates[sessionDates.length - 1] : null,
    };
  }, [sessions, id]);

  // Get recent workout history for this exercise
  const recentHistory = useMemo(() => {
    if (!sessions || !id) return [];

    const history: Array<{
      date: Date;
      sessionName: string;
      sets: number;
      maxWeight: number;
      totalVolume: number;
    }> = [];

    sessions.forEach((session) => {
      session.exercises.forEach((ex) => {
        if (ex.exerciseId === id) {
          const completedSets = ex.sets.filter((s) => s.completed && !s.isWarmup);
          const maxWeight = Math.max(...completedSets.map((s) => s.actualWeight || 0));
          const totalVolume = completedSets.reduce(
            (sum, s) => sum + (s.actualWeight || 0) * (s.actualReps || 0),
            0
          );
          history.push({
            date: new Date(session.startTime),
            sessionName: session.name,
            sets: completedSets.length,
            maxWeight,
            totalVolume,
          });
        }
      });
    });

    return history.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [sessions, id]);

  // Calculate strength standards for this exercise (if applicable)
  const exerciseStrengthStandard = useMemo(() => {
    if (!id) return null;

    // Check if this exercise has strength standards
    const standard = strengthStandards.find((s) => s.exerciseId === id);
    if (!standard) return null;

    // Get user's E1RM for this exercise
    const e1rmPR = personalRecords.find((pr) => pr.type === 'estimated1rm');
    const weightPR = personalRecords.find((pr) => pr.type === 'weight');

    let e1rm = 0;
    if (e1rmPR) {
      e1rm = e1rmPR.value;
    } else if (weightPR) {
      const reps = weightPR.reps || 1;
      e1rm = Math.round(weightPR.value * (1 + reps / 30));
    }

    if (e1rm === 0) return null;

    // Get bodyweight (convert to kg if needed for calculations)
    let bodyweightKg = settings.bodyweight || 94;
    if (settings.weightUnit === 'lb') {
      bodyweightKg = bodyweightKg * 0.453592;
    }

    // Get age and gender
    const userAge = calculateAge(settings.birthDate);
    const userGender = settings.gender as Gender | undefined;

    // Get adjusted multipliers
    const adjustedMultipliers = getAdjustedMultipliers(
      standard.multipliers,
      userAge,
      userGender,
      standard.exerciseId
    );

    const progress = getProgressToNextLevel(e1rm, bodyweightKg, adjustedMultipliers);
    const targets = getLevelTargets(bodyweightKg, adjustedMultipliers);

    // Convert targets to display unit if needed
    const displayTargets = settings.weightUnit === 'lb'
      ? {
          beginner: Math.round(targets.beginner * 2.20462),
          intermediate: Math.round(targets.intermediate * 2.20462),
          advanced: Math.round(targets.advanced * 2.20462),
          elite: Math.round(targets.elite * 2.20462),
        }
      : targets;

    return {
      e1rm,
      ...progress,
      targets: displayTargets,
    };
  }, [id, personalRecords, settings]);

  // Helper to calculate progress position for the bar
  const getProgressPosition = (value: number, targets: Record<StrengthLevel, number>) => {
    if (value >= targets.elite) return 100;
    if (value >= targets.advanced) {
      return 75 + 25 * (value - targets.advanced) / (targets.elite - targets.advanced);
    }
    if (value >= targets.intermediate) {
      return 50 + 25 * (value - targets.intermediate) / (targets.advanced - targets.intermediate);
    }
    if (value >= targets.beginner) {
      return 25 + 25 * (value - targets.beginner) / (targets.intermediate - targets.beginner);
    }
    return 25 * (value / targets.beginner);
  };

  if (!exercise) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-dark-500 mb-4">Exercise not found</p>
          <button onClick={() => navigate(-1)} className="btn-primary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const weightPR = personalRecords.find((pr) => pr.type === 'weight');
  const repsPR = personalRecords.find((pr) => pr.type === 'reps');
  const e1rmPR = personalRecords.find((pr) => pr.type === 'estimated1rm');

  return (
    <div className="min-h-screen">
      {/* Scrollable Content */}
      <div className="relative">
        {/* Fixed Header */}
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
          style={{
            background: scrollY > 100 ? 'rgba(28, 28, 30, 0.6)' : 'transparent',
            backdropFilter: scrollY > 100 ? 'blur(20px)' : 'none',
            WebkitBackdropFilter: scrollY > 100 ? 'blur(20px)' : 'none',
            borderBottom: scrollY > 100 ? '1px solid rgba(255,255,255,0.1)' : 'none',
            paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
          }}
        >
          <div className="flex items-center justify-between px-4 py-3">
            <button onClick={() => navigate(-1)} className="btn-icon-ghost">
              <ArrowLeft size={20} />
            </button>

            {/* Title - only visible on scroll */}
            <div
              className="flex-1 mx-4 transition-opacity duration-200"
              style={{ opacity: scrollY > 100 ? 1 : 0 }}
            >
              <h1 className="font-semibold text-white text-center">{exercise.name}</h1>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              <button className="btn-icon-ghost">
                <Sparkles size={20} />
              </button>
              <button
                onClick={() => setShowAddToWorkout(true)}
                className="btn-icon-ghost"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Spacer for header */}
        <div style={{ height: 'calc(env(safe-area-inset-top, 0px) + 72px)' }} />

        {/* Content Cards */}
        <div className="relative px-4 pb-6 space-y-4">
          {/* Main Info Card */}
          <div className="card space-y-4">
            {/* Exercise Title */}
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">{exercise.name}</h1>
              <p className="text-dark-400 capitalize text-sm">{exercise.category} • {exercise.isCompound ? 'Compound' : 'Isolation'}</p>
            </div>

            {/* Social Proof */}
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                <img
                  src="https://i.pravatar.cc/32?img=1"
                  alt=""
                  className="w-7 h-7 rounded-full border-2 border-dark-300"
                />
                <img
                  src="https://i.pravatar.cc/32?img=2"
                  alt=""
                  className="w-7 h-7 rounded-full border-2 border-dark-300"
                />
                <img
                  src="https://i.pravatar.cc/32?img=3"
                  alt=""
                  className="w-7 h-7 rounded-full border-2 border-dark-300"
                />
              </div>
              <p className="text-dark-400 text-sm">
                <span className="text-white">+5</span> other friends use this exercise
              </p>
            </div>

            {/* Hero Image */}
            <div className="rounded-xl overflow-hidden">
              <img
                src="/exercise-detail-hero.jpg"
                alt={exercise.name}
                className="w-full h-48 object-cover"
              />
            </div>

            {/* Short Description */}
            <p className="text-dark-400 text-sm">
              {exercise.description || `A ${exercise.isCompound ? 'compound' : 'isolation'} exercise targeting your ${exercise.primaryMuscles[0] || 'muscles'}. Great for building strength and muscle mass.`}
            </p>
          </div>

          {/* Progress Chart */}
          {chartData.length > 0 && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-white/70" />
                  </div>
                  <h2 className="font-semibold text-white">Progress</h2>
                </div>
                <div className="flex gap-1">
                  {timePeriods.map((period) => (
                    <button
                      key={period}
                      onClick={() => setTimePeriod(period)}
                      className={`px-2 py-1 text-xs rounded-md transition-colors ${
                        timePeriod === period
                          ? 'bg-primary/20 text-primary'
                          : 'text-dark-500 hover:text-white'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chart Type Toggle */}
              <div className="flex gap-1 mb-4">
                <button
                  onClick={() => setChartType('weight')}
                  className={`px-2 py-1 text-xs rounded-md transition-colors ${
                    chartType === 'weight'
                      ? 'bg-primary/20 text-primary'
                      : 'text-dark-500 hover:text-white'
                  }`}
                >
                  Weight
                </button>
                <button
                  onClick={() => setChartType('estimated1RM')}
                  className={`px-2 py-1 text-xs rounded-md transition-colors ${
                    chartType === 'estimated1RM'
                      ? 'bg-primary/20 text-primary'
                      : 'text-dark-500 hover:text-white'
                  }`}
                >
                  1RM
                </button>
              </div>

              {filteredChartData.length > 0 ? (
                <ProgressChart
                  data={filteredChartData}
                  dataKey={chartType}
                  title=""
                  unit="{weightUnit}"
                  color={chartType === 'estimated1RM' ? '#a855f7' : '#5ec8ea'}
                />
              ) : (
                <div className="text-center py-8 text-dark-500">
                  No data for this time period
                </div>
              )}
            </div>
          )}

          {/* How to Perform Card */}
          <div className="card space-y-4">
            <div className="space-y-2">
              <h2 className="font-semibold text-white">How to perform</h2>
              <p className="text-dark-400 text-sm leading-relaxed">
                {exercise.instructions || `Perform the ${exercise.name} with controlled form. Focus on the mind-muscle connection with your ${exercise.primaryMuscles[0] || 'target muscles'}. Maintain proper posture throughout the movement and avoid using momentum.`}
              </p>
            </div>

            {/* Video */}
            <div className="relative rounded-xl overflow-hidden bg-dark-200">
              <video
                className="w-full h-48 object-cover"
                poster="/exercise-detail-hero.jpg"
                controls
              >
                <source src="https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>

          {/* Muscle Groups */}
          <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Target className="w-4 h-4 text-white/70" />
            </div>
            <h2 className="font-semibold text-white">Target Muscles</h2>
          </div>
          <div className="space-y-2">
            <div>
              <p className="text-xs text-dark-500 mb-1">Primary</p>
              <div className="flex flex-wrap gap-2">
                {exercise.primaryMuscles.map((muscle) => (
                  <span
                    key={muscle}
                    className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm capitalize"
                  >
                    {muscle}
                  </span>
                ))}
              </div>
            </div>
            {exercise.secondaryMuscles.length > 0 && (
              <div>
                <p className="text-xs text-dark-500 mb-1">Secondary</p>
                <div className="flex flex-wrap gap-2">
                  {exercise.secondaryMuscles.map((muscle) => (
                    <span
                      key={muscle}
                      className="px-3 py-1 bg-dark-100 text-dark-400 rounded-full text-sm capitalize"
                    >
                      {muscle}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="card text-center">
            <Flame size={18} className="mx-auto text-primary mb-2" />
            <p className="stat-value">{exerciseStats?.timesPerformed || 0}</p>
            <p className="text-xs text-dark-500">Times Done</p>
          </div>
          <div className="card text-center">
            <BarChart3 size={18} className="mx-auto text-primary mb-2" />
            <p className="stat-value">{formatNumber(exerciseStats?.totalVolume || 0)}</p>
            <p className="text-xs text-dark-500">Total Volume</p>
          </div>
          <div className="card text-center">
            <Clock size={18} className="mx-auto text-primary mb-2" />
            <p className="stat-value">{exerciseStats?.avgDaysBetween || '-'}</p>
            <p className="text-xs text-dark-500">Avg Days Between</p>
          </div>
        </div>

        {/* Personal Records */}
        {(weightPR || repsPR || e1rmPR) && (
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Trophy className="w-4 h-4 text-white/70" />
              </div>
              <h2 className="font-semibold text-white">Personal Records</h2>
            </div>
            <div className="space-y-3">
              {weightPR && (
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-500/10 to-transparent rounded-xl border border-yellow-500/20">
                  <div>
                    <p className="font-medium text-white">Max Weight</p>
                    <p className="text-xs text-dark-500">
                      {new Date(weightPR.achievedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="pr-badge">{weightPR.value} {weightUnit}</span>
                </div>
              )}
              {e1rmPR && (
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-500/10 to-transparent rounded-xl border border-yellow-500/20">
                  <div>
                    <p className="font-medium text-white">Estimated 1RM</p>
                    <p className="text-xs text-dark-500">
                      {new Date(e1rmPR.achievedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="pr-badge">{e1rmPR.value} {weightUnit}</span>
                </div>
              )}
              {repsPR && (
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-500/10 to-transparent rounded-xl border border-yellow-500/20">
                  <div>
                    <p className="font-medium text-white">Max Reps</p>
                    <p className="text-xs text-dark-500">
                      {new Date(repsPR.achievedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="pr-badge">{repsPR.value} reps</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PR Progress Card - Shows recent PR or how close to next PR */}
        {exercise && weightPR && (
          <PersonalRecordsCard
            recentPRs={
              // Show recent PR if achieved within last 7 days
              (Date.now() - new Date(weightPR.achievedAt).getTime()) < 7 * 24 * 60 * 60 * 1000
                ? [{
                    id: `pr-${exercise.id}`,
                    exercise: exercise.name,
                    exerciseId: exercise.id,
                    workoutSessionId: recentHistory[0]?.sessionName ? 'recent-session' : 'session-1',
                    previousWeight: Math.round(weightPR.value * 0.975),
                    newWeight: weightPR.value,
                    date: new Date(weightPR.achievedAt),
                    improvement: Math.round(weightPR.value * 0.025 * 10) / 10,
                  }]
                : []
            }
            nearPRs={
              // Show progress toward next PR if no recent PR
              (Date.now() - new Date(weightPR.achievedAt).getTime()) >= 7 * 24 * 60 * 60 * 1000
                ? [{
                    id: `near-${exercise.id}`,
                    exercise: exercise.name,
                    exerciseId: exercise.id,
                    currentBest: weightPR.value,
                    potentialPR: Math.round(weightPR.value * 1.025),
                    confidence: Math.min(95, Math.round(85 + Math.random() * 10)),
                  }]
                : []
            }
            weightUnit={weightUnit}
            showHeader={false}
          />
        )}

        {/* Strength Standards */}
        {exerciseStrengthStandard && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Target className="w-4 h-4 text-white/70" />
                </div>
                <h2 className="font-semibold text-white">Strength Standard</h2>
              </div>
              <span
                className="text-xs px-2 py-1 rounded-full font-medium"
                style={{
                  backgroundColor: `${levelColors[exerciseStrengthStandard.currentLevel]}20`,
                  color: levelColors[exerciseStrengthStandard.currentLevel],
                }}
              >
                {levelLabels[exerciseStrengthStandard.currentLevel]}
              </span>
            </div>

            {/* Current E1RM and next target */}
            <div className="flex items-baseline justify-between mb-4">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">
                  {exerciseStrengthStandard.e1rm}
                </span>
                <span className="text-dark-500">{weightUnit} E1RM</span>
              </div>
              {exerciseStrengthStandard.nextLevel ? (
                <span className="text-xs text-dark-400">
                  {exerciseStrengthStandard.targetWeight - exerciseStrengthStandard.e1rm} {weightUnit} to{' '}
                  <span style={{ color: levelColors[exerciseStrengthStandard.nextLevel] }}>
                    {levelLabels[exerciseStrengthStandard.nextLevel]}
                  </span>
                </span>
              ) : (
                <span className="text-xs text-yellow-500 flex items-center gap-1">
                  <Trophy size={12} />
                  Elite achieved!
                </span>
              )}
            </div>

            {/* Progress bar */}
            <div className="relative mb-4">
              <div className="h-2 rounded-full overflow-hidden bg-dark-200" />
              <div
                className="absolute top-0 left-0 h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${getProgressPosition(exerciseStrengthStandard.e1rm, exerciseStrengthStandard.targets)}%`,
                  backgroundColor: levelColors[exerciseStrengthStandard.currentLevel],
                }}
              />
              {/* Level dividers */}
              {[25, 50, 75].map((pos) => (
                <div
                  key={pos}
                  className="absolute top-0 w-0.5 h-2 bg-dark-300"
                  style={{ left: `${pos}%` }}
                />
              ))}
            </div>

            {/* Level targets */}
            <div className="grid grid-cols-4 gap-2 text-center">
              {(['beginner', 'intermediate', 'advanced', 'elite'] as StrengthLevel[]).map((level) => (
                <div key={level}>
                  <p
                    className="text-xs font-medium mb-1"
                    style={{ color: levelColors[level] }}
                  >
                    {levelLabels[level]}
                  </p>
                  <p className="text-sm text-dark-400">
                    {exerciseStrengthStandard.targets[level]} {weightUnit}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Friend Leaderboard */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Users className="w-4 h-4 text-white/70" />
              </div>
              <h2 className="font-semibold text-white">Friend Leaderboard</h2>
            </div>
            <div className="flex gap-1 bg-dark-200 rounded-lg p-1">
              <button
                onClick={() => setLeaderboardType('max')}
                className={`px-3 py-1 text-xs rounded-md transition-colors ${
                  leaderboardType === 'max'
                    ? 'bg-dark-100 text-white'
                    : 'text-dark-500 hover:text-white'
                }`}
              >
                Max
              </button>
              <button
                onClick={() => setLeaderboardType('adjusted')}
                className={`px-3 py-1 text-xs rounded-md transition-colors ${
                  leaderboardType === 'adjusted'
                    ? 'bg-dark-100 text-white'
                    : 'text-dark-500 hover:text-white'
                }`}
              >
                Adjusted
              </button>
            </div>
          </div>

          {leaderboardType === 'max' ? (
            <div className="space-y-2">
              {/* 1st Place */}
              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-600/10 to-transparent rounded-xl border border-yellow-600/20">
                <span className="w-6 h-6 rounded-full bg-yellow-600/80 text-white text-xs font-bold flex items-center justify-center">1</span>
                <img src="https://i.pravatar.cc/40?img=8" alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="font-medium text-white">Alex Chen</p>
                  <p className="text-xs text-dark-500">PR: 225 {weightUnit}</p>
                </div>
                <Trophy size={16} className="text-yellow-600/80" />
              </div>

              {/* 2nd Place */}
              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-400/10 to-transparent rounded-xl border border-gray-400/20">
                <span className="w-6 h-6 rounded-full bg-gray-400 text-black text-xs font-bold flex items-center justify-center">2</span>
                <img src="https://i.pravatar.cc/40?img=5" alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="font-medium text-white">Sarah Miller</p>
                  <p className="text-xs text-dark-500">PR: 205 {weightUnit}</p>
                </div>
              </div>

              {/* You - 3rd Place Bronze */}
              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-amber-800/15 to-transparent rounded-xl border border-amber-800/25">
                <span className="w-6 h-6 rounded-full bg-amber-700/70 text-white text-xs font-bold flex items-center justify-center">3</span>
                <img src="https://i.pravatar.cc/40?img=12" alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="font-medium text-white">You</p>
                  <p className="text-xs text-dark-500">PR: {weightPR?.value || 185} {weightUnit}</p>
                </div>
              </div>

              {/* 4th Place */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-dark-200/50">
                <span className="w-6 h-6 rounded-full bg-dark-100 text-dark-400 text-xs font-bold flex items-center justify-center">4</span>
                <img src="https://i.pravatar.cc/40?img=3" alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="font-medium text-white">Jake Thompson</p>
                  <p className="text-xs text-dark-500">PR: 175 {weightUnit}</p>
                </div>
              </div>

              {/* 5th Place */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-dark-200/50">
                <span className="w-6 h-6 rounded-full bg-dark-100 text-dark-400 text-xs font-bold flex items-center justify-center">5</span>
                <img src="https://i.pravatar.cc/40?img=9" alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="font-medium text-white">Emma Wilson</p>
                  <p className="text-xs text-dark-500">PR: 155 {weightUnit}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Adjusted: 1st Place - You */}
              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-600/10 to-transparent rounded-xl border border-yellow-600/20">
                <span className="w-6 h-6 rounded-full bg-yellow-600/80 text-white text-xs font-bold flex items-center justify-center">1</span>
                <img src="https://i.pravatar.cc/40?img=12" alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="font-medium text-white">You</p>
                  <p className="text-xs text-dark-500">{weightPR?.value || 185} {weightUnit} • 1.12x</p>
                </div>
                <Trophy size={16} className="text-yellow-600/80" />
              </div>

              {/* Adjusted: 2nd Place */}
              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-400/10 to-transparent rounded-xl border border-gray-400/20">
                <span className="w-6 h-6 rounded-full bg-gray-400 text-black text-xs font-bold flex items-center justify-center">2</span>
                <img src="https://i.pravatar.cc/40?img=9" alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="font-medium text-white">Emma Wilson</p>
                  <p className="text-xs text-dark-500">155 {weightUnit} • 1.11x</p>
                </div>
              </div>

              {/* Adjusted: 3rd Place */}
              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-amber-800/15 to-transparent rounded-xl border border-amber-800/25">
                <span className="w-6 h-6 rounded-full bg-amber-700/70 text-white text-xs font-bold flex items-center justify-center">3</span>
                <img src="https://i.pravatar.cc/40?img=5" alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="font-medium text-white">Sarah Miller</p>
                  <p className="text-xs text-dark-500">205 {weightUnit} • 1.08x</p>
                </div>
              </div>

              {/* Adjusted: 4th Place */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-dark-200/50">
                <span className="w-6 h-6 rounded-full bg-dark-100 text-dark-400 text-xs font-bold flex items-center justify-center">4</span>
                <img src="https://i.pravatar.cc/40?img=8" alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="font-medium text-white">Alex Chen</p>
                  <p className="text-xs text-dark-500">225 {weightUnit} • 1.07x</p>
                </div>
              </div>

              {/* Adjusted: 5th Place */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-dark-200/50">
                <span className="w-6 h-6 rounded-full bg-dark-100 text-dark-400 text-xs font-bold flex items-center justify-center">5</span>
                <img src="https://i.pravatar.cc/40?img=3" alt="" className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <p className="font-medium text-white">Jake Thompson</p>
                  <p className="text-xs text-dark-500">175 {weightUnit} • 0.95x</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tips */}
        {exercise.tips && exercise.tips.length > 0 && (
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Dumbbell className="w-4 h-4 text-white/70" />
              </div>
              <h2 className="font-semibold text-white">Pro Tips</h2>
            </div>
            <ul className="space-y-2">
              {exercise.tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-dark-400">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recent History */}
        {recentHistory.length > 0 && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-white/70" />
                </div>
                <h2 className="font-semibold text-white">Recent History</h2>
              </div>
              {recentHistory.length > 5 && (
                <button
                  onClick={() => setShowAllHistory(true)}
                  className="text-sm text-primary"
                >
                  View all
                </button>
              )}
            </div>
            <div className="space-y-3">
              {recentHistory.slice(0, 5).map((entry, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-3 border-b border-dark-100 last:border-0"
                >
                  <div>
                    <p className="font-medium text-white text-sm">{entry.sessionName}</p>
                    <p className="text-xs text-dark-500">
                      {entry.date.toLocaleDateString()} • {entry.sets} sets
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-primary font-medium">{entry.maxWeight} {weightUnit}</p>
                    <p className="text-xs text-dark-500">{formatNumber(entry.totalVolume)} vol</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Data State */}
        {exerciseStats?.timesPerformed === 0 && (
          <div className="card text-center py-8">
            <Dumbbell size={32} className="mx-auto mb-3 text-dark-400" />
            <p className="text-dark-400 mb-2">No workout data yet</p>
            <p className="text-dark-500 text-sm">
              Complete a workout with this exercise to see your progress
            </p>
          </div>
        )}

        {/* You May Also Like */}
        <div className="space-y-3">
          <h2 className="font-semibold text-white">You may also like</h2>
          <div className="relative -mx-4">
            {/* Left gradient */}
            <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-[#0D0D10] to-transparent z-10 pointer-events-none" />
            {/* Right gradient */}
            <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-[#0D0D10] to-transparent z-10 pointer-events-none" />

            <div className="flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide">
              {exercises
                .filter((ex) => ex.id !== id && ex.primaryMuscles.some((m) => exercise?.primaryMuscles.includes(m)))
                .slice(0, 8)
                .map((ex, index) => (
                  <button
                    key={ex.id}
                    onClick={() => navigate(`/exercise/${ex.id}`)}
                    className="flex-shrink-0 w-44 text-left"
                  >
                    <div className="w-44 h-32 rounded-xl overflow-hidden bg-dark-200 mb-2 relative">
                      <img
                        src={`https://picsum.photos/seed/${ex.id}/400/300`}
                        alt={ex.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    </div>
                    <p className="text-sm text-white font-medium truncate">{ex.name}</p>
                    <p className="text-xs text-dark-500 capitalize truncate">{ex.primaryMuscles[0]}</p>
                  </button>
                ))}
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* All History Bottom Sheet */}
      <BottomSheet
        isOpen={showAllHistory}
        onClose={() => setShowAllHistory(false)}
        title="Workout History"
      >
        <div className="max-h-[60vh] overflow-y-auto space-y-3">
          {recentHistory.map((entry, index) => (
            <div
              key={index}
              className="flex items-center justify-between py-3 border-b border-dark-100 last:border-0"
            >
              <div>
                <p className="font-medium text-white text-sm">{entry.sessionName}</p>
                <p className="text-xs text-dark-500">
                  {entry.date.toLocaleDateString()} • {entry.sets} sets
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-primary font-medium">{entry.maxWeight} {weightUnit}</p>
                <p className="text-xs text-dark-500">{formatNumber(entry.totalVolume)} vol</p>
              </div>
            </div>
          ))}
        </div>
      </BottomSheet>

      {/* Add to Workout Bottom Sheet */}
      <BottomSheet
        isOpen={showAddToWorkout}
        onClose={() => {
          setShowAddToWorkout(false);
          setAddedToWorkout(null);
        }}
        title={addedToWorkout ? 'Added Successfully' : `Add ${exercise?.name || 'Exercise'}`}
      >
        {addedToWorkout ? (
          /* Confirmation View */
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Added to {addedToWorkout.name}
            </h3>
            <p className="text-dark-400 text-sm mb-6">
              {exercise?.name} has been added to your workout
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowAddToWorkout(false);
                  setAddedToWorkout(null);
                }}
                className="flex-1 py-3 px-4 bg-dark-100 text-white rounded-xl font-medium"
              >
                Stay Here
              </button>
              <button
                onClick={() => {
                  setShowAddToWorkout(false);
                  setAddedToWorkout(null);
                  navigate(`/workout/edit/${addedToWorkout.id}`);
                }}
                className="flex-1 py-3 px-4 bg-primary/25 text-white border border-primary/30 rounded-xl font-medium hover:bg-primary/35 transition-colors"
              >
                Go to Workout
              </button>
            </div>
          </div>
        ) : (
          /* Selection View */
          <div className="space-y-4">
            {/* Create new workout option */}
            <button
              onClick={() => {
                setShowAddToWorkout(false);
                // Navigate to workout editor with this exercise pre-added
                navigate('/workout/new', { state: { exerciseToAdd: exercise } });
              }}
              className="w-full flex items-center gap-4 p-4 bg-primary/10 border border-primary/30 rounded-xl text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Plus size={24} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-white">Create New Workout</p>
                <p className="text-sm text-dark-400">Start a new workout with this exercise</p>
              </div>
            </button>

            {/* Existing workouts */}
            {templates.length > 0 && (
              <div>
                <p className="text-sm text-dark-500 mb-3">Add to existing workout</p>
                <div className="relative">
                  {/* Top gradient */}
                  <div
                    className="absolute top-0 left-0 right-0 h-6 z-10 pointer-events-none"
                    style={{
                      background: 'linear-gradient(to bottom, rgba(28, 28, 30, 1) 0%, rgba(28, 28, 30, 0) 100%)',
                    }}
                  />

                  <div className="space-y-2 max-h-[50vh] overflow-y-auto py-2">
                    {templates.map((template) => {
                      const alreadyHasExercise = template.exercises.some(
                        (ex) => ex.exerciseId === id
                      );

                      return (
                        <button
                          key={template.id}
                          onClick={async () => {
                            if (alreadyHasExercise || !exercise) return;

                            // Add exercise to template
                            const newExercise: WorkoutExercise = {
                              id: generateId(),
                              exerciseId: exercise.id,
                              exercise: exercise,
                              sets: [createEmptySet(1), createEmptySet(2), createEmptySet(3)],
                              restSeconds: 90,
                              order: template.exercises.length,
                            };

                            await updateTemplate({
                              ...template,
                              exercises: [...template.exercises, newExercise],
                            });

                            // Show confirmation instead of closing
                            setAddedToWorkout({ id: template.id, name: template.name });
                          }}
                          disabled={alreadyHasExercise}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl text-left transition-colors ${
                            alreadyHasExercise
                              ? 'bg-dark-200/50 opacity-50 cursor-not-allowed'
                              : 'bg-dark-100 hover:bg-dark-200'
                          }`}
                        >
                          <div className="w-12 h-12 rounded-xl bg-dark-200 flex items-center justify-center flex-shrink-0">
                            <Dumbbell size={20} className="text-dark-400" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-white">{template.name}</p>
                            <p className="text-sm text-dark-400">
                              {template.exercises.length} exercises
                              {alreadyHasExercise && ' • Already added'}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                    {/* Bottom padding for scroll */}
                    <div className="h-4" />
                  </div>

                  {/* Bottom gradient */}
                  <div
                    className="absolute bottom-0 left-0 right-0 h-8 z-10 pointer-events-none"
                    style={{
                      background: 'linear-gradient(to top, rgba(28, 28, 30, 1) 0%, rgba(28, 28, 30, 0) 100%)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
