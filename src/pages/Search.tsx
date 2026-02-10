import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search as SearchIcon,
  ArrowLeft,
  X,
  Dumbbell,
  Calendar,
  TrendingUp,
  Clock,
  Users,
} from 'lucide-react';
import { useExercises } from '../hooks/useExercises';
import { useWorkoutTemplates, useWorkoutSessions } from '../hooks/useWorkouts';
import { useUserDiscovery } from '../hooks/useUserDiscovery';
import { useUserSettings } from '../hooks/useStats';
import { formatDuration } from '../utils/calculations';
import UserSearchCard from '../components/social/UserSearchCard';

type SearchTab = 'all' | 'exercises' | 'workouts' | 'history' | 'people';

export default function Search() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab>('all');
  const { exercises } = useExercises();
  const { templates } = useWorkoutTemplates();
  const { sessions } = useWorkoutSessions();
  const { searchUsers, getSuggestedUsers, followUser, unfollowUser } = useUserDiscovery();
  const { settings } = useUserSettings();
  const weightUnit = settings?.weightUnit || 'kg';

  const filteredExercises = useMemo(() => {
    if (!query.trim()) return exercises.slice(0, 5);
    const q = query.toLowerCase();
    return exercises.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        e.category.toLowerCase().includes(q)
    );
  }, [exercises, query]);

  const filteredTemplates = useMemo(() => {
    if (!query.trim()) return templates.slice(0, 3);
    const q = query.toLowerCase();
    return templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.targetMuscles.some((m) => m.toLowerCase().includes(q))
    );
  }, [templates, query]);

  const filteredSessions = useMemo(() => {
    if (!query.trim()) return sessions.slice(0, 3);
    const q = query.toLowerCase();
    return sessions.filter((s) => s.name.toLowerCase().includes(q));
  }, [sessions, query]);

  // Filter/get users for people tab
  const filteredUsers = useMemo(() => {
    if (!query.trim()) return getSuggestedUsers(10);
    return searchUsers(query);
  }, [query, searchUsers, getSuggestedUsers]);

  const tabs: { id: SearchTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'exercises', label: 'Exercises' },
    { id: 'workouts', label: 'Templates' },
    { id: 'history', label: 'History' },
    { id: 'people', label: 'People' },
  ];

  const showExercises = activeTab === 'all' || activeTab === 'exercises';
  const showTemplates = activeTab === 'all' || activeTab === 'workouts';
  const showHistory = activeTab === 'all' || activeTab === 'history';
  const showPeople = activeTab === 'all' || activeTab === 'people';

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => navigate(-1)} className="btn-icon-ghost">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 relative">
            <SearchIcon
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exercises, workouts..."
              className="input pl-10 pr-10"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-white"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 px-4 pb-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-white'
                  : 'bg-dark-100 text-dark-400 hover:bg-dark-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Spacer for fixed header */}
      <div className="h-28" />

      <div className="px-4 py-4 space-y-6">
        {/* Exercises */}
        {showExercises && filteredExercises.length > 0 && (
          <div>
            <h2 className="text-sm text-dark-500 uppercase tracking-wider mb-3">
              Exercises
            </h2>
            <div className="space-y-2">
              {filteredExercises.slice(0, activeTab === 'exercises' ? 20 : 5).map((exercise) => (
                <button
                  key={exercise.id}
                  className="w-full card flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Dumbbell size={18} className="text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-white">{exercise.name}</p>
                    <p className="text-xs text-dark-500 capitalize">
                      {exercise.primaryMuscles.join(', ')}
                    </p>
                  </div>
                  {exercise.lastWeight && (
                    <div className="text-right">
                      <p className="text-sm text-primary font-medium">
                        {exercise.lastWeight} {weightUnit}
                      </p>
                      <p className="text-xs text-dark-500">Last used</p>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Templates */}
        {showTemplates && filteredTemplates.length > 0 && (
          <div>
            <h2 className="text-sm text-dark-500 uppercase tracking-wider mb-3">
              Workout Templates
            </h2>
            <div className="space-y-2">
              {filteredTemplates.slice(0, activeTab === 'workouts' ? 10 : 3).map((template) => (
                <button
                  key={template.id}
                  onClick={() => navigate(`/workout/active/${template.id}`)}
                  className="w-full card flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <Calendar size={18} className="text-blue-400" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-white">{template.name}</p>
                    <p className="text-xs text-dark-500">
                      {template.exercises.length} exercises
                      {template.timesCompleted > 0 &&
                        ` • ${template.timesCompleted}x completed`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* History */}
        {showHistory && filteredSessions.length > 0 && (
          <div>
            <h2 className="text-sm text-dark-500 uppercase tracking-wider mb-3">
              Workout History
            </h2>
            <div className="space-y-2">
              {filteredSessions.slice(0, activeTab === 'history' ? 15 : 3).map((session) => (
                <button
                  key={session.id}
                  onClick={() => navigate(`/workout/history/${session.id}`)}
                  className="w-full card flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center flex-shrink-0">
                    <TrendingUp size={18} className="text-green-400" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-white">{session.name}</p>
                    <p className="text-xs text-dark-500">
                      {new Date(session.startTime).toLocaleDateString()} •{' '}
                      {session.exercises.length} exercises
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-dark-400">
                      <Clock size={12} className="inline mr-1" />
                      {session.duration ? formatDuration(session.duration) : '-'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* People */}
        {showPeople && filteredUsers.length > 0 && (
          <div>
            <h2 className="text-sm text-dark-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Users size={14} />
              {query ? 'People' : 'Suggested People'}
            </h2>
            <div className="space-y-3">
              {filteredUsers.slice(0, activeTab === 'people' ? 20 : 5).map((user) => (
                <UserSearchCard
                  key={user.odiaId}
                  user={user}
                  isFollowing={user.isFollowing}
                  isPending={user.isPending}
                  onFollow={followUser}
                  onUnfollow={unfollowUser}
                />
              ))}
            </div>
          </div>
        )}

        {/* No results */}
        {query &&
          filteredExercises.length === 0 &&
          filteredTemplates.length === 0 &&
          filteredSessions.length === 0 &&
          filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <SearchIcon size={48} className="mx-auto text-dark-300 mb-4" />
              <p className="text-dark-500">No results found for "{query}"</p>
            </div>
          )}
      </div>
    </div>
  );
}
