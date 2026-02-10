import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Award,
  Dumbbell,
  Calendar,
  Flame,
  Target,
  Zap,
  ChevronDown,
} from 'lucide-react';
import { useStats, useUserSettings } from '../hooks/useStats';
import { useExercises, useExerciseProgress } from '../hooks/useExercises';
import { formatNumber, formatDuration, calculateE1RM } from '../utils/calculations';
import ProgressChart from '../components/stats/ProgressChart';

export default function Stats() {
  const { stats, volumeByWeek, recentPRs, loading } = useStats();
  const { exercises } = useExercises();
  const { settings } = useUserSettings();
  const weightUnit = settings?.weightUnit || 'kg';
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);

  const { chartData, personalRecords } = useExerciseProgress(selectedExercise || '');

  // Get top exercises by volume
  const topExercises = exercises
    .filter(e => e.timesPerformed > 0)
    .sort((a, b) => b.timesPerformed - a.timesPerformed)
    .slice(0, 10);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-white/50">Loading stats...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="text-2xl font-bold gradient-text">Statistics</h1>

      {/* Overview stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="stat-card">
          <Flame size={20} className="mx-auto mb-2 text-orange-400" />
          <div className="stat-value">{stats?.currentStreak || 0}</div>
          <div className="stat-label">Current Streak</div>
        </div>
        <div className="stat-card">
          <Target size={20} className="mx-auto mb-2 text-green-400" />
          <div className="stat-value">{stats?.longestStreak || 0}</div>
          <div className="stat-label">Longest Streak</div>
        </div>
        <div className="stat-card">
          <Dumbbell size={20} className="mx-auto mb-2 text-blue-400" />
          <div className="stat-value">{stats?.totalWorkouts || 0}</div>
          <div className="stat-label">Total Workouts</div>
        </div>
        <div className="stat-card">
          <TrendingUp size={20} className="mx-auto mb-2 text-purple-400" />
          <div className="stat-value">{formatNumber(stats?.totalVolume || 0)}</div>
          <div className="stat-label">Total Volume ({weightUnit})</div>
        </div>
      </div>

      {/* More stats */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-white/70" />
          </div>
          Overview
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="text-2xl font-bold text-white">{stats?.totalSets || 0}</div>
            <div className="text-xs text-white/50">Total Sets</div>
          </div>
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="text-2xl font-bold text-white">{formatNumber(stats?.totalReps || 0)}</div>
            <div className="text-xs text-white/50">Total Reps</div>
          </div>
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="text-2xl font-bold text-white">{stats?.workoutsThisWeek || 0}</div>
            <div className="text-xs text-white/50">This Week</div>
          </div>
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="text-2xl font-bold text-white">
              {stats?.averageWorkoutDuration ? formatDuration(stats.averageWorkoutDuration) : '-'}
            </div>
            <div className="text-xs text-white/50">Avg Duration</div>
          </div>
        </div>
      </div>

      {/* Volume chart */}
      {volumeByWeek.length > 0 && (
        <ProgressChart
          data={volumeByWeek}
          dataKey="volume"
          title="Weekly Volume Trend"
          unit="{weightUnit}"
        />
      )}

      {/* Exercise progress */}
      <div className="glass-card">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-white/70" />
          </div>
          Exercise Progress
        </h2>

        {/* Exercise selector */}
        <div className="relative mb-4">
          <select
            value={selectedExercise || ''}
            onChange={e => setSelectedExercise(e.target.value || null)}
            className="glass-select w-full"
          >
            <option value="">Select an exercise</option>
            {topExercises.map(exercise => (
              <option key={exercise.id} value={exercise.id}>
                {exercise.name} ({exercise.timesPerformed} sessions)
              </option>
            ))}
          </select>
        </div>

        {selectedExercise && chartData.length > 0 ? (
          <div className="space-y-4">
            <ProgressChart
              data={chartData}
              dataKey="weight"
              title="Weight Progress"
              unit="{weightUnit}"
            />
            <ProgressChart
              data={chartData}
              dataKey="estimated1RM"
              title="Estimated 1RM"
              unit="{weightUnit}"
              color="#a855f7"
            />
          </div>
        ) : selectedExercise ? (
          <div className="text-center py-8 text-white/50">
            No data for this exercise yet
          </div>
        ) : (
          <div className="text-center py-8 text-white/50">
            Select an exercise to view progress
          </div>
        )}
      </div>

      {/* Personal Records */}
      {recentPRs.length > 0 && (
        <div className="glass-card">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Award className="w-4 h-4 text-white/70" />
            </div>
            Recent Personal Records
          </h2>
          <div className="space-y-2">
            {recentPRs.slice(0, 10).map(pr => (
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
                    <Zap size={10} />
                    {pr.type === 'weight' && `${pr.value} ${weightUnit}`}
                    {pr.type === 'reps' && `${pr.value} reps`}
                    {pr.type === 'estimated1rm' && `${pr.value} E1RM`}
                  </div>
                  {pr.previousValue && (
                    <div className="text-xs text-green-400 mt-1">
                      +{Math.round(pr.value - pr.previousValue)} {pr.type === 'reps' ? 'reps' : weightUnit}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 1RM Calculator */}
      <OneRMCalculator />
    </div>
  );
}

function OneRMCalculator() {
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');

  const e1rm = weight && reps ? calculateE1RM(Number(weight), Number(reps)) : null;

  const percentages = [100, 95, 90, 85, 80, 75, 70, 65, 60];

  return (
    <div className="glass-card">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
          <Dumbbell className="w-4 h-4 text-white/70" />
        </div>
        1RM Calculator
      </h2>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="block text-xs text-white/50 mb-1">Weight ({weightUnit})</label>
          <input
            type="number"
            value={weight}
            onChange={e => setWeight(e.target.value)}
            placeholder="225"
            className="glass-input"
          />
        </div>
        <div>
          <label className="block text-xs text-white/50 mb-1">Reps</label>
          <input
            type="number"
            value={reps}
            onChange={e => setReps(e.target.value)}
            placeholder="5"
            className="glass-input"
          />
        </div>
      </div>

      {e1rm && (
        <div>
          <div className="text-center mb-4">
            <div className="text-3xl font-bold gradient-text">{e1rm} {weightUnit}</div>
            <div className="text-sm text-white/50">Estimated 1RM</div>
          </div>

          <div className="space-y-1">
            {percentages.map(pct => (
              <div
                key={pct}
                className="flex items-center justify-between py-2 px-3 bg-white/5 rounded-lg"
              >
                <span className="text-white/70">{pct}%</span>
                <span className="font-medium text-white">
                  {Math.round(e1rm * (pct / 100))} {weightUnit}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
