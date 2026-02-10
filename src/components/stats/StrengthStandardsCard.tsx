import { useMemo, useState, useRef, TouchEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { PersonalRecord } from '../../types';
import {
  strengthStandards,
  levelColors,
  levelLabels,
  getProgressToNextLevel,
  getLevelTargets,
  getAdjustedMultipliers,
  calculateAge,
  getAgeBracket,
  StrengthLevel,
  Gender,
} from '../../data/strengthStandards';
import { useUserSettings } from '../../hooks/useStats';
import { useFriends } from '../../hooks/useSocial';
import { useGoals } from '../../hooks/useGoals';
import { Target, Trophy, TrendingUp, Info, Flag, Star, ChevronDown } from 'lucide-react';
import StrengthStandardsInfoSheet from './StrengthStandardsInfoSheet';
import SetGoalSheet from './SetGoalSheet';
import ExercisePickerSheet from './ExercisePickerSheet';
import FriendsLeaderboardSheet from './FriendsLeaderboardSheet';

// Mock realistic avatar URLs for friends (real people photos with solid backgrounds)
const mockAvatarUrls = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
];

type MetricType = 'e1rm' | 'recentAvg' | 'bestSet' | 'volumePR';

const metricLabels: Record<MetricType, string> = {
  e1rm: 'E1RM',
  recentAvg: 'Recent',
  bestSet: 'Best Set',
  volumePR: 'Volume',
};

// Calculate user position within fixed 25% segments
const getUserProgressPosition = (
  oneRepMax: number,
  targets: Record<StrengthLevel, number>
): number => {
  if (oneRepMax >= targets.elite) return 100;
  if (oneRepMax >= targets.advanced) {
    return 75 + 25 * (oneRepMax - targets.advanced) / (targets.elite - targets.advanced);
  }
  if (oneRepMax >= targets.intermediate) {
    return 50 + 25 * (oneRepMax - targets.intermediate) / (targets.advanced - targets.intermediate);
  }
  if (oneRepMax >= targets.beginner) {
    return 25 + 25 * (oneRepMax - targets.beginner) / (targets.intermediate - targets.beginner);
  }
  return 25 * (oneRepMax / targets.beginner);
};

// Map exercise IDs to friend topLifts keys
const exerciseToTopLiftKey: Record<string, string> = {
  'bench-press': 'bench',
  'squat': 'squat',
  'deadlift': 'deadlift',
  'overhead-press': 'ohp',
  'barbell-row': 'row',
};

export default function StrengthStandardsCard() {
  const personalRecords = useLiveQuery(() => db.personalRecords.toArray());
  const progressEntries = useLiveQuery(() => db.progressEntries.toArray());
  const { settings } = useUserSettings();
  const { acceptedFriends } = useFriends();
  const { goals, getGoalForExercise } = useGoals();
  const weightUnit = settings?.weightUnit || 'kg';

  // State for exercise carousel
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedMetric, setSelectedMetric] = useState<MetricType>('e1rm');
  const [showInfoSheet, setShowInfoSheet] = useState(false);
  const [showGoalSheet, setShowGoalSheet] = useState(false);
  const [goalExerciseId, setGoalExerciseId] = useState<string | null>(null);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  // Swipe gesture handling
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);

  // Calculate age from birthDate if available
  const userAge = useMemo(() => {
    return calculateAge(settings.birthDate);
  }, [settings.birthDate]);

  const userGender = settings.gender as Gender | undefined;

  // Get bodyweight from settings, convert to kg if needed for calculations
  const bodyweightKg = useMemo(() => {
    if (!settings.bodyweight) return 94; // Default 94kg
    if (settings.weightUnit === '{weightUnit}') {
      return settings.bodyweight * 0.453592; // Convert {weightUnit} to kg
    }
    return settings.bodyweight;
  }, [settings.bodyweight, settings.weightUnit]);

  // Display weight in user's preferred unit
  const displayBodyweight = settings.bodyweight || (settings.weightUnit === 'kg' ? 94 : 207);

  // Get the best 1RM or estimated 1RM for each standard lift
  const liftStats = useMemo(() => {
    if (!personalRecords) return [];

    return strengthStandards.map((standard) => {
      // Find PRs for this exercise
      const exercisePRs = personalRecords.filter(
        (pr) => pr.exerciseId === standard.exerciseId
      );

      // Get the best estimated 1RM or weight PR
      const e1rmPR = exercisePRs.find((pr) => pr.type === 'estimated1rm');
      const weightPR = exercisePRs.find((pr) => pr.type === 'weight');
      const volumePR = exercisePRs.find((pr) => pr.type === 'volume');

      // Use E1RM if available, otherwise calculate from weight PR
      let e1rm = 0;
      if (e1rmPR) {
        e1rm = e1rmPR.value;
      } else if (weightPR) {
        // Estimate 1RM from weight PR (Epley formula)
        const reps = weightPR.reps || 1;
        e1rm = Math.round(weightPR.value * (1 + reps / 30));
      }

      // Calculate recent average (last 4 weeks)
      let recentAvg = 0;
      if (progressEntries) {
        const fourWeeksAgo = new Date();
        fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
        const recentEntries = progressEntries.filter(
          (entry) =>
            entry.exerciseId === standard.exerciseId &&
            new Date(entry.date) >= fourWeeksAgo
        );
        if (recentEntries.length > 0) {
          recentAvg = Math.round(
            recentEntries.reduce((sum, e) => sum + e.estimated1RM, 0) / recentEntries.length
          );
        }
      }

      // Best set weight
      const bestSet = weightPR?.value || 0;

      // Volume PR
      const volumePRValue = volumePR?.value || 0;

      // Get age and gender adjusted multipliers
      const adjustedMultipliers = getAdjustedMultipliers(
        standard.multipliers,
        userAge,
        userGender,
        standard.exerciseId
      );

      const progress = getProgressToNextLevel(e1rm, bodyweightKg, adjustedMultipliers);
      const targets = getLevelTargets(bodyweightKg, adjustedMultipliers);

      return {
        ...standard,
        e1rm,
        recentAvg,
        bestSet,
        volumePR: volumePRValue,
        oneRepMax: e1rm, // Keep for backwards compatibility
        ...progress,
        targets,
        adjustedMultipliers,
      };
    });
  }, [personalRecords, progressEntries, bodyweightKg, userAge, userGender]);

  // Mock data for testing all 4 tabs at different strength levels
  // TODO: Remove this mock data after testing
  const useMockData = true;
  const mockMetricValues: Record<MetricType, number> = {
    e1rm: 60,      // Beginner level (first segment)
    recentAvg: 122, // Intermediate level (second segment)
    bestSet: 155,   // Advanced level (third segment)
    volumePR: 40,   // Beginner level (first segment)
  };

  // Get the selected metric value for a lift
  const getMetricValue = (lift: typeof liftStats[0]) => {
    // Use mock data for testing if enabled
    if (useMockData) {
      return mockMetricValues[selectedMetric];
    }

    switch (selectedMetric) {
      case 'e1rm':
        return lift.e1rm;
      case 'recentAvg':
        return lift.recentAvg;
      case 'bestSet':
        return lift.bestSet;
      case 'volumePR':
        return lift.volumePR;
      default:
        return lift.e1rm;
    }
  };

  // Swipe handlers for carousel
  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX; // Reset end to start
  };

  const handleTouchMove = (e: TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (liftsCount: number) => {
    const diff = touchStartX.current - touchEndX.current;
    const threshold = 50;

    // Only trigger swipe if there was actual movement
    if (Math.abs(diff) > threshold) {
      if (diff > 0 && selectedIndex < liftsCount - 1) {
        // Swipe left - next
        setSelectedIndex((prev) => Math.min(prev + 1, liftsCount - 1));
      } else if (diff < 0 && selectedIndex > 0) {
        // Swipe right - previous
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      }
    }
    // Reset values
    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  // Get friend markers for the selected exercise
  const getFriendMarkers = (exerciseId: string, targets: Record<StrengthLevel, number>) => {
    const topLiftKey = exerciseToTopLiftKey[exerciseId];
    if (!topLiftKey) return [];

    return acceptedFriends
      .filter((f) => f.topLifts[topLiftKey])
      .map((f, index) => {
        const topLift = f.topLifts[topLiftKey]!;
        // Convert weight if different unit
        let weight = topLift.weight;
        if (topLift.unit !== weightUnit) {
          weight = topLift.unit === 'kg' ? weight * 2.20462 : weight * 0.453592;
        }
        return {
          id: f.id,
          name: f.displayName,
          // Always use mock avatar URLs for realistic people photos
          avatarUrl: mockAvatarUrls[index % mockAvatarUrls.length],
          weight: Math.round(weight),
          position: getUserProgressPosition(weight, targets),
        };
      })
      .sort((a, b) => a.position - b.position);
  };

  if (!personalRecords) {
    return (
      <div className="text-center py-8 text-dark-500">
        Loading...
      </div>
    );
  }

  // Filter to only show lifts with data
  const liftsWithData = liftStats.filter((lift) => lift.oneRepMax > 0);
  const liftsWithoutData = liftStats.filter((lift) => lift.oneRepMax === 0);
  const selectedLift = liftsWithData[selectedIndex] || null;

  // Ensure selectedIndex is valid
  if (selectedIndex >= liftsWithData.length && liftsWithData.length > 0) {
    setSelectedIndex(0);
  }

  return (
    <div>
      {/* Header with info button */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <Target className="w-4 h-4 text-white/70" />
          </div>
          <h3 className="text-lg font-semibold text-white">Strength Level</h3>
        </div>
        <button
          onClick={() => setShowInfoSheet(true)}
          className="btn-icon-ghost"
        >
          <Info size={18} className="text-white/40" />
        </button>
      </div>

      {/* Metric Toggle */}
      <div className="period-selector mb-4">
        {(['e1rm', 'recentAvg', 'bestSet', 'volumePR'] as MetricType[]).map((metric) => (
          <button
            key={metric}
            onClick={() => setSelectedMetric(metric)}
            className={`period-pill flex-1 text-xs ${selectedMetric === metric ? 'active' : ''}`}
          >
            {metricLabels[metric]}
          </button>
        ))}
      </div>

      {/* Selected Exercise Detail */}
      {selectedLift && (
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={() => handleTouchEnd(liftsWithData.length)}
        >
          {/* Progress Bar */}
          {(() => {
            const progressPosition = getUserProgressPosition(getMetricValue(selectedLift), selectedLift.targets);
            // Determine current section based on where progress falls
            const currentSection: StrengthLevel = progressPosition >= 75 ? 'elite'
              : progressPosition >= 50 ? 'advanced'
              : progressPosition >= 25 ? 'intermediate'
              : 'beginner';
            const barColor = levelColors[currentSection];

            return (
              <>
                {/* Big number + Exercise selector on same line */}
                <div className="flex items-center justify-between pt-2 pb-4">
                  {/* Big number - left aligned */}
                  <div>
                    <span className="text-4xl font-bold text-white">{getMetricValue(selectedLift)}</span>
                    <span className="text-white/50 ml-1">{weightUnit} {metricLabels[selectedMetric]}</span>
                    {currentSection === 'elite' && (
                      <span className="text-yellow-500 flex items-center gap-1 text-xs mt-1">
                        <Trophy size={12} />
                        Elite!
                      </span>
                    )}
                  </div>

                  {/* Exercise dropdown - right aligned */}
                  <div className="text-right">
                    <button
                      onClick={() => setShowExercisePicker(true)}
                      className="flex items-center gap-1 justify-end"
                    >
                      <span className="text-lg font-medium text-white">{selectedLift.exerciseName}</span>
                      <ChevronDown size={16} className="text-white/50" />
                    </button>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium inline-block mt-1"
                      style={{
                        backgroundColor: `${levelColors[currentSection]}20`,
                        color: levelColors[currentSection],
                      }}
                    >
                      {levelLabels[currentSection]}
                    </span>
                  </div>
                </div>

                {/* Progress bar with tier dividers and goal flag */}
                <div className="relative mb-5 mt-4">
                  <div className="h-3 bg-dark-300 rounded-full overflow-hidden relative">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(progressPosition, 100)}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                  {/* Tier dividers at 25%, 50%, 75% */}
                  <div className="absolute top-0 left-[25%] w-0.5 h-3 bg-dark-100" />
                  <div className="absolute top-0 left-[50%] w-0.5 h-3 bg-dark-100" />
                  <div className="absolute top-0 left-[75%] w-0.5 h-3 bg-dark-100" />

                  {/* Goal flag marker */}
                  {(() => {
                    const goal = getGoalForExercise(selectedLift.exerciseId);
                    if (goal && !goal.achievedAt) {
                      const goalPosition = getUserProgressPosition(goal.targetWeight, selectedLift.targets);
                      return (
                        <div
                          className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center"
                          style={{ left: `${Math.min(goalPosition, 100)}%` }}
                        >
                          <Flag size={14} className="text-yellow-500 -mb-1" fill="#eab308" />
                          <div className="w-0.5 h-3 bg-yellow-500" />
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>

                {/* Level labels - centered under each segment */}
                <div className="flex text-xs mt-3">
                  {(['beginner', 'intermediate', 'advanced', 'elite'] as StrengthLevel[]).map((level) => {
                    const isCurrentSection = level === currentSection;
                    return (
                      <div key={level} className="text-center" style={{ width: '25%' }}>
                        <span
                          className="block font-medium"
                          style={{ color: isCurrentSection ? levelColors[level] : 'rgba(255,255,255,0.4)' }}
                        >
                          {levelLabels[level]}
                        </span>
                        <span className="text-white/40">
                          {selectedLift.targets[level]} {weightUnit}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}

          {/* Friends section - opens leaderboard directly */}
          {(() => {
            const friendMarkers = getFriendMarkers(selectedLift.exerciseId, selectedLift.targets);
            if (friendMarkers.length > 0) {
              return (
                <div className="mt-4 pt-3 border-t border-dark-200">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowLeaderboard(true);
                    }}
                    className="flex items-center justify-between w-full text-xs"
                  >
                    <span className="text-white/50">Friends ({friendMarkers.length})</span>
                    <ChevronDown size={14} className="text-white/50" />
                  </button>
                </div>
              );
            }
            return null;
          })()}
        </div>
      )}

      {liftsWithData.length === 0 && (
        <div className="text-center py-8 text-dark-500">
          <TrendingUp size={32} className="mx-auto mb-2 opacity-50" />
          <p className="text-sm">Complete workouts with major lifts to see your strength standards</p>
        </div>
      )}

      {/* Info Bottom Sheet */}
      <StrengthStandardsInfoSheet
        isOpen={showInfoSheet}
        onClose={() => setShowInfoSheet(false)}
        bodyweight={displayBodyweight}
        weightUnit={weightUnit}
        age={userAge}
        gender={userGender}
      />

      {/* Set Goal Sheet */}
      {goalExerciseId && (
        <SetGoalSheet
          isOpen={showGoalSheet}
          onClose={() => {
            setShowGoalSheet(false);
            setGoalExerciseId(null);
          }}
          exerciseId={goalExerciseId}
          exerciseName={liftStats.find((l) => l.exerciseId === goalExerciseId)?.exerciseName || ''}
          currentValue={getMetricValue(liftStats.find((l) => l.exerciseId === goalExerciseId)!) || 0}
          weightUnit={weightUnit}
        />
      )}

      {/* Exercise Picker Sheet */}
      <ExercisePickerSheet
        isOpen={showExercisePicker}
        onClose={() => setShowExercisePicker(false)}
        exercises={liftsWithData.map((l) => ({ exerciseId: l.exerciseId, exerciseName: l.exerciseName }))}
        selectedExerciseId={selectedLift?.exerciseId || null}
        onSelect={(exerciseId) => {
          const index = liftsWithData.findIndex((l) => l.exerciseId === exerciseId);
          if (index !== -1) {
            setSelectedIndex(index);
          }
        }}
      />

      {/* Friends Leaderboard Sheet */}
      {selectedLift && (
        <FriendsLeaderboardSheet
          isOpen={showLeaderboard}
          onClose={() => setShowLeaderboard(false)}
          exerciseName={selectedLift.exerciseName}
          friends={getFriendMarkers(selectedLift.exerciseId, selectedLift.targets)}
          userWeight={getMetricValue(selectedLift)}
          weightUnit={weightUnit}
        />
      )}
    </div>
  );
}
