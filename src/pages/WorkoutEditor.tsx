import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Save,
  X,
  Dumbbell,
  GripVertical,
  Info,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { useWorkoutTemplates } from '../hooks/useWorkouts';
import { useExercises } from '../hooks/useExercises';
import { WorkoutTemplate, WorkoutExercise, MuscleGroup, WorkoutSet } from '../types';
import { generateId, createEmptySet } from '../utils/calculations';
import ExerciseSelector from '../components/workout/ExerciseSelector';
import { db } from '../db/database';

export default function WorkoutEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { createTemplate, updateTemplate } = useWorkoutTemplates();
  const { exercises } = useExercises();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [workoutExercises, setWorkoutExercises] = useState<WorkoutExercise[]>([]);
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [loading, setLoading] = useState(!!id);
  const [exerciseToDelete, setExerciseToDelete] = useState<{ id: string; name: string } | null>(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  // Load existing template if editing
  useEffect(() => {
    if (id) {
      db.workoutTemplates.get(id).then(template => {
        if (template) {
          setName(template.name);
          setDescription(template.description || '');
          setWorkoutExercises(template.exercises);
        }
        setLoading(false);
      });
    }
  }, [id]);

  // Handle exercise passed from navigation state (e.g., from exercise profile)
  useEffect(() => {
    const state = location.state as { exerciseToAdd?: any } | null;
    if (state?.exerciseToAdd && !id) {
      const exercise = state.exerciseToAdd;
      const newExercise: WorkoutExercise = {
        id: generateId(),
        exerciseId: exercise.id,
        exercise: exercise,
        sets: [createEmptySet(1), createEmptySet(2), createEmptySet(3)],
        restSeconds: 90,
        order: 0,
      };
      setWorkoutExercises([newExercise]);
      setExpandedExercise(newExercise.id);
      // Clear the state so refreshing doesn't re-add
      window.history.replaceState({}, document.title);
    }
  }, [location.state, id]);

  const handleAddExercise = (exercise: any) => {
    const newExercise: WorkoutExercise = {
      id: generateId(),
      exerciseId: exercise.id,
      exercise: exercise,
      sets: [createEmptySet(1), createEmptySet(2), createEmptySet(3)],
      restSeconds: 90,
      order: workoutExercises.length,
    };
    setWorkoutExercises([...workoutExercises, newExercise]);
    setExpandedExercise(newExercise.id);
    setShowExerciseSelector(false);
  };

  const handleRemoveExercise = (exerciseId: string) => {
    setWorkoutExercises(workoutExercises.filter(e => e.id !== exerciseId));
    setExerciseToDelete(null);
  };

  const confirmRemoveExercise = (exerciseId: string, exerciseName: string) => {
    setExerciseToDelete({ id: exerciseId, name: exerciseName });
  };

  const handleUpdateExercise = (exerciseId: string, updates: Partial<WorkoutExercise>) => {
    setWorkoutExercises(workoutExercises.map(e =>
      e.id === exerciseId ? { ...e, ...updates } : e
    ));
  };

  const handleAddSet = (exerciseId: string) => {
    setWorkoutExercises(workoutExercises.map(e => {
      if (e.id !== exerciseId) return e;
      return {
        ...e,
        sets: [...e.sets, createEmptySet(e.sets.length + 1)],
      };
    }));
  };

  const handleRemoveSet = (exerciseId: string, setIndex: number) => {
    setWorkoutExercises(workoutExercises.map(e => {
      if (e.id !== exerciseId) return e;
      const newSets = e.sets.filter((_, i) => i !== setIndex);
      return {
        ...e,
        sets: newSets.map((s, i) => ({ ...s, setNumber: i + 1 })),
      };
    }));
  };

  const handleUpdateSet = (exerciseId: string, setIndex: number, updates: Partial<WorkoutSet>) => {
    setWorkoutExercises(workoutExercises.map(e => {
      if (e.id !== exerciseId) return e;
      return {
        ...e,
        sets: e.sets.map((s, i) => i === setIndex ? { ...s, ...updates } : s),
      };
    }));
  };

  const moveExercise = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= workoutExercises.length) return;

    const newExercises = [...workoutExercises];
    [newExercises[index], newExercises[newIndex]] = [newExercises[newIndex], newExercises[index]];
    newExercises.forEach((e, i) => e.order = i);
    setWorkoutExercises(newExercises);
  };

  const getTargetMuscles = (): MuscleGroup[] => {
    const muscles = new Set<MuscleGroup>();
    workoutExercises.forEach(we => {
      we.exercise?.primaryMuscles.forEach(m => muscles.add(m));
    });
    return Array.from(muscles);
  };

  const handleSave = async () => {
    if (!name.trim() || workoutExercises.length === 0) return;

    const templateData = {
      name: name.trim(),
      description: description.trim(),
      exercises: workoutExercises,
      targetMuscles: getTargetMuscles(),
      estimatedDuration: workoutExercises.length * 10, // Rough estimate
      isDeloadTemplate: false,
    };

    if (id) {
      const existing = await db.workoutTemplates.get(id);
      if (existing) {
        await updateTemplate({ ...existing, ...templateData });
      }
    } else {
      await createTemplate(templateData);
    }

    setShowSaveSuccess(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-white/50">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Fixed Header */}
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => navigate('/workouts')}
            className="btn-icon-ghost"
          >
            <X size={20} />
          </button>
          <h1 className="text-lg font-semibold text-white">
            {id ? 'Edit Workout' : 'New Workout'}
          </h1>
          <div className="w-10" /> {/* Spacer for centering */}
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div style={{ height: 'calc(env(safe-area-inset-top, 0px) + 60px)' }} />

      <div className="px-4 py-6 space-y-6 pb-32">
        {/* Workout details */}
        <div className="card space-y-4">
          <div>
            <label className="block text-sm text-dark-500 mb-2">Workout Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g., Push Day, Upper Body A"
              className="w-full bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-white placeholder-dark-500 focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm text-dark-500 mb-2">Description (optional)</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Brief description of this workout..."
              className="w-full bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-white placeholder-dark-500 focus:outline-none focus:border-primary/50 transition-colors resize-none h-24"
            />
          </div>
        </div>

        {/* Exercises list */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">Exercises</h2>
            <span className="text-sm text-dark-500">{workoutExercises.length} exercises</span>
          </div>

          {workoutExercises.length === 0 ? (
            <div className="card text-center py-12">
              <Dumbbell size={32} className="mx-auto mb-3 text-dark-400" />
              <p className="text-dark-500 mb-4">No exercises added yet</p>
              <button
                onClick={() => setShowExerciseSelector(true)}
                className="btn-primary px-6 py-3"
              >
                <Plus size={16} />
                Add Exercise
              </button>
            </div>
          ) : (
            <>
              {workoutExercises.map((workoutExercise, index) => {
                const isExpanded = expandedExercise === workoutExercise.id;
                const exercise = workoutExercise.exercise;

                return (
                  <div
                    key={workoutExercise.id}
                    className={`rounded-2xl p-4 border border-white/10 transition-all ${isExpanded ? 'ring-1 ring-primary/30' : ''}`}
                    style={{ background: 'rgba(28, 28, 30, 0.6)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}
                  >
                    {/* Exercise Header */}
                    <div className="w-full flex items-center gap-3">
                      {/* Clickable area for expand/collapse */}
                      <div
                        onClick={() => setExpandedExercise(isExpanded ? null : workoutExercise.id)}
                        className="flex items-center gap-3 flex-1 cursor-pointer"
                      >
                        {/* Exercise icon */}
                        <div className="w-14 h-14 rounded-xl bg-dark-100 flex items-center justify-center flex-shrink-0">
                          <Dumbbell size={24} className="text-dark-400" />
                        </div>

                        {/* Exercise info */}
                        <div className="flex-1 text-left">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-white">{exercise?.name}</p>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/exercise/${workoutExercise.exerciseId}`);
                              }}
                              className="p-1 rounded-full hover:bg-dark-100 transition-colors"
                            >
                              <Info size={16} className="text-dark-400" />
                            </button>
                          </div>
                          <p className="text-sm text-dark-500">
                            {workoutExercise.sets.length} Sets • {workoutExercise.restSeconds}s rest
                          </p>
                        </div>
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={() => confirmRemoveExercise(workoutExercise.id, exercise?.name || 'this exercise')}
                        className="p-2 text-dark-400 hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>

                      {/* Grip icon for drag reorder */}
                      <div
                        className="flex-shrink-0 p-2 cursor-grab active:cursor-grabbing hover:bg-dark-100 rounded-lg transition-colors"
                        title="Drag to reorder"
                      >
                        <GripVertical size={20} className="text-dark-400" />
                      </div>
                    </div>

                    {/* Expanded content */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-dark-100 space-y-4">
                        {/* Rest time */}
                        <div>
                          <label className="text-xs text-dark-500 mb-2 block">Rest between sets</label>
                          <div className="flex gap-2">
                            {[60, 90, 120, 180].map(seconds => (
                              <button
                                key={seconds}
                                onClick={() => handleUpdateExercise(workoutExercise.id, { restSeconds: seconds })}
                                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                                  workoutExercise.restSeconds === seconds
                                    ? 'bg-primary text-white'
                                    : 'bg-dark-100 text-dark-500 hover:text-white'
                                }`}
                              >
                                {seconds}s
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Sets */}
                        <div>
                          <div className="flex items-center gap-3 text-xs text-dark-500 mb-2">
                            <span className="w-10 text-center">Set</span>
                            <span className="flex-1 text-center">Weight</span>
                            <span className="flex-1 text-center">Reps</span>
                            <span className="w-8"></span>
                          </div>
                          {workoutExercise.sets.map((set, setIndex) => (
                            <div key={set.id} className="flex items-center gap-3 mb-2">
                              <span className="w-10 text-center text-dark-400 font-medium">
                                {set.isWarmup ? 'W' : setIndex + 1}
                              </span>
                              <input
                                type="number"
                                placeholder="lbs"
                                value={set.targetWeight || ''}
                                onChange={e => handleUpdateSet(workoutExercise.id, setIndex, {
                                  targetWeight: Number(e.target.value) || undefined
                                })}
                                className="flex-1 bg-dark-100 border border-dark-200 rounded-xl px-3 py-2.5 text-center text-white placeholder-dark-500 focus:outline-none focus:border-primary/50"
                              />
                              <input
                                type="number"
                                placeholder="reps"
                                value={set.targetReps || ''}
                                onChange={e => handleUpdateSet(workoutExercise.id, setIndex, {
                                  targetReps: Number(e.target.value) || undefined
                                })}
                                className="flex-1 bg-dark-100 border border-dark-200 rounded-xl px-3 py-2.5 text-center text-white placeholder-dark-500 focus:outline-none focus:border-primary/50"
                              />
                              <button
                                onClick={() => handleRemoveSet(workoutExercise.id, setIndex)}
                                disabled={workoutExercise.sets.length <= 1}
                                className="w-8 h-8 flex items-center justify-center text-dark-400 hover:text-error hover:bg-error/10 rounded-lg disabled:opacity-30 transition-colors"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ))}
                          <button
                            onClick={() => handleAddSet(workoutExercise.id)}
                            className="w-full py-2.5 text-sm text-primary hover:bg-primary/10 rounded-xl flex items-center justify-center gap-1 transition-colors"
                          >
                            <Plus size={14} />
                            Add Set
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              <button
                onClick={() => setShowExerciseSelector(true)}
                className="w-full py-4 border border-dashed border-dark-100 rounded-xl flex items-center justify-center gap-2 text-dark-400 hover:text-white hover:border-primary transition-colors"
              >
                <Plus size={18} />
                Add Exercise
              </button>
            </>
          )}
        </div>

      </div>

      {/* Save button */}
      <div
        className="fixed bottom-0 left-0 right-0 px-4 border-t border-white/10"
        style={{
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
          paddingTop: '16px',
          background: 'rgba(13, 13, 16, 0.9)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <button
          onClick={handleSave}
          disabled={!name.trim() || workoutExercises.length === 0}
          className="w-full btn-primary py-4 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save size={18} />
          Save Workout
        </button>
      </div>

      {/* Exercise selector modal */}
      <ExerciseSelector
        isOpen={showExerciseSelector}
        onClose={() => setShowExerciseSelector(false)}
        onSelect={handleAddExercise}
        selectedExerciseIds={workoutExercises.map(e => e.exerciseId)}
      />

      {/* Delete exercise confirmation modal */}
      {exerciseToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setExerciseToDelete(null)}
          />
          <div
            className="relative w-full max-w-sm rounded-2xl p-6 border border-white/10"
            style={{
              background: 'rgba(28, 28, 30, 0.95)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-error/20 flex items-center justify-center mb-4">
                <AlertTriangle size={32} className="text-error" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Remove Exercise?</h3>
              <p className="text-sm text-dark-400 mb-6">
                Are you sure you want to remove <span className="text-white font-medium">{exerciseToDelete.name}</span> from this workout?
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setExerciseToDelete(null)}
                  className="flex-1 py-3 px-4 rounded-xl bg-dark-100 text-white font-medium hover:bg-dark-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleRemoveExercise(exerciseToDelete.id)}
                  className="flex-1 py-3 px-4 rounded-xl bg-error text-white font-medium hover:bg-error/80 transition-colors"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save success confirmation modal */}
      {showSaveSuccess && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => navigate('/workouts')}
          />
          <div
            className="relative w-full max-w-sm rounded-2xl p-6 border border-white/10"
            style={{
              background: 'rgba(28, 28, 30, 0.95)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mb-4">
                <CheckCircle size={32} className="text-success" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Workout Saved!</h3>
              <p className="text-sm text-dark-400 mb-6">
                <span className="text-white font-medium">{name}</span> has been {id ? 'updated' : 'created'} successfully.
              </p>
              <button
                onClick={() => navigate('/workouts')}
                className="w-full py-3 px-4 rounded-xl bg-primary/25 text-white border border-primary/30 font-medium hover:bg-primary/35 transition-colors"
              >
                View Workouts
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
