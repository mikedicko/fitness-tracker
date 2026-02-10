import { useEffect, useState } from 'react';
import { X, Dumbbell, Flame, Trophy, Award, UserPlus, UserCheck, Users } from 'lucide-react';
import { useBottomSheet } from '../../contexts/BottomSheetContext';
import { Friend } from '../../types';
import { formatNumber } from '../../utils/calculations';

interface UserProfileSheetProps {
  user: Friend | null;
  isOpen: boolean;
  onClose: () => void;
  onFollow?: (userId: string) => void;
  isFollowing?: boolean;
}

export default function UserProfileSheet({
  user,
  isOpen,
  onClose,
  onFollow,
  isFollowing = false,
}: UserProfileSheetProps) {
  const { registerSheet, unregisterSheet } = useBottomSheet();
  const [following, setFollowing] = useState(isFollowing);

  useEffect(() => {
    if (isOpen) {
      registerSheet();
    }
    return () => {
      if (isOpen) {
        unregisterSheet();
      }
    };
  }, [isOpen, registerSheet, unregisterSheet]);

  useEffect(() => {
    setFollowing(isFollowing);
  }, [isFollowing]);

  if (!isOpen || !user) return null;

  const handleFollow = () => {
    setFollowing(!following);
    if (onFollow) {
      onFollow(user.odiaId);
    }
  };

  return (
    <>
      {/* Overlay */}
      <div className="bottom-sheet-overlay" onClick={onClose} />

      {/* Sheet */}
      <div className="bottom-sheet max-h-[85vh] overflow-y-auto">
        <div className="bottom-sheet-handle" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 btn-icon-ghost"
        >
          <X size={20} />
        </button>

        {/* Profile header */}
        <div className="flex flex-col items-center pt-2 pb-4 px-4">
          <div className="w-24 h-24 rounded-full bg-dark-200 flex items-center justify-center mb-3 overflow-hidden ring-4 ring-primary/20">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <Users size={40} className="text-dark-500" />
            )}
          </div>
          <h2 className="text-xl font-bold text-white mb-1">{user.displayName}</h2>
          <p className="text-dark-400 text-sm">@{user.username}</p>
          {user.bio && (
            <p className="text-dark-300 text-sm text-center mt-2 max-w-xs">{user.bio}</p>
          )}

          {/* Follow button */}
          <button
            onClick={handleFollow}
            className={`mt-4 px-8 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors ${
              following
                ? 'bg-dark-100 text-white hover:bg-dark-200'
                : 'bg-primary/25 text-white border border-primary/30 hover:bg-primary/35'
            }`}
          >
            {following ? (
              <>
                <UserCheck size={18} />
                Following
              </>
            ) : (
              <>
                <UserPlus size={18} />
                Follow
              </>
            )}
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 px-4 mb-4">
          <div className="bg-dark-50 rounded-xl text-center py-3">
            <div className="flex items-center justify-center mb-1">
              <Dumbbell size={16} className="text-primary" />
            </div>
            <div className="text-lg font-bold text-white">{user.stats.totalWorkouts}</div>
            <div className="text-xs text-dark-500">Workouts</div>
          </div>
          <div className="bg-dark-50 rounded-xl text-center py-3">
            <div className="flex items-center justify-center mb-1">
              <Flame size={16} className="text-orange-400" />
            </div>
            <div className="text-lg font-bold text-white">{user.stats.currentStreak}</div>
            <div className="text-xs text-dark-500">Streak</div>
          </div>
          <div className="bg-dark-50 rounded-xl text-center py-3">
            <div className="flex items-center justify-center mb-1">
              <Trophy size={16} className="text-yellow-400" />
            </div>
            <div className="text-lg font-bold text-white">{user.stats.longestStreak}</div>
            <div className="text-xs text-dark-500">Best</div>
          </div>
          <div className="bg-dark-50 rounded-xl text-center py-3">
            <div className="flex items-center justify-center mb-1">
              <Award size={16} className="text-purple-400" />
            </div>
            <div className="text-lg font-bold text-white">{user.stats.totalPRs}</div>
            <div className="text-xs text-dark-500">PRs</div>
          </div>
        </div>

        {/* Top Lifts */}
        <div className="px-4 pb-6">
          <h3 className="text-sm font-medium text-dark-400 uppercase tracking-wider mb-3">Top Lifts</h3>
          <div className="space-y-2">
            {user.topLifts.bench && (
              <div className="flex items-center justify-between p-3 bg-dark-50 rounded-xl">
                <span className="text-white">Bench Press</span>
                <span className="font-bold text-primary">{user.topLifts.bench.weight} {user.topLifts.bench.unit}</span>
              </div>
            )}
            {user.topLifts.squat && (
              <div className="flex items-center justify-between p-3 bg-dark-50 rounded-xl">
                <span className="text-white">Squat</span>
                <span className="font-bold text-primary">{user.topLifts.squat.weight} {user.topLifts.squat.unit}</span>
              </div>
            )}
            {user.topLifts.deadlift && (
              <div className="flex items-center justify-between p-3 bg-dark-50 rounded-xl">
                <span className="text-white">Deadlift</span>
                <span className="font-bold text-primary">{user.topLifts.deadlift.weight} {user.topLifts.deadlift.unit}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
