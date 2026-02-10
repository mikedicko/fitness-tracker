import { ChevronRight } from 'lucide-react';
import CuratedWorkoutCard from './CuratedWorkoutCard';
import { CuratedWorkout } from '../../types';

interface DiscoverCarouselProps {
  workouts: CuratedWorkout[];
  onWorkoutClick?: (workout: CuratedWorkout) => void;
  onSeeAll?: () => void;
}

export default function DiscoverCarousel({ workouts, onWorkoutClick, onSeeAll }: DiscoverCarouselProps) {
  if (workouts.length === 0) {
    return null;
  }

  return (
    <div>
      {/* Section Header */}
      <div className="pt-6 pb-4 flex items-center gap-3">
        <span className="text-xs text-white/40 uppercase tracking-wider font-medium">Discover</span>
        <div className="flex-1 h-px bg-white/10" />
        {onSeeAll && (
          <button
            onClick={onSeeAll}
            className="text-[13px] font-medium text-primary flex items-center gap-1 hover:opacity-80 transition-opacity"
          >
            See All
            <ChevronRight size={14} />
          </button>
        )}
      </div>

      {/* Carousel */}
      <div
        className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4 py-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {workouts.map(workout => (
          <CuratedWorkoutCard
            key={workout.id}
            workout={workout}
            onClick={() => onWorkoutClick?.(workout)}
          />
        ))}
      </div>
    </div>
  );
}
