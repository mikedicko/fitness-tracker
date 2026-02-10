import { Users, Lock, Globe, Trophy, Flame } from 'lucide-react';
import { Club } from '../../types';
import { formatNumber } from '../../utils/calculations';

interface ClubCardProps {
  club: Club;
  onJoin?: () => void;
  onLeave?: () => void;
  onClick?: () => void;
  isMember?: boolean;
}

export default function ClubCard({ club, onJoin, onLeave, onClick, isMember }: ClubCardProps) {
  const handleAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isMember) {
      onLeave?.();
    } else {
      onJoin?.();
    }
  };

  return (
    <button
      onClick={onClick}
      className="w-full card text-left hover:border-primary/30 transition-colors"
    >
      {/* Cover Image */}
      {club.coverImageUrl && (
        <div className="-mx-4 -mt-4 mb-3 h-24 rounded-t-2xl overflow-hidden">
          <img
            src={club.coverImageUrl}
            alt={club.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-dark-200 flex items-center justify-center overflow-hidden flex-shrink-0">
          {club.iconUrl ? (
            <img src={club.iconUrl} alt={club.name} className="w-full h-full object-cover" />
          ) : (
            <Users size={24} className="text-dark-400" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-white truncate">{club.name}</h3>
            {club.privacy === 'private' ? (
              <Lock size={14} className="text-dark-500 flex-shrink-0" />
            ) : (
              <Globe size={14} className="text-dark-500 flex-shrink-0" />
            )}
          </div>
          <p className="text-sm text-dark-400 line-clamp-2">{club.description}</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-dark-100">
        <div className="flex items-center gap-1.5 text-sm text-dark-400">
          <Users size={14} />
          <span>{club.memberCount} members</span>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-dark-400">
          <Flame size={14} className="text-orange-400" />
          <span>{club.stats.totalWorkoutsThisWeek} workouts</span>
        </div>
        {club.stats.averageStreak > 0 && (
          <div className="flex items-center gap-1.5 text-sm text-dark-400">
            <Trophy size={14} className="text-yellow-400" />
            <span>{Math.round(club.stats.averageStreak)}d avg</span>
          </div>
        )}
      </div>

      {/* Tags */}
      {club.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {club.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 text-xs bg-dark-100 text-dark-400 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Action Button */}
      <div className="mt-3 pt-3 border-t border-dark-100">
        <button
          onClick={handleAction}
          className={`w-full py-2 rounded-xl text-sm font-medium transition-colors ${
            isMember
              ? 'bg-dark-100 text-dark-400 hover:bg-dark-200'
              : 'bg-primary/25 text-white border border-primary/30 hover:bg-primary/35'
          }`}
        >
          {isMember ? 'Leave Club' : 'Join Club'}
        </button>
      </div>
    </button>
  );
}

// Compact version for carousels/lists
export function ClubCardCompact({ club, onJoin, onClick, isMember }: ClubCardProps) {
  const handleJoin = (e: React.MouseEvent) => {
    e.stopPropagation();
    onJoin?.();
  };

  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 w-44 bg-dark-50 rounded-xl p-3 text-left hover:bg-dark-100 transition-colors"
    >
      {/* Icon */}
      <div className="w-10 h-10 rounded-lg bg-dark-200 flex items-center justify-center overflow-hidden mb-2">
        {club.iconUrl ? (
          <img src={club.iconUrl} alt={club.name} className="w-full h-full object-cover" />
        ) : (
          <Users size={20} className="text-dark-400" />
        )}
      </div>

      {/* Name */}
      <h4 className="font-medium text-white text-sm truncate">{club.name}</h4>

      {/* Stats */}
      <p className="text-xs text-dark-500 mt-0.5">
        {club.memberCount} members • {club.stats.totalWorkoutsThisWeek} workouts/wk
      </p>

      {/* Join Button */}
      {!isMember && (
        <button
          onClick={handleJoin}
          className="mt-2 w-full py-1.5 rounded-lg bg-primary/25 text-white border border-primary/30 text-xs font-medium hover:bg-primary/35 transition-colors"
        >
          Join
        </button>
      )}
      {isMember && (
        <div className="mt-2 w-full py-1.5 rounded-lg bg-dark-200 text-dark-400 text-xs font-medium text-center">
          Joined
        </div>
      )}
    </button>
  );
}
