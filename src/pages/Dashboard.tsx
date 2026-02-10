import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  Dumbbell,
  TrendingUp,
  Award,
  Calendar,
  Flame,
  Target,
  Zap,
} from 'lucide-react';
import { useStats, useUserSettings } from '../hooks/useStats';
import { useWorkoutTemplates, useWorkoutSessions } from '../hooks/useWorkouts';
import { formatNumber, formatDuration } from '../utils/calculations';
import { seedDatabase } from '../db/seed';
import Button from '../components/common/Button';

export default function Dashboard() {
  const navigate = useNavigate();
  const { stats, recentPRs, loading: statsLoading } = useStats();
  const { templates } = useWorkoutTemplates();
  const { sessions, getRecentSessions } = useWorkoutSessions();
  const { settings } = useUserSettings();
  const weightUnit = settings?.weightUnit || 'kg';

  const recentSessions = getRecentSessions(3);

  // Seed database on first load
  useEffect(() => {
    seedDatabase();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold gradient-text mb-1">IronPulse</h1>
        <p className="text-white/50 text-sm">Track. Progress. Dominate.</p>
      </div>

      {/* Quick Start */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Play size={20} className="text-primary-400" />
          Quick Start
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={() => navigate('/workout/new')}
            variant="primary"
            fullWidth
          >
            <Dumbbell size={18} />
            New Workout
          </Button>
          <Button
            onClick={() => navigate('/workouts')}
            variant="secondary"
            fullWidth
          >
            <Calendar size={18} />
            Templates
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 gap-3">
        <div className="stat-card">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Flame size={18} className="text-orange-400" />
          </div>
          <div className="stat-value">{stats?.currentStreak || 0}</div>
          <div className="stat-label">Day Streak</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Target size={18} className="text-green-400" />
          </div>
          <div className="stat-value">{stats?.workoutsThisWeek || 0}</div>
          <div className="stat-label">This Week</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-center gap-2 mb-2">
            <TrendingUp size={18} className="text-blue-400" />
          </div>
          <div className="stat-value">{formatNumber(stats?.totalVolume || 0)}</div>
          <div className="stat-label">Total Volume ({weightUnit})</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Dumbbell size={18} className="text-purple-400" />
          </div>
          <div className="stat-value">{stats?.totalWorkouts || 0}</div>
          <div className="stat-label">Workouts</div>
        </div>
      </div>

      {/* Recent PRs */}
      {recentPRs.length > 0 && (
        <div className="glass-card">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Award size={20} className="text-yellow-400" />
            Recent PRs
          </h2>
          <div className="space-y-2">
            {recentPRs.slice(0, 3).map(pr => (
              <div
                key={pr.id}
                className="flex items-center justify-between p-3 bg-white/5 rounded-xl"
              >
                <div>
                  <div className="font-medium text-white">{pr.exerciseName}</div>
                  <div className="text-xs text-white/50">
                    {new Date(pr.achievedAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="pr-badge">
                    <Zap size={12} />
                    {pr.type === 'weight' && `${pr.value} ${weightUnit} × ${pr.reps}`}
                    {pr.type === 'reps' && `${pr.value} reps @ ${pr.weight} ${weightUnit}`}
                    {pr.type === 'estimated1rm' && `${pr.value} ${weightUnit} E1RM`}
                  </div>
                  {pr.previousValue && (
                    <div className="text-xs text-green-400 mt-1">
                      +{pr.value - pr.previousValue} {pr.type === 'reps' ? 'reps' : weightUnit}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Workouts */}
      {recentSessions.length > 0 && (
        <div className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Calendar size={20} className="text-primary-400" />
              Recent Workouts
            </h2>
            <button
              onClick={() => navigate('/history')}
              className="text-sm text-primary-400 hover:text-primary-300"
            >
              View all
            </button>
          </div>
          <div className="space-y-2">
            {recentSessions.map(session => (
              <div
                key={session.id}
                className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                onClick={() => navigate(`/history/${session.id}`)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-white">{session.name}</div>
                    <div className="text-xs text-white/50">
                      {new Date(session.startTime).toLocaleDateString()} •{' '}
                      {session.duration ? formatDuration(session.duration) : '-'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-primary-400 font-medium">
                      {formatNumber(session.totalVolume)} {weightUnit}
                    </div>
                    <div className="text-xs text-white/50">
                      {session.exercises.length} exercises
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!statsLoading && stats?.totalWorkouts === 0 && (
        <div className="glass-card text-center py-8">
          <Dumbbell size={48} className="mx-auto mb-4 text-primary-400 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">Ready to start lifting?</h3>
          <p className="text-white/50 text-sm mb-4">
            Create your first workout and start tracking your progress!
          </p>
          <Button onClick={() => navigate('/workouts')} variant="primary">
            Create Workout
          </Button>
        </div>
      )}
    </div>
  );
}
