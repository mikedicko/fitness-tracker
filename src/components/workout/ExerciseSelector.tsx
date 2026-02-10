import { useState, useMemo, useEffect } from 'react';
import { Search, X, Dumbbell, Plus } from 'lucide-react';
import { useExercises } from '../../hooks/useExercises';
import { ExerciseWithStats, MuscleGroup, ExerciseCategory } from '../../types';

interface ExerciseSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (exercise: ExerciseWithStats) => void;
  selectedExerciseIds?: string[];
}

const muscleGroups: MuscleGroup[] = [
  'chest', 'back', 'shoulders', 'biceps', 'triceps',
  'quads', 'hamstrings', 'glutes', 'calves', 'core'
];

const categories: ExerciseCategory[] = [
  'barbell', 'dumbbell', 'cable', 'machine', 'bodyweight'
];

export default function ExerciseSelector({
  isOpen,
  onClose,
  onSelect,
  selectedExerciseIds = [],
}: ExerciseSelectorProps) {
  const { exercises, loading } = useExercises();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const filteredExercises = useMemo(() => {
    let result = exercises;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(e =>
        e.name.toLowerCase().includes(query) ||
        e.primaryMuscles.some(m => m.toLowerCase().includes(query))
      );
    }

    if (selectedMuscle) {
      result = result.filter(e =>
        e.primaryMuscles.includes(selectedMuscle) ||
        e.secondaryMuscles.includes(selectedMuscle)
      );
    }

    if (selectedCategory) {
      result = result.filter(e => e.category === selectedCategory);
    }

    return result;
  }, [exercises, searchQuery, selectedMuscle, selectedCategory]);

  const handleSelect = (exercise: ExerciseWithStats) => {
    onSelect(exercise);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedMuscle(null);
    setSelectedCategory(null);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60 z-50"
        onClick={onClose}
      />

      {/* Bottom Sheet */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl border-t border-white/10 animate-slide-up"
        style={{
          background: 'rgba(28, 28, 30, 0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          maxHeight: '85vh',
          paddingBottom: 'env(safe-area-inset-bottom, 20px)',
        }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 rounded-full bg-dark-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pb-4">
          <h2 className="text-xl font-semibold text-white">Add Exercise</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-dark-100 transition-colors">
            <X size={20} className="text-dark-400" />
          </button>
        </div>

        {/* Content */}
        <div className="px-4">
          {/* Search */}
          <div className="relative mb-4">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" />
            <input
              type="text"
              placeholder="Search exercises..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-dark-100 border border-dark-200 rounded-xl pl-10 pr-10 py-3 text-white placeholder-dark-500 focus:outline-none focus:border-primary/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-white"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Filters - single horizontal scroll */}
          <div className="mb-4 -mx-4 px-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {muscleGroups.map(muscle => (
                <button
                  key={muscle}
                  onClick={() => setSelectedMuscle(selectedMuscle === muscle ? null : muscle)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all whitespace-nowrap flex-shrink-0 ${
                    selectedMuscle === muscle
                      ? 'bg-primary text-white'
                      : 'bg-dark-100 text-dark-400 hover:bg-dark-200'
                  }`}
                >
                  {muscle}
                </button>
              ))}
              <div className="w-px h-6 bg-dark-300 flex-shrink-0 self-center" />
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(selectedCategory === category ? null : category)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all whitespace-nowrap flex-shrink-0 ${
                    selectedCategory === category
                      ? 'bg-primary text-white'
                      : 'bg-dark-100 text-dark-400 hover:bg-dark-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {(searchQuery || selectedMuscle || selectedCategory) && (
            <button
              onClick={clearFilters}
              className="text-sm text-primary hover:text-primary/80 mb-3"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Exercise list */}
        <div className="relative">
          {/* Top fade gradient */}
          <div
            className="absolute top-0 left-0 right-0 h-6 z-10 pointer-events-none"
            style={{ background: 'linear-gradient(to bottom, rgba(28, 28, 30, 0.95), transparent)' }}
          />
          {/* Bottom fade gradient */}
          <div
            className="absolute bottom-0 left-0 right-0 h-8 z-10 pointer-events-none"
            style={{ background: 'linear-gradient(to top, rgba(28, 28, 30, 0.95), transparent)' }}
          />
          <div
            className="overflow-y-auto px-4"
            style={{ maxHeight: 'calc(85vh - 240px)' }}
          >
            <div className="space-y-2 py-4">
            {loading ? (
              <div className="text-center py-8 text-dark-500">Loading exercises...</div>
            ) : filteredExercises.length === 0 ? (
              <div className="text-center py-8 text-dark-500">No exercises found</div>
            ) : (
              filteredExercises.map(exercise => {
                const isSelected = selectedExerciseIds.includes(exercise.id);
                return (
                  <button
                    key={exercise.id}
                    onClick={() => handleSelect(exercise)}
                    disabled={isSelected}
                    className={`w-full p-4 rounded-xl text-left transition-all ${
                      isSelected
                        ? 'bg-primary/20 border border-primary/30 opacity-60'
                        : 'bg-dark-100 hover:bg-dark-200 border border-transparent active:scale-[0.98]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <Dumbbell size={20} className="text-primary" />
                        </div>
                        <div>
                          <h4 className="font-medium text-white">{exercise.name}</h4>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {exercise.primaryMuscles.slice(0, 2).map(muscle => (
                              <span
                                key={muscle}
                                className="text-xs px-1.5 py-0.5 rounded capitalize bg-dark-200 text-dark-400"
                              >
                                {muscle}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      {isSelected ? (
                        <span className="text-xs text-primary font-medium">Added</span>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                          <Plus size={18} className="text-primary" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
