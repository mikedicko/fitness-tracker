import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

// Check for mockup mode
const isMockupMode = new URLSearchParams(window.location.search).get('mockup') === 'true';
import {
  MoreVertical,
  X,
  Plus,
  Check,
  Trophy,
  Clock,
  Dumbbell,
  AlertTriangle,
  GripVertical,
  Trash2,
  Pencil,
  Sparkles,
  Trash,
  Thermometer,
  Zap,
  Flame,
  Timer,
  Coffee,
  Info,
} from 'lucide-react';
import { useActiveWorkout } from '../hooks/useWorkouts';
import { useExercises } from '../hooks/useExercises';
import { useRestTimer, useStopwatch } from '../hooks/useTimer';
import { useUserSettings } from '../hooks/useStats';
import { useFeed } from '../hooks/useSocial';
import { WorkoutExercise, WorkoutSet, PersonalRecord, WorkoutSession } from '../types';
import { formatDuration, generateId, createEmptySet, formatNumber } from '../utils/calculations';
import { db } from '../db/database';
import BottomSheet from '../components/common/BottomSheet';
import SetLogger from '../components/workout/SetLogger';
import ExerciseSelector from '../components/workout/ExerciseSelector';
import PostWorkoutShareSheet from '../components/workout/PostWorkoutShareSheet';

export default function ActiveWorkout() {
  const navigate = useNavigate();
  const { templateId } = useParams();
  const { exercises } = useExercises();
  const { settings } = useUserSettings();
  const weightUnit = settings?.weightUnit || 'kg';

  const {
    activeWorkout,
    currentExerciseIndex,
    startWorkout,
    addExercise,
    removeExercise,
    reorderExercises,
    updateSet,
    addSet,
    removeSet,
    finishWorkout,
    cancelWorkout,
    goToExercise,
    isActive,
  } = useActiveWorkout();

  const restTimer = useRestTimer(settings.defaultRestSeconds);
  const workoutTimer = useStopwatch();
  const { createWorkoutFeedItem } = useFeed();

  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [showShareSheet, setShowShareSheet] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDeleteExerciseModal, setShowDeleteExerciseModal] = useState(false);
  const [exerciseToDelete, setExerciseToDelete] = useState<string | null>(null);
  const [showUndoModal, setShowUndoModal] = useState(false);
  const [setToUndo, setSetToUndo] = useState<{ exerciseId: string; setId: string } | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [workoutNotes, setWorkoutNotes] = useState('');
  const [workoutRating, setWorkoutRating] = useState(0);
  const [finishResult, setFinishResult] = useState<{ workout: any; prs: PersonalRecord[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const [activeSetId, setActiveSetId] = useState<string | null>(null);
  const [draggedExercise, setDraggedExercise] = useState<string | null>(null);
  const [dragOverExercise, setDragOverExercise] = useState<string | null>(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [selectedExerciseForModal, setSelectedExerciseForModal] = useState<WorkoutExercise | null>(null);
  const [exerciseNotes, setExerciseNotes] = useState<Record<string, string>>({});
  const [setStartTime, setSetStartTime] = useState<Date | null>(null);
  const [setElapsedSeconds, setSetElapsedSeconds] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Set timer - track elapsed time when a set is active
  useEffect(() => {
    let interval: number | null = null;
    if (activeSetId && setStartTime) {
      interval = window.setInterval(() => {
        setSetElapsedSeconds(Math.floor((Date.now() - setStartTime.getTime()) / 1000));
      }, 1000);
    } else {
      setSetElapsedSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeSetId, setStartTime]);

  // Initialize workout
  useEffect(() => {
    const initWorkout = async () => {
      if (templateId) {
        const template = await db.workoutTemplates.get(templateId);
        if (template) {
          const populatedExercises = await Promise.all(
            template.exercises.map(async (ex) => {
              const exerciseData = await db.exercises.get(ex.exerciseId);
              return { ...ex, exercise: exerciseData };
            })
          );
          startWorkout({ ...template, exercises: populatedExercises });
        }
      } else {
        // Quick start - start workout and show exercise selector
        startWorkout();
        setShowExerciseSelector(true);
      }
      setLoading(false);
    };

    if (!isActive) {
      initWorkout();
    } else {
      setLoading(false);
    }
  }, [templateId]);

  // Auto-expand first exercise only after workout is started
  useEffect(() => {
    if (workoutStarted && activeWorkout?.exercises[0] && !expandedExercise) {
      setExpandedExercise(activeWorkout.exercises[0].id);
    }
  }, [activeWorkout, workoutStarted]);

  const currentExercise = activeWorkout?.exercises[currentExerciseIndex];

  const handleCompleteSet = (exerciseId: string, setId: string) => {
    const exercise = activeWorkout?.exercises.find(e => e.id === exerciseId);
    if (!exercise) return;
    const set = exercise.sets.find(s => s.id === setId);
    if (!set) return;

    const isCompleting = !set.completed;
    updateSet(exerciseId, setId, { completed: isCompleting });

    if (isCompleting && settings.enableRestTimer) {
      restTimer.start(exercise.restSeconds);
    }
  };

  const handleAddExercise = async (exercise: any) => {
    const newExercise: WorkoutExercise = {
      id: generateId(),
      exerciseId: exercise.id,
      exercise: exercise,
      sets: [createEmptySet(1), createEmptySet(2), createEmptySet(3)],
      restSeconds: settings.defaultRestSeconds,
      order: activeWorkout?.exercises.length || 0,
    };
    addExercise(newExercise);
    setShowExerciseSelector(false);
    setExpandedExercise(newExercise.id);
  };

  const handleFinish = async () => {
    const result = await finishWorkout(workoutNotes, workoutRating);
    workoutTimer.reset();
    if (result) {
      setFinishResult(result);
      setShowFinishModal(false);
      // Show share sheet after workout is finished
      setShowShareSheet(true);
    }
  };

  const handleShare = async (caption: string, photoUrl: string | undefined) => {
    if (finishResult) {
      await createWorkoutFeedItem(finishResult.workout as WorkoutSession, caption, photoUrl);
    }
    setShowShareSheet(false);
  };

  const handleSkipShare = () => {
    setShowShareSheet(false);
  };

  const handleCancel = () => {
    cancelWorkout();
    workoutTimer.reset();
    navigate('/');
  };

  const handleDeleteExerciseClick = (exerciseId: string) => {
    setExerciseToDelete(exerciseId);
    setShowDeleteExerciseModal(true);
  };

  const handleConfirmDeleteExercise = () => {
    if (exerciseToDelete) {
      removeExercise(exerciseToDelete);
      if (expandedExercise === exerciseToDelete) {
        setExpandedExercise(null);
      }
    }
    setShowDeleteExerciseModal(false);
    setExerciseToDelete(null);
  };

  // Start a set - makes it active
  const handleStartSet = (exerciseId: string, setId: string) => {
    setActiveSetId(setId);
    setExpandedExercise(exerciseId);
    setSetStartTime(new Date());
    // Also start the workout if not already started
    if (!workoutStarted) {
      setWorkoutStarted(true);
    }
    // Stop rest timer if running
    if (restTimer.isRunning) {
      restTimer.stop();
    }
  };

  // Open undo confirmation modal
  const handleUndoSetClick = (exerciseId: string, setId: string) => {
    setSetToUndo({ exerciseId, setId });
    setShowUndoModal(true);
  };

  // Confirm undo - reset the set
  const handleConfirmUndoSet = () => {
    if (setToUndo) {
      updateSet(setToUndo.exerciseId, setToUndo.setId, {
        completed: false,
        actualReps: undefined,
        actualWeight: undefined,
      });
    }
    setShowUndoModal(false);
    setSetToUndo(null);
  };

  // Calculate total progress
  const totalSets = activeWorkout?.exercises.reduce((sum, ex) => sum + ex.sets.length, 0) || 0;
  const completedSets = activeWorkout?.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter(s => s.completed).length, 0
  ) || 0;
  const progressPercent = totalSets > 0 ? (completedSets / totalSets) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-dark-500">Loading workout...</div>
      </div>
    );
  }

  // Show share sheet after workout is finished
  if (finishResult && showShareSheet) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-8">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
            <Check size={32} className="text-green-400" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Workout Finished!</h2>
          <p className="text-dark-400 mb-4">Share your progress with friends</p>
        </div>

        <PostWorkoutShareSheet
          isOpen={showShareSheet}
          onClose={() => setShowShareSheet(false)}
          onShare={handleShare}
          onSkip={handleSkipShare}
          workoutName={finishResult.workout.name}
          prs={finishResult.prs}
          duration={finishResult.workout.duration || 0}
          totalVolume={finishResult.workout.totalVolume}
          weightUnit={weightUnit}
        />
      </div>
    );
  }

  // Show completion screen (after share sheet is closed)
  if (finishResult && !showShareSheet) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm text-center">
          {finishResult.prs.length > 0 ? (
            <>
              <div className="w-20 h-20 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-6">
                <Trophy size={40} className="text-yellow-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">New Records!</h2>
              <p className="text-dark-500 mb-6">
                You crushed {finishResult.prs.length} PR{finishResult.prs.length > 1 ? 's' : ''}!
              </p>
            </>
          ) : (
            <>
              <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                <Check size={40} className="text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Workout Complete!</h2>
              <p className="text-dark-500 mb-6">Great work! Keep pushing.</p>
            </>
          )}

          {finishResult.prs.length > 0 && (
            <div className="space-y-2 mb-6">
              {finishResult.prs.slice(0, 5).map(pr => (
                <div key={pr.id} className="card bg-gradient-to-r from-yellow-500/10 to-transparent border border-yellow-500/20">
                  <div className="font-medium text-yellow-400">{pr.exerciseName}</div>
                  <div className="text-sm text-dark-400">
                    {pr.type === 'weight' && `${pr.value} ${weightUnit} × ${pr.reps} reps`}
                    {pr.type === 'reps' && `${pr.value} reps @ ${pr.weight} ${weightUnit}`}
                    {pr.type === 'estimated1rm' && `${pr.value} ${weightUnit} estimated 1RM`}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="card text-center">
              <div className="stat-value text-primary">
                {finishResult.workout.duration ? formatDuration(finishResult.workout.duration) : '-'}
              </div>
              <div className="text-xs text-dark-500">Duration</div>
            </div>
            <div className="card text-center">
              <div className="stat-value text-primary">{finishResult.workout.totalSets}</div>
              <div className="text-xs text-dark-500">Sets</div>
            </div>
            <div className="card text-center">
              <div className="stat-value text-primary">
                {formatNumber(finishResult.workout.totalVolume)}
              </div>
              <div className="text-xs text-dark-500">{weightUnit}</div>
            </div>
          </div>

          <button onClick={() => navigate('/')} className="btn-primary w-full">
            Done
          </button>
        </div>
      </div>
    );
  }

  if (!activeWorkout) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-dark-500 mb-4">No active workout</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  // Find the exercise and set that is active
  const activeSetExercise = activeWorkout?.exercises.find(ex => ex.sets.some(s => s.id === activeSetId)) || null;
  const activeSet = activeSetExercise?.sets.find(s => s.id === activeSetId) || null;

  // Toggle set property
  const toggleSetProperty = (property: 'isWarmup' | 'isDropSet' | 'isFailure') => {
    if (!activeSetId || !activeSetExercise) return;
    const currentValue = activeSet?.[property] || false;
    updateSet(activeSetExercise.id, activeSetId, { [property]: !currentValue });
  };

  const allSetsCompleted = completedSets === totalSets && totalSets > 0;

  // Handle starting the workout - auto-start first set of first exercise
  const handleStartWorkout = () => {
    setWorkoutStarted(true);
    workoutTimer.start();
    if (activeWorkout?.exercises[0]) {
      const firstExercise = activeWorkout.exercises[0];
      setExpandedExercise(firstExercise.id);
      // Auto-start the first incomplete set
      const firstSet = firstExercise.sets.find(s => !s.completed) || firstExercise.sets[0];
      if (firstSet) {
        setActiveSetId(firstSet.id);
        setSetStartTime(new Date());
      }
    }
  };

  // Handle completing the active set
  const handleEndSet = () => {
    if (!activeSetId || !activeSetExercise) return;

    // Mark the set as completed
    updateSet(activeSetExercise.id, activeSetId, { completed: true });

    // Clear active set and timer, then start rest timer
    setActiveSetId(null);
    setSetStartTime(null);
    setSetElapsedSeconds(0);
    if (settings.enableRestTimer) {
      restTimer.start(activeSetExercise.restSeconds);
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, exerciseId: string) => {
    e.dataTransfer.setData('text/plain', exerciseId);
    e.dataTransfer.effectAllowed = 'move';
    // Use setTimeout to allow the drag image to be captured first
    setTimeout(() => {
      setDraggedExercise(exerciseId);
    }, 0);
  };

  const handleDragOver = (e: React.DragEvent, exerciseId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const dragging = e.dataTransfer.types.includes('text/plain');
    if (dragging && draggedExercise && draggedExercise !== exerciseId) {
      setDragOverExercise(exerciseId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverExercise(null);
  };

  const handleDrop = (e: React.DragEvent, targetExerciseId: string) => {
    e.preventDefault();
    const sourceId = e.dataTransfer.getData('text/plain');

    if (!sourceId || sourceId === targetExerciseId) {
      setDraggedExercise(null);
      setDragOverExercise(null);
      return;
    }

    const fromIndex = activeWorkout?.exercises.findIndex(ex => ex.id === sourceId) ?? -1;
    const toIndex = activeWorkout?.exercises.findIndex(ex => ex.id === targetExerciseId) ?? -1;

    if (fromIndex !== -1 && toIndex !== -1) {
      reorderExercises(fromIndex, toIndex);
    }

    setDraggedExercise(null);
    setDragOverExercise(null);
  };

  const handleDragEnd = () => {
    setDraggedExercise(null);
    setDragOverExercise(null);
  };

  return (
    <div className="min-h-screen pb-48 relative overflow-hidden bg-dark">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-50 border-b border-white/10" style={{ background: 'rgba(28, 28, 30, 0.6)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', paddingTop: isMockupMode ? 'calc(env(safe-area-inset-top, 0px) + 62px)' : 'calc(env(safe-area-inset-top, 0px) + 12px)' }}>
        <div className="flex items-center justify-between px-4 py-3">
          {/* Menu button */}
          <div className="relative" ref={menuRef}>
            <button onClick={() => setShowMenu(!showMenu)} className="btn-icon-ghost">
              <MoreVertical size={20} />
            </button>

            {/* Dropdown menu */}
            {showMenu && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-dark-50 border border-dark-200 rounded-xl shadow-lg overflow-hidden z-50">
                <button
                  onClick={() => {
                    setShowMenu(false);
                    setShowFinishModal(true);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left text-white hover:bg-dark-100 transition-colors"
                >
                  <Check size={18} className="text-success" />
                  End Workout
                </button>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    setShowCancelModal(true);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left text-error hover:bg-dark-100 transition-colors"
                >
                  <Trash2 size={18} />
                  Discard Workout
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 text-center">
            <h1 className="font-semibold text-white">{activeWorkout.name}</h1>
            <div className="flex items-center justify-center gap-2 text-sm text-dark-500">
              <Clock size={14} />
              {formatDuration(workoutTimer.elapsedSeconds)}
            </div>
          </div>
          <button onClick={() => setShowCancelModal(true)} className="btn-icon-ghost">
            <X size={20} />
          </button>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-dark-100">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>


      {/* Spacer for fixed header */}
      <div className={isMockupMode ? 'h-36' : 'h-24'} />

      {/* Exercises */}
      <div className="px-4 py-4 space-y-3">
        {activeWorkout.exercises.map((exercise, index) => {
          const isExpanded = expandedExercise === exercise.id;
          const completedSetsCount = exercise.sets.filter(s => s.completed).length;
          const exerciseData = exercises.find(e => e.id === exercise.exerciseId);
          const totalSetsInExercise = exercise.sets.length;
          const isDragging = draggedExercise === exercise.id;
          const isDragOver = dragOverExercise === exercise.id;

          const toggleExpand = () => {
            setExpandedExercise(isExpanded ? null : exercise.id);
          };

          return (
            <div
              key={exercise.id}
              onDragOver={(e) => handleDragOver(e, exercise.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, exercise.id)}
              className={`rounded-2xl p-4 border border-white/10 transition-all ${isExpanded ? 'ring-1 ring-primary/30' : ''} ${
                isDragging ? 'opacity-50 scale-95' : ''
              } ${isDragOver ? 'ring-2 ring-primary' : ''}`}
              style={{ background: 'rgba(28, 28, 30, 0.6)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}
            >
              {/* Exercise Header */}
              <div className="w-full flex items-center gap-3">
                {/* Clickable area for expand/collapse */}
                <div
                  onClick={toggleExpand}
                  className="flex items-center gap-3 flex-1 cursor-pointer"
                >
                  {/* Exercise icon */}
                  <div className="w-14 h-14 rounded-xl bg-dark-100 flex items-center justify-center flex-shrink-0">
                    <Dumbbell size={24} className="text-dark-400" />
                  </div>

                  {/* Exercise info */}
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-white">{exercise.exercise?.name || 'Unknown'}</p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/exercise/${exercise.exerciseId}`);
                        }}
                        className="p-1 rounded-full hover:bg-dark-100 transition-colors"
                      >
                        <Info size={16} className="text-dark-400" />
                      </button>
                    </div>
                    <p className="text-sm text-dark-500">
                      {completedSetsCount}/{totalSetsInExercise} Sets
                    </p>
                  </div>
                </div>

                {/* Grip icon for drag reorder */}
                <div
                  draggable="true"
                  onDragStart={(e) => handleDragStart(e, exercise.id)}
                  onDragEnd={handleDragEnd}
                  className="flex-shrink-0 p-3 cursor-grab active:cursor-grabbing hover:bg-dark-100 rounded-lg transition-colors select-none"
                  title="Drag to reorder"
                >
                  <GripVertical size={24} className="text-dark-400 pointer-events-none" />
                </div>
              </div>

              {/* Expanded content */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-dark-100">
                  <SetLogger
                    sets={exercise.sets}
                    activeSetId={activeSetId}
                    onUpdateSet={(setId, updates) => updateSet(exercise.id, setId, updates)}
                    onAddSet={() => addSet(exercise.id)}
                    onRemoveSet={(setId) => removeSet(exercise.id, setId)}
                    onDeleteExercise={() => handleDeleteExerciseClick(exercise.id)}
                    onStartSet={(setId) => handleStartSet(exercise.id, setId)}
                    onUndoSet={(setId) => handleUndoSetClick(exercise.id, setId)}
                    onOpenNotes={() => {
                      setSelectedExerciseForModal(exercise);
                      setShowNotesModal(true);
                    }}
                    onOpenAI={() => {
                      setSelectedExerciseForModal(exercise);
                      setShowAIModal(true);
                    }}
                    hasNotes={!!exerciseNotes[exercise.exerciseId]}
                    lastSessionWeight={exerciseData?.lastWeight}
                    lastSessionReps={exerciseData?.lastReps}
                    weightUnit={settings.weightUnit}
                  />
                </div>
              )}
            </div>
          );
        })}

        {/* Add exercise button */}
        <button
          onClick={() => setShowExerciseSelector(true)}
          className="w-full py-4 border border-dashed border-dark-100 rounded-xl flex items-center justify-center gap-2 text-dark-400 hover:text-white hover:border-primary transition-colors"
        >
          <Plus size={18} />
          Add Exercise
        </button>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10" style={{ background: 'rgba(28, 28, 30, 0.6)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', paddingTop: '1rem', paddingBottom: 'calc(env(safe-area-inset-bottom, 20px) + 1.5rem)', paddingLeft: 'max(1rem, env(safe-area-inset-left, 0px))', paddingRight: 'max(1rem, env(safe-area-inset-right, 0px))' }}>
        {!workoutStarted ? (
          <button
            onClick={handleStartWorkout}
            className="w-full btn-primary py-4 text-lg"
          >
            Start Workout
          </button>
        ) : allSetsCompleted ? (
          <button
            onClick={() => setShowFinishModal(true)}
            className="w-full btn-success py-4 text-lg"
          >
            Complete Workout
          </button>
        ) : restTimer.isRunning ? (
          <div className="space-y-3">
            {/* Rest Timer Display */}
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${
              restTimer.isOvertime
                ? 'bg-error/10 border-error/30'
                : 'bg-primary/10 border-primary/30'
            }`}>
              <Coffee size={20} className={restTimer.isOvertime ? 'text-error' : 'text-primary'} />
              <span className={`flex-1 text-center font-semibold text-lg ${
                restTimer.isOvertime ? 'text-error' : 'text-primary'
              }`}>
                Resting {Math.floor(restTimer.elapsedSeconds / 60)}:{(restTimer.elapsedSeconds % 60).toString().padStart(2, '0')} / {Math.floor(restTimer.totalSeconds / 60)}:{(restTimer.totalSeconds % 60).toString().padStart(2, '0')}
              </span>
              <div className={`w-5 h-5 rounded-full border-2 border-t-transparent animate-spin ${
                restTimer.isOvertime ? 'border-error' : 'border-primary'
              }`} />
            </div>

            {/* Start Next Set Button */}
            <button
              onClick={() => {
                restTimer.stop();
                // Auto-start the next incomplete set
                if (activeWorkout) {
                  for (const exercise of activeWorkout.exercises) {
                    const nextSet = exercise.sets.find(s => !s.completed);
                    if (nextSet) {
                      setActiveSetId(nextSet.id);
                      setExpandedExercise(exercise.id);
                      setSetStartTime(new Date());
                      break;
                    }
                  }
                }
              }}
              className={`w-full py-4 text-lg ${restTimer.isOvertime ? 'btn-error' : 'btn-primary'}`}
            >
              Start Next Set
            </button>
          </div>
        ) : activeSetId ? (
          <div className="space-y-3">
            {/* Set Timer */}
            <div className="flex items-center justify-center gap-2 text-dark-400">
              <Timer size={16} />
              <span className="font-mono text-lg">
                {Math.floor(setElapsedSeconds / 60)}:{(setElapsedSeconds % 60).toString().padStart(2, '0')}
              </span>
            </div>

            {/* Toggle Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => toggleSetProperty('isWarmup')}
                className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-all ${
                  activeSet?.isWarmup
                    ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/50'
                    : 'bg-dark-100 text-dark-400 border border-dark-200 hover:bg-dark-200'
                }`}
              >
                <Thermometer size={16} />
                Warmup
              </button>
              <button
                onClick={() => toggleSetProperty('isDropSet')}
                className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-all ${
                  activeSet?.isDropSet
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                    : 'bg-dark-100 text-dark-400 border border-dark-200 hover:bg-dark-200'
                }`}
              >
                <Zap size={16} />
                Drop Set
              </button>
              <button
                onClick={() => toggleSetProperty('isFailure')}
                className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-all ${
                  activeSet?.isFailure
                    ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                    : 'bg-dark-100 text-dark-400 border border-dark-200 hover:bg-dark-200'
                }`}
              >
                <Flame size={16} />
                Failure
              </button>
            </div>

            {/* End Set Button */}
            <button
              onClick={handleEndSet}
              className="w-full py-4 text-lg font-semibold rounded-2xl text-white transition-all active:scale-[0.98]"
              style={{
                background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.08) 100%)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.15)',
              }}
            >
              END SET
            </button>
          </div>
        ) : (
          <div className="text-center text-dark-500 py-4">
            Tap the play button on a set to start
          </div>
        )}
      </div>

      {/* Exercise selector */}
      <ExerciseSelector
        isOpen={showExerciseSelector}
        onClose={() => setShowExerciseSelector(false)}
        onSelect={handleAddExercise}
        selectedExerciseIds={activeWorkout.exercises.map(e => e.exerciseId)}
      />

      {/* Finish modal */}
      <BottomSheet
        isOpen={showFinishModal}
        onClose={() => setShowFinishModal(false)}
        title="Finish Workout"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm text-dark-500 mb-3">How was your workout?</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(rating => (
                <button
                  key={rating}
                  onClick={() => setWorkoutRating(rating)}
                  className={`flex-1 py-4 rounded-xl text-xl transition-all ${
                    workoutRating === rating
                      ? 'bg-primary text-white'
                      : 'bg-dark-50 hover:bg-dark-100'
                  }`}
                >
                  {rating === 1 && '1'}
                  {rating === 2 && '2'}
                  {rating === 3 && '3'}
                  {rating === 4 && '4'}
                  {rating === 5 && '5'}
                </button>
              ))}
            </div>
            <p className="text-xs text-dark-500 text-center mt-2">
              1 = Terrible, 5 = Amazing
            </p>
          </div>

          <div>
            <label className="block text-sm text-dark-500 mb-2">Notes (optional)</label>
            <textarea
              value={workoutNotes}
              onChange={e => setWorkoutNotes(e.target.value)}
              placeholder="How did you feel? Any notes..."
              className="input resize-none h-24"
            />
          </div>

          <div className="flex gap-3">
            <button onClick={() => setShowFinishModal(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button onClick={handleFinish} className="btn-primary flex-1">
              Finish
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* Cancel modal */}
      <BottomSheet
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Cancel Workout?"
      >
        <div className="flex items-center gap-3 mb-6 p-4 bg-warning/10 border border-warning/30 rounded-xl">
          <AlertTriangle className="text-warning flex-shrink-0" size={20} />
          <p className="text-sm text-dark-400">Your workout progress will be lost.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowCancelModal(false)} className="btn-secondary flex-1">
            Keep Going
          </button>
          <button
            onClick={handleCancel}
            className="flex-1 py-3 bg-error text-white rounded-xl font-medium"
          >
            Cancel Workout
          </button>
        </div>
      </BottomSheet>

      {/* Delete exercise modal */}
      <BottomSheet
        isOpen={showDeleteExerciseModal}
        onClose={() => {
          setShowDeleteExerciseModal(false);
          setExerciseToDelete(null);
        }}
        title="Delete Exercise?"
      >
        <div className="flex items-center gap-3 mb-6 p-4 bg-error/10 border border-error/30 rounded-xl">
          <Trash2 className="text-error flex-shrink-0" size={20} />
          <p className="text-sm text-dark-400">
            This will remove the exercise and all its sets from your workout.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setShowDeleteExerciseModal(false);
              setExerciseToDelete(null);
            }}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmDeleteExercise}
            className="flex-1 py-3 bg-error text-white rounded-xl font-medium"
          >
            Delete Exercise
          </button>
        </div>
      </BottomSheet>

      {/* Undo set modal */}
      <BottomSheet
        isOpen={showUndoModal}
        onClose={() => {
          setShowUndoModal(false);
          setSetToUndo(null);
        }}
        title="Undo this set?"
      >
        <p className="text-dark-400 mb-6">
          Undoing will reset this set to an incomplete state and erase all previously recorded data.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setShowUndoModal(false);
              setSetToUndo(null);
            }}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmUndoSet}
            className="flex-1 py-3 bg-warning text-dark rounded-xl font-medium"
          >
            Undo
          </button>
        </div>
      </BottomSheet>

      {/* Exercise Notes Modal */}
      <BottomSheet
        isOpen={showNotesModal}
        onClose={() => {
          setShowNotesModal(false);
          setSelectedExerciseForModal(null);
        }}
        title={`Notes - ${selectedExerciseForModal?.exercise?.name || 'Exercise'}`}
      >
        <div className="space-y-4">
          {/* Previous note indicator */}
          {selectedExerciseForModal && exerciseNotes[selectedExerciseForModal.exerciseId] && (
            <div className="flex items-center justify-between text-sm text-dark-500">
              <span>Previous note saved</span>
              <button
                onClick={() => {
                  if (selectedExerciseForModal) {
                    const newNotes = { ...exerciseNotes };
                    delete newNotes[selectedExerciseForModal.exerciseId];
                    setExerciseNotes(newNotes);
                  }
                }}
                className="flex items-center gap-1 text-error hover:text-red-400 transition-colors"
              >
                <Trash size={14} />
                Delete
              </button>
            </div>
          )}

          <textarea
            value={selectedExerciseForModal ? (exerciseNotes[selectedExerciseForModal.exerciseId] || '') : ''}
            onChange={(e) => {
              if (selectedExerciseForModal) {
                setExerciseNotes({
                  ...exerciseNotes,
                  [selectedExerciseForModal.exerciseId]: e.target.value,
                });
              }
            }}
            placeholder="Add notes about technique, form cues, or reminders..."
            className="input resize-none h-32 w-full"
          />

          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowNotesModal(false);
                setSelectedExerciseForModal(null);
              }}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setShowNotesModal(false);
                setSelectedExerciseForModal(null);
              }}
              className="btn-primary flex-1"
            >
              Save
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* AI Coach Modal */}
      <BottomSheet
        isOpen={showAIModal}
        onClose={() => {
          setShowAIModal(false);
          setSelectedExerciseForModal(null);
        }}
        title={`AI Coach - ${selectedExerciseForModal?.exercise?.name || 'Exercise'}`}
      >
        <div className="space-y-4">
          {/* AI Header */}
          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl border border-purple-500/30">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <p className="font-medium text-white">AI Personal Trainer</p>
              <p className="text-xs text-dark-400">Powered by your workout data</p>
            </div>
          </div>

          {/* Exercise Stats Summary */}
          {selectedExerciseForModal && (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-dark-100 rounded-xl p-3 text-center">
                <p className="text-lg font-semibold text-white">
                  {selectedExerciseForModal.exercise?.timesPerformed || 0}
                </p>
                <p className="text-xs text-dark-500">Sessions</p>
              </div>
              <div className="bg-dark-100 rounded-xl p-3 text-center">
                <p className="text-lg font-semibold text-white">
                  {selectedExerciseForModal.exercise?.personalBest?.weight || '-'}
                </p>
                <p className="text-xs text-dark-500">PR Weight</p>
              </div>
            </div>
          )}

          {/* Your Notes */}
          {selectedExerciseForModal && exerciseNotes[selectedExerciseForModal.exerciseId] && (
            <div className="bg-dark-100 rounded-xl p-3">
              <p className="text-xs text-dark-500 mb-1">Your Notes</p>
              <p className="text-sm text-white">{exerciseNotes[selectedExerciseForModal.exerciseId]}</p>
            </div>
          )}

          {/* AI Tips */}
          <div className="space-y-3">
            <h3 className="font-medium text-white flex items-center gap-2">
              <Sparkles size={16} className="text-purple-400" />
              Tips & Advice
            </h3>

            <div className="space-y-2">
              <div className="bg-dark-100 rounded-xl p-3">
                <p className="text-sm text-white font-medium mb-1">Form Focus</p>
                <p className="text-xs text-dark-400">
                  {selectedExerciseForModal?.exercise?.name?.toLowerCase().includes('bench')
                    ? 'Keep your shoulder blades pinched together and maintain a slight arch in your lower back. Drive your feet into the floor for stability.'
                    : selectedExerciseForModal?.exercise?.name?.toLowerCase().includes('squat')
                    ? 'Keep your chest up and core braced. Push your knees out in line with your toes as you descend.'
                    : selectedExerciseForModal?.exercise?.name?.toLowerCase().includes('deadlift')
                    ? 'Maintain a neutral spine throughout the lift. Think about pushing the floor away rather than pulling the bar up.'
                    : 'Focus on controlled movements through the full range of motion. Maintain proper breathing - exhale on exertion.'}
                </p>
              </div>

              <div className="bg-dark-100 rounded-xl p-3">
                <p className="text-sm text-white font-medium mb-1">Progressive Overload</p>
                <p className="text-xs text-dark-400">
                  {selectedExerciseForModal?.exercise?.timesPerformed && selectedExerciseForModal.exercise.timesPerformed > 5
                    ? `You've been consistent with this exercise. Consider adding 2.5-5${weightUnit} to your working weight or adding an extra rep to each set.`
                    : 'Focus on mastering the movement pattern first. Once you can complete all sets with good form, gradually increase the weight.'}
                </p>
              </div>

              <div className="bg-dark-100 rounded-xl p-3">
                <p className="text-sm text-white font-medium mb-1">Recovery Tip</p>
                <p className="text-xs text-dark-400">
                  Rest 2-3 minutes between heavy sets for strength, or 60-90 seconds for hypertrophy. Stay hydrated and focus on your breathing.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setShowAIModal(false);
              setSelectedExerciseForModal(null);
            }}
            className="btn-primary w-full"
          >
            Got it
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
