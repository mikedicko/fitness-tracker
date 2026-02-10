import { useParams, useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import {
  ArrowLeft,
  Clock,
  Dumbbell,
  Trophy,
  TrendingUp,
  TrendingDown,
  Calendar,
  BarChart3,
  CheckCircle,
  Flame,
  ChevronRight,
} from 'lucide-react';
import { useWorkoutSessions } from '../hooks/useWorkouts';
import { useExercises } from '../hooks/useExercises';
import { useStats, useUserSettings } from '../hooks/useStats';
import { formatDuration, formatNumber } from '../utils/calculations';

export default function WorkoutHistory() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { sessions } = useWorkoutSessions();
  const { exercises } = useExercises();
  const { stats } = useStats();
  const { settings } = useUserSettings();
  const weightUnit = settings?.weightUnit || 'kg';

  // Helper to get exercise name by ID
  const getExerciseName = (exerciseId: string) => {
    const exercise = exercises.find((e) => e.id === exerciseId);
    return exercise?.name || 'Unknown Exercise';
  };

  const session = useMemo(() => {
    return sessions.find((s) => s.id === id);
  }, [sessions, id]);

  // Calculate 30-day averages for comparison
  const averageStats = useMemo(() => {
    if (!sessions || sessions.length === 0) return null;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentSessions = sessions.filter(
      (s) => new Date(s.startTime) >= thirtyDaysAgo
    );

    if (recentSessions.length === 0) return null;

    const avgVolume =
      recentSessions.reduce((sum, s) => sum + (s.totalVolume || 0), 0) /
      recentSessions.length;
    const avgDuration =
      recentSessions.reduce((sum, s) => sum + (s.duration || 0), 0) /
      recentSessions.length;
    const avgSets =
      recentSessions.reduce((sum, s) => sum + (s.totalSets || 0), 0) /
      recentSessions.length;

    return {
      avgVolume: Math.round(avgVolume),
      avgDuration: Math.round(avgDuration),
      avgSets: Math.round(avgSets),
    };
  }, [sessions]);

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-dark-500 mb-4">Workout not found</p>
          <button onClick={() => navigate(-1)} className="btn-primary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const volumeChange = averageStats
    ? ((session.totalVolume - averageStats.avgVolume) / averageStats.avgVolume) *
      100
    : 0;
  const durationChange = averageStats
    ? (((session.duration || 0) - averageStats.avgDuration) /
        averageStats.avgDuration) *
      100
    : 0;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        }}
      >
        <div className="flex items-center gap-4 px-4 py-3">
          <button onClick={() => navigate(-1)} className="btn-icon-ghost">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="font-semibold text-white">{session.name}</h1>
            <p className="text-xs text-dark-500">
              {new Date(session.startTime).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Spacer for fixed header */}
      <div className="h-16" />

      <div className="px-4 py-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="card text-center">
            <Clock size={18} className="mx-auto text-primary mb-2" />
            <p className="stat-value">
              {session.duration ? formatDuration(session.duration) : '-'}
            </p>
            <p className="text-xs text-dark-500">Duration</p>
          </div>
          <div className="card text-center">
            <Dumbbell size={18} className="mx-auto text-primary mb-2" />
            <p className="stat-value">{session.exercises.length}</p>
            <p className="text-xs text-dark-500">Exercises</p>
          </div>
          <div className="card text-center">
            <CheckCircle size={18} className="mx-auto text-primary mb-2" />
            <p className="stat-value">{session.totalSets}</p>
            <p className="text-xs text-dark-500">Sets</p>
          </div>
        </div>

        {/* Volume Card with Comparison */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <BarChart3 size={18} className="text-primary" />
              Volume Load
            </h2>
            {averageStats && (
              <div
                className={`stat-change flex items-center gap-1 ${
                  volumeChange >= 0 ? 'positive' : 'negative'
                }`}
              >
                {volumeChange >= 0 ? (
                  <TrendingUp size={14} />
                ) : (
                  <TrendingDown size={14} />
                )}
                {Math.abs(Math.round(volumeChange))}% vs 30d avg
              </div>
            )}
          </div>
          <div className="flex items-baseline gap-2">
            <span className="stat-value-lg">
              {formatNumber(session.totalVolume)}
            </span>
            <span className="text-dark-500">{weightUnit}</span>
          </div>
          {averageStats && (
            <p className="text-xs text-dark-500 mt-2">
              30-day average: {formatNumber(averageStats.avgVolume)} {weightUnit}
            </p>
          )}
        </div>

        {/* Personal Records */}
        {session.personalRecords && session.personalRecords.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
              <Trophy size={18} className="text-yellow-500" />
              Personal Records
            </h2>
            <div className="space-y-2">
              {session.personalRecords.map((pr) => (
                <div
                  key={pr.id}
                  className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-500/10 to-transparent rounded-xl border border-yellow-500/20"
                >
                  <div>
                    <p className="font-medium text-white text-sm">
                      {pr.exerciseName}
                    </p>
                    <p className="text-xs text-dark-500">
                      {pr.type === 'weight' && 'Weight PR'}
                      {pr.type === 'reps' && 'Rep PR'}
                      {pr.type === 'estimated1rm' && 'E1RM PR'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="pr-badge">
                      {pr.type === 'weight' && `${pr.value} ${weightUnit}`}
                      {pr.type === 'reps' && `${pr.value} reps`}
                      {pr.type === 'estimated1rm' && `${pr.value} E1RM`}
                    </span>
                    {pr.previousValue && (
                      <p className="text-xs text-dark-500 mt-1">
                        Previous: {pr.previousValue}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Exercises List */}
        <div className="card">
          <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
            <Flame size={18} className="text-primary" />
            Exercises
          </h2>
          <div className="space-y-4">
            {session.exercises.map((exercise, exerciseIndex) => {
              const completedSets = exercise.sets.filter(
                (s) => s.completed && !s.isWarmup
              );
              const exerciseVolume = completedSets.reduce(
                (sum, set) =>
                  sum + (set.actualWeight || 0) * (set.actualReps || 0),
                0
              );
              const maxWeight = Math.max(
                ...completedSets.map((s) => s.actualWeight || 0)
              );

              return (
                <div
                  key={exercise.id}
                  className="border-b border-dark-100 last:border-0 pb-4 last:pb-0"
                >
                  <button
                    onClick={() => navigate(`/exercise/${exercise.exerciseId}`)}
                    className="w-full flex items-center justify-between mb-3 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-medium">
                        {exerciseIndex + 1}
                      </span>
                      <div>
                        <p className="font-medium text-white">
                          {getExerciseName(exercise.exerciseId)}
                        </p>
                        <p className="text-xs text-dark-500">
                          {completedSets.length} sets
                          {maxWeight > 0 && ` • Max: ${maxWeight} ${weightUnit}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-primary font-medium">
                        {formatNumber(exerciseVolume)} {weightUnit}
                      </span>
                      <ChevronRight size={16} className="text-dark-400" />
                    </div>
                  </button>

                  {/* Sets Table */}
                  <div className="bg-dark-50 rounded-xl overflow-hidden">
                    <div className="grid grid-cols-4 gap-2 px-3 py-2 text-xs text-dark-500 border-b border-dark-100">
                      <span>SET</span>
                      <span className="text-center">WEIGHT</span>
                      <span className="text-center">REPS</span>
                      <span className="text-right">VOL</span>
                    </div>
                    {exercise.sets.map((set) => {
                      const setVolume =
                        (set.actualWeight || 0) * (set.actualReps || 0);
                      return (
                        <div
                          key={set.id}
                          className={`grid grid-cols-4 gap-2 px-3 py-2 text-sm ${
                            set.isWarmup
                              ? 'text-dark-500'
                              : set.completed
                              ? 'text-white'
                              : 'text-dark-400'
                          }`}
                        >
                          <span>
                            {set.isWarmup ? 'W' : set.setNumber}
                            {set.isFailure && (
                              <span className="text-error ml-1">F</span>
                            )}
                          </span>
                          <span className="text-center">
                            {set.actualWeight || '-'}
                          </span>
                          <span className="text-center">
                            {set.actualReps || '-'}
                          </span>
                          <span className="text-right">
                            {set.completed ? formatNumber(setVolume) : '-'}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {exercise.notes && (
                    <p className="text-xs text-dark-500 mt-2 italic">
                      {exercise.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Workout Notes */}
        {session.notes && (
          <div className="card">
            <h2 className="font-semibold text-white mb-4">Notes</h2>
            <p className="text-sm text-dark-400">{session.notes}</p>
          </div>
        )}

        {/* Rating */}
        {session.rating && (
          <div className="card">
            <h2 className="font-semibold text-white mb-4">Workout Rating</h2>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <div
                  key={star}
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    star <= session.rating!
                      ? 'bg-primary text-white'
                      : 'bg-dark-100 text-dark-500'
                  }`}
                >
                  {star}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timestamp Info */}
        <div className="text-center text-xs text-dark-500 space-y-1">
          <p className="flex items-center justify-center gap-2">
            <Calendar size={12} />
            Started:{' '}
            {new Date(session.startTime).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
            })}
          </p>
          {session.endTime && (
            <p>
              Finished:{' '}
              {new Date(session.endTime).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
