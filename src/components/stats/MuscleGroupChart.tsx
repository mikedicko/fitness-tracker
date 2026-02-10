import { useState, useMemo } from 'react';
import { MuscleGroup } from '../../types';
import { formatNumber } from '../../utils/calculations';

interface MuscleGroupChartProps {
  volumeByMuscle: Record<string, number>;
  title?: string;
  weightUnit?: string;
}

type ViewMode = 'full' | 'short';

// Muscle group colors for bar fills
const muscleColors: Record<string, string> = {
  chest: '#ef4444',
  back: '#3b82f6',
  shoulders: '#f97316',
  biceps: '#a855f7',
  triceps: '#ec4899',
  forearms: '#eab308',
  core: '#22c55e',
  quads: '#5ec8ea',
  hamstrings: '#14b8a6',
  glutes: '#f43f5e',
  calves: '#6366f1',
  traps: '#f59e0b',
  lats: '#5ec8ea',
  // Grouped colors for short view
  legs: '#5ec8ea',
  arms: '#a855f7',
};

// Display names for muscle groups
const muscleLabels: Record<string, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  core: 'Core',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  traps: 'Traps',
  lats: 'Lats',
  // Grouped labels for short view
  legs: 'Legs',
  arms: 'Arms',
};

// Muscle groupings for short view
const muscleGroupings: Record<string, string[]> = {
  legs: ['glutes', 'hamstrings', 'quads', 'calves'],
  back: ['back', 'lats', 'traps'],
  shoulders: ['shoulders'],
  chest: ['chest'],
  core: ['core'],
  arms: ['triceps', 'biceps', 'forearms'],
};

export default function MuscleGroupChart({ volumeByMuscle, title = 'Volume by Muscle Group', weightUnit = 'kg' }: MuscleGroupChartProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('short');

  // Sort muscle groups by volume (descending) - full view
  const sortedMuscles = useMemo(() => {
    return Object.entries(volumeByMuscle)
      .filter(([_, volume]) => volume > 0)
      .sort((a, b) => b[1] - a[1]);
  }, [volumeByMuscle]);

  // Calculate grouped muscles for short view
  const groupedMuscles = useMemo(() => {
    const groups: [string, number][] = [];

    for (const [groupName, muscles] of Object.entries(muscleGroupings)) {
      const groupVolume = muscles.reduce((sum, muscle) => {
        return sum + (volumeByMuscle[muscle] || 0);
      }, 0);
      if (groupVolume > 0) {
        groups.push([groupName, groupVolume]);
      }
    }

    return groups.sort((a, b) => b[1] - a[1]);
  }, [volumeByMuscle]);

  // Get the data to display based on view mode
  const displayData = viewMode === 'full' ? sortedMuscles : groupedMuscles;

  // Calculate total volume for percentages
  const totalVolume = useMemo(() => {
    return sortedMuscles.reduce((sum, [_, volume]) => sum + volume, 0);
  }, [sortedMuscles]);

  // Find max volume for scaling bars (based on current view)
  const maxVolume = useMemo(() => {
    if (displayData.length === 0) return 0;
    return displayData[0][1];
  }, [displayData]);

  if (sortedMuscles.length === 0) {
    return (
      <div className="text-center py-8 text-dark-500">
        No muscle group data available
      </div>
    );
  }

  return (
    <div>
      {title && (
        <h3 className="text-sm font-medium text-white/50 mb-4">{title}</h3>
      )}

      <div className="space-y-3">
        {displayData.map(([muscle, volume]) => {
          const percentage = totalVolume > 0 ? (volume / totalVolume) * 100 : 0;
          const barWidth = maxVolume > 0 ? (volume / maxVolume) * 100 : 0;
          const color = muscleColors[muscle] || '#6b7280';
          const label = muscleLabels[muscle] || muscle;

          return (
            <div key={muscle} className="group">
              {/* Label row */}
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-white font-medium capitalize">
                  {label}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-white/50">
                    {formatNumber(Math.round(volume))} {weightUnit}
                  </span>
                  <span className="text-xs text-white/40 w-10 text-right">
                    {percentage.toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* Bar */}
              <div className="h-3 bg-dark-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${barWidth}%`,
                    backgroundColor: color,
                    opacity: 0.8,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer with toggle and total */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-200">
        {/* View toggle - left side */}
        <div className="flex gap-1 bg-white/5 rounded-full p-1">
          <button
            onClick={() => setViewMode('full')}
            className={`px-3 py-1 text-xs rounded-full transition-colors ${
              viewMode === 'full' ? 'bg-white/10 text-white' : 'text-white/50'
            }`}
          >
            Full
          </button>
          <button
            onClick={() => setViewMode('short')}
            className={`px-3 py-1 text-xs rounded-full transition-colors ${
              viewMode === 'short' ? 'bg-white/10 text-white' : 'text-white/50'
            }`}
          >
            Short
          </button>
        </div>

        {/* Total - right side */}
        <div className="text-right">
          <span className="text-white/50 text-sm">Total Volume</span>
          <span className="text-white font-bold ml-2">
            {formatNumber(Math.round(totalVolume))} {weightUnit}
          </span>
        </div>
      </div>
    </div>
  );
}
