import { Clock, Zap, Heart, User } from 'lucide-react';
import { FriendWorkoutActivity } from '../../types';
import { formatNumber } from '../../utils/calculations';

interface FriendActivityCardProps {
  activity: FriendWorkoutActivity;
  weightUnit?: string;
  onClick?: () => void;
}

// Format time ago
const getTimeAgo = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
};

export default function FriendActivityCard({ activity, weightUnit = 'kg', onClick }: FriendActivityCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 w-[166px] rounded-2xl text-left active:scale-[0.98] transition-transform overflow-hidden border border-white/10"
      style={{
        background: 'rgba(28, 28, 30, 0.6)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.25)',
      }}
    >
      {/* Header - Avatar, name, time */}
      <div className="flex items-center gap-2.5 p-3.5 pb-3">
        <div className="w-9 h-9 rounded-full bg-dark-200 overflow-hidden flex-shrink-0 border border-white/10">
          {activity.avatarUrl ? (
            <img
              src={activity.avatarUrl}
              alt={activity.displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <User size={16} className="text-dark-400" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-[15px] truncate">{activity.displayName}</p>
          <p className="text-white/50 text-[12px]">{getTimeAgo(activity.completedAt)}</p>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px mx-3.5" style={{ background: 'rgba(255, 255, 255, 0.06)' }} />

      {/* Workout details */}
      <div className="p-3.5 pt-3">
        {/* Workout name */}
        <p className="text-white font-semibold text-[16px] mb-2">{activity.workoutName}</p>

        {/* Stats */}
        <div className="flex items-center gap-3 text-[13px] text-white/60">
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {activity.duration}m
          </span>
          <span>{formatNumber(activity.totalVolume)} {weightUnit}</span>
        </div>

        {/* PRs highlight */}
        {activity.prCount > 0 && (
          <div className="flex items-center gap-1 mt-2 text-[13px] text-primary font-medium">
            <Zap size={12} />
            {activity.prCount} PR{activity.prCount > 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Likes footer */}
      {activity.likeCount > 0 && (
        <>
          <div className="h-px mx-3.5" style={{ background: 'rgba(255, 255, 255, 0.06)' }} />
          <div className="flex items-center gap-1.5 px-3.5 py-2.5 text-[12px] text-white/50">
            <Heart size={12} className="text-red-400" fill="#f87171" />
            {activity.likeCount} likes
          </div>
        </>
      )}
    </button>
  );
}
