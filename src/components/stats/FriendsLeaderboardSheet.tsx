import { createPortal } from 'react-dom';
import BottomSheet from '../common/BottomSheet';
import { Trophy, Medal } from 'lucide-react';

interface FriendData {
  id: string;
  name: string;
  avatarUrl: string;
  weight: number;
  position: number;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  exerciseName: string;
  friends: FriendData[];
  userWeight: number;
  weightUnit: string;
}

export default function FriendsLeaderboardSheet({
  isOpen,
  onClose,
  exerciseName,
  friends,
  userWeight,
  weightUnit,
}: Props) {
  // Sort friends by weight descending and include user
  const leaderboard = [
    ...friends.map((f) => ({ ...f, isUser: false })),
    { id: 'user', name: 'You', avatarUrl: '', weight: userWeight, position: 0, isUser: true },
  ].sort((a, b) => b.weight - a.weight);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy size={16} className="text-yellow-500" />;
    if (rank === 2) return <Medal size={16} className="text-gray-400" />;
    if (rank === 3) return <Medal size={16} className="text-amber-600" />;
    return <span className="text-xs text-dark-500 w-4 text-center">{rank}</span>;
  };

  return createPortal(
    <BottomSheet isOpen={isOpen} onClose={onClose} title={`${exerciseName} Leaderboard`}>
      <div className="space-y-2">
        {leaderboard.map((entry, index) => {
          const rank = index + 1;
          return (
            <div
              key={entry.id}
              className={`flex items-center justify-between p-3 rounded-xl ${
                entry.isUser ? 'bg-primary/10 border border-primary/20' : 'bg-dark-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-6 flex justify-center">
                  {getRankIcon(rank)}
                </div>
                <div className="w-8 h-8 rounded-full overflow-hidden bg-dark-300">
                  {entry.avatarUrl ? (
                    <img
                      src={entry.avatarUrl}
                      alt={entry.name}
                      className="w-full h-full object-cover"
                      style={{ backgroundColor: '#3a3a3c' }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm text-primary font-bold bg-primary/20">
                      {entry.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <span className={`font-medium ${entry.isUser ? 'text-primary' : 'text-white'}`}>
                  {entry.name}
                </span>
              </div>
              <span className={`font-bold ${entry.isUser ? 'text-primary' : 'text-white'}`}>
                {entry.weight} {weightUnit}
              </span>
            </div>
          );
        })}

        {leaderboard.length === 1 && (
          <div className="text-center py-4 text-dark-500 text-sm">
            No friends to compare with yet
          </div>
        )}
      </div>
    </BottomSheet>,
    document.body
  );
}
