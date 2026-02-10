import { ChevronRight, Users } from 'lucide-react';
import FriendActivityCard from './FriendActivityCard';
import { FriendWorkoutActivity } from '../../types';

interface CommunityCarouselProps {
  activities: FriendWorkoutActivity[];
  weightUnit?: string;
  onActivityClick?: (activity: FriendWorkoutActivity) => void;
  onSeeAll?: () => void;
}

export default function CommunityCarousel({
  activities,
  weightUnit = 'kg',
  onActivityClick,
  onSeeAll
}: CommunityCarouselProps) {

  // Empty state
  if (activities.length === 0) {
    return (
      <div>
        {/* Section Header */}
        <div className="pt-6 pb-4 flex items-center gap-3">
          <span className="text-xs text-white/40 uppercase tracking-wider font-medium">Friends</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <div
          className="rounded-2xl text-center py-10 border border-white/10"
          style={{
            background: 'rgba(28, 28, 30, 0.6)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3">
            <Users size={28} className="text-white/40" />
          </div>
          <p className="text-white/60 text-[15px] font-medium">No friend activity yet</p>
          <p className="text-white/40 text-[13px] mt-1">Follow friends to see their workouts</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Section Header */}
      <div className="pt-6 pb-4 flex items-center gap-3">
        <span className="text-xs text-white/40 uppercase tracking-wider font-medium">Friends</span>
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
        {activities.map(activity => (
          <FriendActivityCard
            key={activity.id}
            activity={activity}
            weightUnit={weightUnit}
            onClick={() => onActivityClick?.(activity)}
          />
        ))}
      </div>
    </div>
  );
}
