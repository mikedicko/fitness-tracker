import { useState } from 'react';
import { User, UserPlus, UserCheck, Loader2 } from 'lucide-react';
import { Friend, FriendStats } from '../../types';

interface UserSearchCardProps {
  user: {
    id: string;
    odiaId: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    bio?: string;
    stats: FriendStats;
  };
  isFollowing?: boolean;
  isPending?: boolean;
  onFollow: (userId: string) => Promise<void>;
  onUnfollow?: (userId: string) => Promise<void>;
}

export default function UserSearchCard({
  user,
  isFollowing = false,
  isPending = false,
  onFollow,
  onUnfollow,
}: UserSearchCardProps) {
  const [loading, setLoading] = useState(false);
  const [following, setFollowing] = useState(isFollowing);
  const [pending, setPending] = useState(isPending);

  const handleFollowClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoading(true);
    try {
      if (following && onUnfollow) {
        await onUnfollow(user.odiaId);
        setFollowing(false);
        setPending(false);
      } else {
        await onFollow(user.odiaId);
        setPending(true);
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    } finally {
      setLoading(false);
    }
  };

  const getButtonContent = () => {
    if (loading) {
      return <Loader2 size={16} className="animate-spin" />;
    }
    if (following) {
      return (
        <>
          <UserCheck size={14} />
          <span>Following</span>
        </>
      );
    }
    if (pending) {
      return <span>Pending</span>;
    }
    return (
      <>
        <UserPlus size={14} />
        <span>Follow</span>
      </>
    );
  };

  const getButtonClass = () => {
    if (following) {
      return 'bg-dark-200 text-white hover:bg-dark-300';
    }
    if (pending) {
      return 'bg-dark-200 text-dark-400';
    }
    return 'bg-primary/25 text-white border border-primary/30 hover:bg-primary/35';
  };

  return (
    <div className="card flex items-center gap-3">
      {/* Avatar */}
      <div className="w-12 h-12 rounded-full bg-dark-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.displayName}
            className="w-full h-full object-cover"
          />
        ) : (
          <User size={24} className="text-dark-500" />
        )}
      </div>

      {/* User info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-white truncate">{user.displayName}</p>
        <p className="text-sm text-dark-500 truncate">@{user.username}</p>
        {user.bio && (
          <p className="text-xs text-dark-400 mt-0.5 line-clamp-1">{user.bio}</p>
        )}
        {/* Stats preview */}
        <div className="flex items-center gap-3 mt-1.5 text-xs text-dark-500">
          <span>{user.stats.totalWorkouts} workouts</span>
          <span>{user.stats.totalPRs} PRs</span>
          {user.stats.currentStreak > 0 && (
            <span className="text-primary">{user.stats.currentStreak} day streak</span>
          )}
        </div>
      </div>

      {/* Follow button */}
      <button
        onClick={handleFollowClick}
        disabled={loading || pending}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${getButtonClass()}`}
      >
        {getButtonContent()}
      </button>
    </div>
  );
}
