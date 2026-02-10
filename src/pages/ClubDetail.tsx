import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  Trophy,
  Flame,
  Crown,
  Shield,
  Lock,
  Globe,
  Settings,
  LogOut,
  UserPlus,
} from 'lucide-react';
import { useClub, useClubs } from '../hooks/useClubs';
import { formatNumber } from '../utils/calculations';
import { ClubMember } from '../types';

type Tab = 'leaderboard' | 'members';

export default function ClubDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { club, isMember, isOwner, isAdmin, loading } = useClub(id);
  const { joinClub, leaveClub } = useClubs();
  const [activeTab, setActiveTab] = useState<Tab>('leaderboard');

  const handleJoin = async () => {
    if (id) {
      await joinClub(id);
    }
  };

  const handleLeave = async () => {
    if (id) {
      await leaveClub(id);
      navigate('/social');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!club) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <Users size={48} className="text-dark-400 mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Club not found</h2>
        <p className="text-dark-400 text-center mb-6">
          This club may have been deleted or you don't have access.
        </p>
        <button
          onClick={() => navigate('/social')}
          className="btn-primary"
        >
          Back to Feed
        </button>
      </div>
    );
  }

  const sortedLeaderboard = [...club.weeklyLeaderboard].sort(
    (a, b) => b.points - a.points
  );

  const sortedMembers = [...club.members].sort((a, b) => {
    // Sort by role (owner first, then admin, then member)
    const roleOrder = { owner: 0, admin: 1, member: 2 };
    return roleOrder[a.role] - roleOrder[b.role];
  });

  return (
    <div className="min-h-screen pb-24">
      {/* Header with Cover Image */}
      <div className="relative">
        {/* Cover Image */}
        <div
          className="h-48 bg-gradient-to-br from-primary/30 to-dark-200"
          style={
            club.coverImageUrl
              ? {
                  backgroundImage: `url(${club.coverImageUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : undefined
          }
        >
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-dark to-transparent" />
        </div>

        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 w-10 h-10 rounded-full bg-dark/50 backdrop-blur-md flex items-center justify-center text-white"
          style={{ top: 'calc(env(safe-area-inset-top, 0px) + 16px)' }}
        >
          <ArrowLeft size={20} />
        </button>

        {/* Settings Button (for admins) */}
        {isAdmin && (
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-dark/50 backdrop-blur-md flex items-center justify-center text-white"
            style={{ top: 'calc(env(safe-area-inset-top, 0px) + 16px)' }}
          >
            <Settings size={20} />
          </button>
        )}

        {/* Club Icon */}
        <div className="absolute -bottom-10 left-4">
          <div className="w-20 h-20 rounded-2xl bg-dark-200 border-4 border-dark flex items-center justify-center overflow-hidden">
            {club.iconUrl ? (
              <img
                src={club.iconUrl}
                alt={club.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <Users size={32} className="text-dark-400" />
            )}
          </div>
        </div>
      </div>

      {/* Club Info */}
      <div className="px-4 pt-14">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white">{club.name}</h1>
              {club.privacy === 'private' ? (
                <Lock size={16} className="text-dark-500" />
              ) : (
                <Globe size={16} className="text-dark-500" />
              )}
            </div>
            {club.description && (
              <p className="text-dark-400 mt-1">{club.description}</p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 mt-4">
          <div>
            <p className="text-lg font-bold text-white">{club.memberCount}</p>
            <p className="text-xs text-dark-500">Members</p>
          </div>
          <div>
            <p className="text-lg font-bold text-white">
              {club.stats.totalWorkoutsThisWeek}
            </p>
            <p className="text-xs text-dark-500">Workouts/wk</p>
          </div>
          <div>
            <p className="text-lg font-bold text-white">
              {formatNumber(club.stats.totalVolumeThisWeek)}
            </p>
            <p className="text-xs text-dark-500">Volume/wk</p>
          </div>
          <div>
            <p className="text-lg font-bold text-white">
              {Math.round(club.stats.averageStreak)}d
            </p>
            <p className="text-xs text-dark-500">Avg Streak</p>
          </div>
        </div>

        {/* Tags */}
        {club.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {club.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-xs bg-dark-100 text-dark-400 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 mt-4">
          {isMember ? (
            <>
              <button
                onClick={handleLeave}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-dark-100 text-dark-400 font-medium"
              >
                <LogOut size={18} />
                Leave Club
              </button>
            </>
          ) : (
            <button
              onClick={handleJoin}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-primary/25 text-white border border-primary/30 font-medium hover:bg-primary/35 transition-colors"
            >
              <UserPlus size={18} />
              Join Club
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 mt-6">
        <div className="period-selector">
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`period-pill flex-1 ${
              activeTab === 'leaderboard' ? 'active' : ''
            }`}
          >
            Leaderboard
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`period-pill flex-1 ${
              activeTab === 'members' ? 'active' : ''
            }`}
          >
            Members
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 mt-4">
        {activeTab === 'leaderboard' && (
          <LeaderboardTab leaderboard={sortedLeaderboard} />
        )}
        {activeTab === 'members' && <MembersTab members={sortedMembers} />}
      </div>
    </div>
  );
}

// ========== LEADERBOARD TAB ==========

interface LeaderboardTabProps {
  leaderboard: {
    odiaId: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    workouts: number;
    volume: number;
    points: number;
  }[];
}

function LeaderboardTab({ leaderboard }: LeaderboardTabProps) {
  if (leaderboard.length === 0) {
    return (
      <div className="text-center py-12">
        <Trophy size={40} className="text-dark-400 mx-auto mb-3" />
        <p className="text-dark-400">No activity this week yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-dark-500 px-3 py-2">
        <span>Rank</span>
        <span className="flex-1 ml-12">Member</span>
        <span className="w-16 text-center">Workouts</span>
        <span className="w-20 text-right">Points</span>
      </div>

      {leaderboard.map((entry, index) => (
        <div
          key={entry.odiaId}
          className={`flex items-center gap-3 p-3 rounded-xl ${
            index === 0
              ? 'bg-yellow-500/10 border border-yellow-500/20'
              : index === 1
              ? 'bg-gray-400/10 border border-gray-400/20'
              : index === 2
              ? 'bg-orange-600/10 border border-orange-600/20'
              : 'bg-dark-50'
          }`}
        >
          {/* Rank */}
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
              index === 0
                ? 'bg-yellow-500 text-dark'
                : index === 1
                ? 'bg-gray-400 text-dark'
                : index === 2
                ? 'bg-orange-600 text-white'
                : 'bg-dark-200 text-dark-400'
            }`}
          >
            {index + 1}
          </div>

          {/* Avatar */}
          <div className="w-10 h-10 rounded-full bg-dark-200 overflow-hidden flex-shrink-0">
            {entry.avatarUrl ? (
              <img
                src={entry.avatarUrl}
                alt={entry.displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <Users size={20} className="text-dark-400 m-2.5" />
            )}
          </div>

          {/* Name */}
          <div className="flex-1 min-w-0">
            <p className="font-medium text-white truncate">{entry.displayName}</p>
            <p className="text-xs text-dark-500">@{entry.username}</p>
          </div>

          {/* Stats */}
          <div className="w-16 text-center">
            <span className="text-white font-medium">{entry.workouts}</span>
          </div>
          <div className="w-20 text-right">
            <span className="text-primary font-bold">{entry.points}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ========== MEMBERS TAB ==========

interface MembersTabProps {
  members: ClubMember[];
}

function MembersTab({ members }: MembersTabProps) {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <Crown size={14} className="text-yellow-400" />;
      case 'admin':
        return <Shield size={14} className="text-blue-400" />;
      default:
        return null;
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'owner':
        return 'Owner';
      case 'admin':
        return 'Admin';
      default:
        return 'Member';
    }
  };

  return (
    <div className="space-y-2">
      {members.map((member) => (
        <div
          key={member.odiaId}
          className="flex items-center gap-3 p-3 bg-dark-50 rounded-xl"
        >
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-dark-200 overflow-hidden flex-shrink-0">
            {member.avatarUrl ? (
              <img
                src={member.avatarUrl}
                alt={member.displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <Users size={24} className="text-dark-400 m-3" />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium text-white truncate">
                {member.displayName}
              </p>
              {getRoleIcon(member.role)}
            </div>
            <p className="text-xs text-dark-500">@{member.username}</p>
          </div>

          {/* Stats */}
          <div className="text-right">
            <div className="flex items-center gap-1.5 text-sm text-dark-400">
              <Flame size={14} className="text-orange-400" />
              <span>{member.stats.currentStreak}d</span>
            </div>
            <p className="text-xs text-dark-500 mt-0.5">
              {member.stats.workoutsThisWeek} workouts
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
