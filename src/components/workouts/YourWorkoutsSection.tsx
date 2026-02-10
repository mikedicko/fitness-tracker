import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Dumbbell,
  LayoutGrid,
  List,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { WorkoutTemplate, MuscleGroup, WorkoutViewMode, WorkoutSortOption } from '../../types';

interface YourWorkoutsSectionProps {
  templates: WorkoutTemplate[];
  loading: boolean;
  onTemplateOptions?: (template: WorkoutTemplate) => void;
}

// Format muscle groups for display
const formatMuscles = (muscles: MuscleGroup[]): string => {
  if (muscles.length === 0) return 'Full Body';
  if (muscles.length <= 2) return muscles.map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(', ');
  return `${muscles.slice(0, 2).map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(', ')} +${muscles.length - 2}`;
};

// Sort options config
const sortOptions: { value: WorkoutSortOption; label: string }[] = [
  { value: 'lastUsed', label: 'Recently Used' },
  { value: 'mostUsed', label: 'Most Used' },
  { value: 'alphabetical', label: 'A-Z' },
  { value: 'recentlyCreated', label: 'Recently Created' },
];

// Local storage keys
const VIEW_MODE_KEY = 'workouts-view-mode';
const SORT_KEY = 'workouts-sort';

export default function YourWorkoutsSection({
  templates,
  loading,
  onTemplateOptions,
}: YourWorkoutsSectionProps) {
  const navigate = useNavigate();

  // View state with localStorage persistence
  const [viewMode, setViewMode] = useState<WorkoutViewMode>(() => {
    const saved = localStorage.getItem(VIEW_MODE_KEY);
    return (saved as WorkoutViewMode) || 'list';
  });

  const [sortBy, setSortBy] = useState<WorkoutSortOption>(() => {
    const saved = localStorage.getItem(SORT_KEY);
    return (saved as WorkoutSortOption) || 'lastUsed';
  });

  const [showSortDropdown, setShowSortDropdown] = useState(false);

  // Persist preferences
  useEffect(() => {
    localStorage.setItem(VIEW_MODE_KEY, viewMode);
  }, [viewMode]);

  useEffect(() => {
    localStorage.setItem(SORT_KEY, sortBy);
  }, [sortBy]);

  // Sort templates
  const sortedTemplates = useMemo(() => {
    const sorted = [...templates];

    switch (sortBy) {
      case 'lastUsed':
        sorted.sort((a, b) => {
          if (!a.lastUsed && !b.lastUsed) return 0;
          if (!a.lastUsed) return 1;
          if (!b.lastUsed) return -1;
          return new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime();
        });
        break;
      case 'mostUsed':
        sorted.sort((a, b) => b.timesCompleted - a.timesCompleted);
        break;
      case 'alphabetical':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'recentlyCreated':
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    return sorted;
  }, [templates, sortBy]);

  const handleRowClick = (template: WorkoutTemplate) => {
    onTemplateOptions?.(template);
  };

  // Loading state
  if (loading) {
    return (
      <div>
        <div className="pt-6 pb-4 flex items-center gap-3">
          <span className="text-xs text-white/40 uppercase tracking-wider font-medium">Your Workouts</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>
        <div className="card text-center py-12">
          <div className="animate-pulse text-dark-500">Loading workouts...</div>
        </div>
      </div>
    );
  }

  // Empty state
  if (templates.length === 0) {
    return (
      <div>
        <div className="pt-6 pb-4 flex items-center gap-3">
          <span className="text-xs text-white/40 uppercase tracking-wider font-medium">Your Workouts</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>
        <div className="empty-state">
          <Dumbbell className="empty-state-icon" />
          <h3 className="empty-state-title">No workout templates</h3>
          <p className="empty-state-text">
            Create your first workout template to save time when starting workouts
          </p>
          <button
            onClick={() => navigate('/workout/new')}
            className="btn-primary mt-4"
          >
            <Plus size={18} />
            Create Workout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Section title */}
      <div className="pt-6 pb-4 flex items-center gap-3">
        <span className="text-xs text-white/40 uppercase tracking-wider font-medium">Your Workouts</span>
        <div className="flex-1 h-px bg-white/10" />
      </div>

      {/* Create new button */}
      <button
        onClick={() => navigate('/workout/new')}
        className="w-full h-[52px] flex items-center justify-center gap-2 mb-4 rounded-xl border border-dashed border-white/20 text-white/60 text-[15px] font-medium hover:text-white hover:border-white/40 active:bg-white/5 transition-all"
      >
        <Plus size={18} />
        Create New Workout
      </button>

      {/* Filter row - below create button */}
      <div className="flex items-center justify-between mb-4">
        {/* Sort dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowSortDropdown(!showSortDropdown)}
            className="h-11 flex items-center gap-2 px-3.5 text-[14px] font-medium text-white/70 rounded-xl border border-white/10 active:bg-white/5 transition-colors"
            style={{
              background: 'rgba(28, 28, 30, 0.6)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              minWidth: '160px',
            }}
          >
            <span className="flex-1 text-left">{sortOptions.find(o => o.value === sortBy)?.label}</span>
            <ChevronDown
              size={16}
              className={`text-white/50 transition-transform duration-200 ${showSortDropdown ? 'rotate-180' : ''}`}
            />
          </button>

          {showSortDropdown && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowSortDropdown(false)}
              />
              <div
                className="absolute left-0 top-full mt-2 z-50 rounded-xl overflow-hidden border border-white/10 min-w-[160px]"
                style={{
                  background: 'rgba(28, 28, 30, 0.95)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
                }}
              >
                {sortOptions.map(option => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSortBy(option.value);
                      setShowSortDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-[14px] hover:bg-white/5 active:bg-white/10 transition-colors ${
                      sortBy === option.value ? 'text-primary' : 'text-white/70'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* View toggle */}
        <div
          className="flex rounded-xl border border-white/10 overflow-hidden"
          style={{
            background: 'rgba(28, 28, 30, 0.6)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <button
            onClick={() => setViewMode('cards')}
            className={`w-11 h-11 flex items-center justify-center transition-colors ${
              viewMode === 'cards'
                ? 'bg-primary/25 border border-primary/30 text-white'
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`w-11 h-11 flex items-center justify-center transition-colors ${
              viewMode === 'list'
                ? 'bg-primary/25 border border-primary/30 text-white'
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* List View - Glass container */}
      {viewMode === 'list' && (
        <div
          className="rounded-2xl overflow-hidden border border-white/10"
          style={{
            background: 'rgba(28, 28, 30, 0.6)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.25)',
          }}
        >
          {sortedTemplates.map((template, index) => (
            <div
              key={template.id}
              onClick={() => handleRowClick(template)}
              className="h-[60px] flex items-center gap-3 px-2.5 cursor-pointer hover:bg-white/5 active:bg-white/10 transition-colors"
              style={{
                borderBottom: index < sortedTemplates.length - 1 ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
              }}
            >
              {/* Icon container */}
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                <Dumbbell size={20} className="text-white/70" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <h4 className="text-white font-semibold text-[16px] truncate">{template.name}</h4>
              </div>

              {/* Usage badge */}
              {template.timesCompleted > 0 && (
                <span className="text-[12px] font-medium text-primary bg-primary/15 px-2 py-1 rounded-md flex-shrink-0">
                  {template.timesCompleted}x
                </span>
              )}

              {/* Chevron indicator */}
              <ChevronRight size={20} className="text-white/30 flex-shrink-0" />
            </div>
          ))}
        </div>
      )}

      {/* Card View */}
      {viewMode === 'cards' && (
        <div className="space-y-3">
          {sortedTemplates.map(template => (
            <div
              key={template.id}
              onClick={() => handleRowClick(template)}
              className="rounded-2xl p-4 border border-white/10 cursor-pointer active:scale-[0.98] transition-transform"
              style={{
                background: 'rgba(28, 28, 30, 0.6)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                boxShadow: '0 4px 24px rgba(0, 0, 0, 0.25)',
              }}
            >
              <div className="flex items-start gap-3">
                {/* Icon */}
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                  <Dumbbell size={20} className="text-white/70" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-white text-[16px]">{template.name}</h3>
                    {template.timesCompleted > 0 && (
                      <span className="text-[12px] font-medium text-primary bg-primary/15 px-2 py-1 rounded-md">
                        {template.timesCompleted}x
                      </span>
                    )}
                  </div>

                  <p className="text-[13px] text-white/50 mb-2">
                    {formatMuscles(template.targetMuscles)}
                  </p>

                  <div className="flex items-center gap-3 text-[13px] text-white/50">
                    <span>{template.exercises.length} exercises</span>
                    {template.estimatedDuration && (
                      <span>~{template.estimatedDuration} min</span>
                    )}
                  </div>
                </div>

                {/* Chevron indicator */}
                <ChevronRight size={20} className="text-white/30 flex-shrink-0 mt-2.5" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
