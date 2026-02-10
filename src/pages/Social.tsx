import { useState, useRef, useEffect } from 'react';
import { Users, Flame, Hand, MessageCircle, Zap, Dumbbell, Clock, ChevronLeft, ChevronRight, UserPlus, Search, Bell, User, LayoutGrid } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Check for mockup mode
const isMockupMode = new URLSearchParams(window.location.search).get('mockup') === 'true';
import UserProfileSheet from '../components/social/UserProfileSheet';
import PhotoViewer from '../components/common/PhotoViewer';
import CardCustomizer from '../components/common/CardCustomizer';
import ClubCard, { ClubCardCompact } from '../components/social/ClubCard';
import { useFeed, useFriends } from '../hooks/useSocial';
import { useClubs } from '../hooks/useClubs';
import { useUserSettings } from '../hooks/useStats';
import { useCardConfig } from '../contexts/CardConfigContext';
import { FeedItem, Friend, PRFeedData, WorkoutFeedData, StreakFeedData } from '../types';
import { suggestedUsers, seedDatabase } from '../db/seed';
import { formatNumber } from '../utils/calculations';
import ProfileSheet from '../components/layout/ProfileSheet';

type FeedTab = 'friends' | 'you' | 'clubs';

const CURRENT_USER_ID = 'current-user';

export default function Social() {
  const navigate = useNavigate();
  const { feedItems, toggleHighFive, toggleReaction, loading } = useFeed();
  const { acceptedFriends, sendFriendRequest } = useFriends();
  const { clubs, myClubs, discoverableClubs, joinClub, leaveClub } = useClubs();
  const { settings } = useUserSettings();
  const { feedCards, setFeedCards, resetToDefaults } = useCardConfig();
  const weightUnit = settings?.weightUnit || 'kg';
  const [selectedUser, setSelectedUser] = useState<Friend | null>(null);
  const [followedUsers, setFollowedUsers] = useState<Set<string>>(new Set());
  const [seeding, setSeeding] = useState(true);
  const [selectedTab, setSelectedTab] = useState<FeedTab>('friends');
  const [showProfile, setShowProfile] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);

  // Check if a feed type is visible (for filtering)
  const isFeedTypeVisible = (type: string) => {
    const cardId = type === 'workout' ? 'workouts' : type === 'pr' ? 'prs' : 'streaks';
    const card = feedCards.find(c => c.id === cardId);
    return card?.visible ?? true;
  };

  // Ensure database is seeded when visiting Feed
  useEffect(() => {
    const initSeed = async () => {
      try {
        await seedDatabase();
      } catch (error) {
        console.error('Error seeding database:', error);
      } finally {
        setSeeding(false);
      }
    };
    initSeed();
  }, []);

  // Filter feed items based on selected tab and content type filters
  const filteredFeedItems = feedItems.filter((item) => {
    // First filter by content type (from customizer)
    if (!isFeedTypeVisible(item.type)) {
      return false;
    }

    if (selectedTab === 'friends') {
      // Show all feed items from friends (not the current user)
      return item.odiaId !== CURRENT_USER_ID;
    } else if (selectedTab === 'you') {
      // Show only current user's feed items
      return item.odiaId === CURRENT_USER_ID;
    }
    // Clubs tab shows clubs, not feed items
    return false;
  });

  const handleUserClick = (item: FeedItem) => {
    // Find the friend data for this user
    const friend = acceptedFriends.find(f => f.odiaId === item.odiaId);
    if (friend) {
      setSelectedUser(friend);
    } else {
      // Create a temporary friend object from feed item data
      const tempFriend: Friend = {
        id: item.id,
        odiaId: item.odiaId,
        username: item.username || '',
        displayName: item.displayName || '',
        avatarUrl: item.avatarUrl,
        status: 'accepted',
        stats: {
          totalWorkouts: 0,
          currentStreak: 0,
          longestStreak: 0,
          totalPRs: 0,
        },
        topLifts: {},
      };
      setSelectedUser(tempFriend);
    }
  };

  const handleFollow = (userId: string) => {
    setFollowedUsers(prev => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const handleFollowSuggested = (user: Friend) => {
    setFollowedUsers(prev => {
      const next = new Set(prev);
      next.add(user.odiaId);
      return next;
    });
  };

  const tabs: { key: FeedTab; label: string }[] = [
    { key: 'friends', label: 'Friends' },
    { key: 'you', label: 'You' },
    { key: 'clubs', label: 'Clubs' },
  ];

  if (loading || seeding) {
    return (
      <div className="min-h-screen">
        <FeedHeader
          tabs={tabs}
          selectedTab={selectedTab}
          onTabChange={setSelectedTab}
          settings={settings}
          onProfileClick={() => setShowProfile(true)}
          onSearchClick={() => navigate('/search')}
          onNotificationsClick={() => navigate('/notifications')}
          onCustomizerClick={() => setShowCustomizer(true)}
        />
        <div style={{ height: isMockupMode ? 'calc(env(safe-area-inset-top, 0px) + 166px)' : 'calc(env(safe-area-inset-top, 0px) + 116px)' }} />
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      <FeedHeader
        tabs={tabs}
        selectedTab={selectedTab}
        onTabChange={setSelectedTab}
        settings={settings}
        onProfileClick={() => setShowProfile(true)}
        onSearchClick={() => navigate('/search')}
        onNotificationsClick={() => navigate('/notifications')}
        onCustomizerClick={() => setShowCustomizer(true)}
      />

      {/* Spacer for fixed header */}
      <div style={{ height: isMockupMode ? 'calc(env(safe-area-inset-top, 0px) + 166px)' : 'calc(env(safe-area-inset-top, 0px) + 116px)' }} />

      <div className="px-4 py-4 space-y-4">
        {/* Activity Feed (Friends or You tab) */}
        {selectedTab !== 'clubs' && (
          <>
            {filteredFeedItems.length === 0 ? (
              selectedTab === 'you' ? <EmptyYouFeed /> : <EmptyFeed />
            ) : (
              <div className="space-y-4">
                {filteredFeedItems.map((item, index) => (
                  <div key={item.id}>
                    <FeedCard
                      item={item}
                      onHighFive={() => toggleHighFive(item.id)}
                      onReaction={() => toggleReaction(item.id)}
                      onUserClick={() => handleUserClick(item)}
                      weightUnit={weightUnit}
                    />
                    {/* Insert "Who to Follow" after every 25 items (only on Friends tab) */}
                    {selectedTab === 'friends' && (index + 1) % 25 === 0 && index < filteredFeedItems.length - 1 && (
                      <div className="mt-4">
                        <WhoToFollowCarousel
                          users={suggestedUsers.slice(Math.floor(index / 25) % suggestedUsers.length)}
                          followedUsers={followedUsers}
                          onFollow={handleFollowSuggested}
                          onUserClick={setSelectedUser}
                          compact
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Clubs Tab */}
        {selectedTab === 'clubs' && (
          <ClubsContent
            myClubs={myClubs}
            discoverableClubs={discoverableClubs}
            onJoin={joinClub}
            onLeave={leaveClub}
            onClubClick={(clubId) => navigate(`/club/${clubId}`)}
          />
        )}
      </div>

      {/* User Profile Sheet */}
      <UserProfileSheet
        user={selectedUser}
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        onFollow={handleFollow}
        isFollowing={selectedUser ? followedUsers.has(selectedUser.odiaId) || acceptedFriends.some(f => f.odiaId === selectedUser.odiaId) : false}
      />

      {/* Profile Sheet */}
      <ProfileSheet isOpen={showProfile} onClose={() => setShowProfile(false)} />

      {/* Feed Filter Customizer */}
      {showCustomizer && (
        <CardCustomizer
          cards={feedCards}
          onSave={setFeedCards}
          onClose={() => setShowCustomizer(false)}
          onReset={() => resetToDefaults('feed')}
          title="Filter Feed"
          disableDrag
        />
      )}
    </div>
  );
}

// ========== WHO TO FOLLOW CAROUSEL ==========

interface WhoToFollowCarouselProps {
  users: Friend[];
  followedUsers: Set<string>;
  onFollow: (user: Friend) => void;
  onUserClick: (user: Friend) => void;
  compact?: boolean;
}

function WhoToFollowCarousel({ users, followedUsers, onFollow, onUserClick, compact }: WhoToFollowCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -200 : 200;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="card p-0 overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h3 className="text-sm font-semibold text-white">
          {compact ? 'More people to follow' : 'Who to follow'}
        </h3>
        <div className="flex gap-1">
          <button
            onClick={() => scroll('left')}
            className="p-1.5 rounded-lg bg-dark-100 text-dark-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-1.5 rounded-lg bg-dark-100 text-dark-400 hover:text-white transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto px-4 pb-4 scrollbar-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {users.map(user => (
          <SuggestedUserCard
            key={user.id}
            user={user}
            isFollowing={followedUsers.has(user.odiaId)}
            onFollow={() => onFollow(user)}
            onClick={() => onUserClick(user)}
          />
        ))}
      </div>
    </div>
  );
}

interface SuggestedUserCardProps {
  user: Friend;
  isFollowing: boolean;
  onFollow: () => void;
  onClick: () => void;
}

function SuggestedUserCard({ user, isFollowing, onFollow, onClick }: SuggestedUserCardProps) {
  return (
    <div className="flex-shrink-0 w-36 bg-dark-50 rounded-xl p-3 text-center">
      <button onClick={onClick} className="w-full">
        <div className="w-14 h-14 rounded-full bg-dark-200 mx-auto mb-2 overflow-hidden">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.displayName} className="w-full h-full object-cover" />
          ) : (
            <Users size={28} className="text-dark-400 m-3" />
          )}
        </div>
        <p className="font-medium text-white text-sm truncate">{user.displayName}</p>
        <p className="text-xs text-dark-400 truncate">@{user.username}</p>
        <p className="text-xs text-dark-500 mt-1">
          {user.stats.totalWorkouts} workouts
        </p>
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onFollow();
        }}
        className={`mt-2 w-full py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1 ${
          isFollowing
            ? 'bg-dark-200 text-dark-400'
            : 'bg-primary/25 text-white border border-primary/30 hover:bg-primary/35'
        }`}
      >
        {isFollowing ? 'Following' : <><UserPlus size={12} /> Follow</>}
      </button>
    </div>
  );
}

// ========== FEED CARD ==========

interface FeedCardProps {
  item: FeedItem;
  onHighFive: () => void;
  onReaction: () => void;
  onUserClick: () => void;
  weightUnit: string;
}

function FeedCard({ item, onHighFive, onReaction, onUserClick, weightUnit }: FeedCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [showPhotoViewer, setShowPhotoViewer] = useState(false);
  const hasHighFived = item.highFives.includes('current-user');
  const hasReacted = item.reactions.some(r => r.odiaId === 'current-user');

  const getTimeAgo = (date: Date) => {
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

  const renderContent = () => {
    switch (item.type) {
      case 'workout': {
        const data = item.data as WorkoutFeedData;
        return (
          <div className="mt-3">
            {/* Caption */}
            {data.caption && (
              <p className="text-white mb-3">{data.caption}</p>
            )}

            {/* Photo */}
            {data.photoUrl && (
              <button
                onClick={() => setShowPhotoViewer(true)}
                className="w-full mb-3 rounded-xl overflow-hidden"
              >
                <img
                  src={data.photoUrl}
                  alt="Workout photo"
                  className="w-full max-h-80 object-cover"
                />
              </button>
            )}

            <div className="flex items-center gap-2 mb-2">
              <Dumbbell size={16} className="text-primary" />
              <span className="font-semibold text-white">{data.workoutName}</span>
              {data.prCount > 0 && (
                <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Zap size={10} />{data.prCount} PR{data.prCount > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-dark-400">
              <span className="flex items-center gap-1">
                <Clock size={14} />
                {data.duration} min
              </span>
              <span>{formatNumber(data.totalVolume)} {weightUnit}</span>
              <span>{data.exerciseCount} exercises</span>
            </div>
            <div className="mt-3 p-3 bg-dark-50 rounded-xl">
              <div className="text-xs text-dark-500 mb-1">Top lift</div>
              <div className="text-sm text-white">
                {data.topExercise.name} · {data.topExercise.sets} @ {data.topExercise.weight}
              </div>
            </div>
          </div>
        );
      }
      case 'pr': {
        const data = item.data as PRFeedData;
        return (
          <div className="mt-3 p-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
                <Zap size={16} className="text-yellow-400" />
              </div>
              <span className="font-semibold text-yellow-400">New Personal Record!</span>
            </div>
            <div className="text-lg font-bold text-white mb-1">{data.exerciseName}</div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">{data.newWeight}</span>
              <span className="text-dark-400">{data.unit} × {data.reps} rep{data.reps > 1 ? 's' : ''}</span>
            </div>
            {data.previousWeight && (
              <div className="text-sm text-green-400 mt-2">
                +{data.newWeight - data.previousWeight} {data.unit} improvement
              </div>
            )}
          </div>
        );
      }
      case 'streak': {
        const data = item.data as StreakFeedData;
        return (
          <div className="mt-3 p-4 bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-xl">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-orange-500/20 flex items-center justify-center">
                <Flame size={28} className="text-orange-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{data.streakDays} Day Streak!</div>
                <div className="text-sm text-dark-400">{data.message}</div>
              </div>
            </div>
          </div>
        );
      }
      default:
        return null;
    }
  };

  const getActivityLabel = () => {
    switch (item.type) {
      case 'workout':
        return 'completed a workout';
      case 'pr':
        return 'hit a new PR';
      case 'streak':
        return 'reached a streak milestone';
      default:
        return '';
    }
  };

  return (
    <div className="card">
      {/* Header with clickable avatar */}
      <div className="flex items-center gap-3">
        <button
          onClick={onUserClick}
          className="w-11 h-11 rounded-full bg-dark-200 flex items-center justify-center overflow-hidden ring-2 ring-transparent hover:ring-primary/50 transition-all"
        >
          {item.avatarUrl ? (
            <img src={item.avatarUrl} alt={item.displayName} className="w-full h-full object-cover" />
          ) : (
            <Users size={22} className="text-dark-400" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <button onClick={onUserClick} className="font-semibold text-white hover:text-primary transition-colors">
              {item.displayName}
            </button>
            <span className="text-dark-500 text-sm">{getActivityLabel()}</span>
          </div>
          <div className="text-xs text-dark-500">{getTimeAgo(item.timestamp)}</div>
        </div>
      </div>

      {/* Content */}
      {renderContent()}

      {/* Social Stats */}
      {(item.highFives.length > 0 || item.reactions.length > 0 || item.comments.length > 0) && (
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-dark-100 text-xs text-dark-400">
          {item.highFives.length > 0 && (
            <span>{item.highFives.length} high five{item.highFives.length !== 1 ? 's' : ''}</span>
          )}
          {item.reactions.length > 0 && (
            <span>{item.reactions.length} reaction{item.reactions.length !== 1 ? 's' : ''}</span>
          )}
          {item.comments.length > 0 && (
            <button onClick={() => setShowComments(!showComments)} className="hover:text-white">
              {item.comments.length} comment{item.comments.length !== 1 ? 's' : ''}
            </button>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 mt-3 pt-3 border-t border-dark-100">
        <button
          onClick={onHighFive}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors
            ${hasHighFived ? 'bg-primary/20 text-primary' : 'text-dark-400 hover:bg-dark-100 hover:text-white'}`}
        >
          <Hand size={18} />
          High Five
        </button>
        <button
          onClick={onReaction}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors
            ${hasReacted ? 'bg-orange-500/20 text-orange-400' : 'text-dark-400 hover:bg-dark-100 hover:text-white'}`}
        >
          <Flame size={18} />
          Fire
        </button>
        <button
          onClick={() => setShowComments(!showComments)}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium text-dark-400 hover:bg-dark-100 hover:text-white transition-colors"
        >
          <MessageCircle size={18} />
          Comment
        </button>
      </div>

      {/* Comments */}
      {showComments && item.comments.length > 0 && (
        <div className="mt-3 pt-3 border-t border-dark-100 space-y-3">
          {item.comments.map(comment => (
            <div key={comment.id} className="flex gap-2">
              <div className="w-8 h-8 rounded-full bg-dark-200 flex-shrink-0 overflow-hidden">
                {comment.avatarUrl ? (
                  <img src={comment.avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Users size={14} className="text-dark-400 m-2" />
                )}
              </div>
              <div className="flex-1 bg-dark-50 rounded-xl px-3 py-2">
                <span className="font-medium text-white text-sm">{comment.displayName}</span>
                <p className="text-sm text-dark-300">{comment.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Photo Viewer */}
      {item.type === 'workout' && (item.data as WorkoutFeedData).photoUrl && (
        <PhotoViewer
          isOpen={showPhotoViewer}
          onClose={() => setShowPhotoViewer(false)}
          photoUrl={(item.data as WorkoutFeedData).photoUrl!}
        />
      )}
    </div>
  );
}

// ========== FEED HEADER ==========

interface FeedHeaderProps {
  tabs: { key: FeedTab; label: string }[];
  selectedTab: FeedTab;
  onTabChange: (tab: FeedTab) => void;
  settings: any;
  onProfileClick: () => void;
  onSearchClick: () => void;
  onNotificationsClick: () => void;
  onCustomizerClick: () => void;
}

function FeedHeader({
  tabs,
  selectedTab,
  onTabChange,
  settings,
  onProfileClick,
  onSearchClick,
  onNotificationsClick,
  onCustomizerClick,
}: FeedHeaderProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
      style={{
        background: 'rgba(28, 28, 30, 0.6)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        paddingTop: isMockupMode ? 'calc(env(safe-area-inset-top, 0px) + 50px)' : 'env(safe-area-inset-top, 0px)',
        paddingLeft: '16px',
        paddingRight: 'max(1rem, env(safe-area-inset-right, 0px))',
      }}
    >
      {/* Top row - Nav */}
      <div className="flex items-center justify-between" style={{ height: '68px' }}>
        <img src="/strada-logo.png" alt="Strada" className="h-[24px] flex-shrink-0 brightness-0 invert" />
        <div className="flex items-center gap-1">
          <button
            onClick={onSearchClick}
            className="btn-icon-ghost flex-shrink-0"
          >
            <Search size={22} />
          </button>
          <button
            onClick={onNotificationsClick}
            className="btn-icon-ghost flex-shrink-0"
          >
            <Bell size={22} />
          </button>
          <button
            onClick={onCustomizerClick}
            className="btn-icon-ghost flex-shrink-0"
          >
            <LayoutGrid size={22} />
          </button>
          <button
            onClick={onProfileClick}
            className="avatar flex-shrink-0 ml-1 overflow-hidden"
          >
            {settings?.profilePicture ? (
              <img
                src={settings.profilePicture}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={20} />
            )}
          </button>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="pb-3">
        <div className="period-selector">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className={`period-pill flex-1 ${
                selectedTab === tab.key ? 'active' : ''
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

// ========== CLUBS CONTENT ==========

interface ClubsContentProps {
  myClubs: any[];
  discoverableClubs: any[];
  onJoin: (clubId: string) => void;
  onLeave: (clubId: string) => void;
  onClubClick: (clubId: string) => void;
}

function ClubsContent({ myClubs, discoverableClubs, onJoin, onLeave, onClubClick }: ClubsContentProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -200 : 200;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-6">
      {/* My Clubs */}
      {myClubs.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">My Clubs</h2>
          <div className="space-y-3">
            {myClubs.map((club) => (
              <ClubCard
                key={club.id}
                club={club}
                isMember={true}
                onLeave={() => onLeave(club.id)}
                onClick={() => onClubClick(club.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Discover Clubs */}
      {discoverableClubs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-white">Discover Clubs</h2>
            {discoverableClubs.length > 3 && (
              <div className="flex gap-1">
                <button
                  onClick={() => scroll('left')}
                  className="p-1.5 rounded-lg bg-dark-100 text-dark-400 hover:text-white transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => scroll('right')}
                  className="p-1.5 rounded-lg bg-dark-100 text-dark-400 hover:text-white transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Horizontal scroll for discover */}
          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto scrollbar-hide pb-2"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {discoverableClubs.map((club) => (
              <ClubCardCompact
                key={club.id}
                club={club}
                isMember={false}
                onJoin={() => onJoin(club.id)}
                onClick={() => onClubClick(club.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {myClubs.length === 0 && discoverableClubs.length === 0 && (
        <div className="text-center py-16">
          <div className="w-20 h-20 rounded-full bg-dark-100 flex items-center justify-center mx-auto mb-4">
            <Users size={40} className="text-dark-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No clubs yet</h3>
          <p className="text-dark-400 max-w-xs mx-auto">
            Clubs are a great way to train with friends and track progress together.
          </p>
        </div>
      )}
    </div>
  );
}

// ========== EMPTY STATES ==========

function EmptyFeed() {
  return (
    <div className="text-center py-16">
      <div className="w-20 h-20 rounded-full bg-dark-100 flex items-center justify-center mx-auto mb-4">
        <Users size={40} className="text-dark-400" />
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">Your feed is empty</h3>
      <p className="text-dark-400 max-w-xs mx-auto">
        Follow friends to see their workouts, PRs, and milestones in your feed.
      </p>
    </div>
  );
}

function EmptyYouFeed() {
  return (
    <div className="text-center py-16">
      <div className="w-20 h-20 rounded-full bg-dark-100 flex items-center justify-center mx-auto mb-4">
        <Dumbbell size={40} className="text-dark-400" />
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">No activity yet</h3>
      <p className="text-dark-400 max-w-xs mx-auto">
        Complete a workout to see your activity here.
      </p>
    </div>
  );
}
