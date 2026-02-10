import { Trash2, Plus, Minus, Flame, Zap, Play, RotateCcw, Pencil, Sparkles } from 'lucide-react';
import { WorkoutSet } from '../../types';

interface SetLoggerProps {
  sets: WorkoutSet[];
  activeSetId?: string | null;
  onUpdateSet: (setId: string, updates: Partial<WorkoutSet>) => void;
  onAddSet: () => void;
  onRemoveSet: (setId: string) => void;
  onDeleteExercise?: () => void;
  onStartSet?: (setId: string) => void;
  onUndoSet?: (setId: string) => void;
  onOpenNotes?: () => void;
  onOpenAI?: () => void;
  hasNotes?: boolean;
  lastSessionWeight?: number;
  lastSessionReps?: number;
  weightUnit?: 'lbs' | 'kg';
}

export default function SetLogger({
  sets,
  activeSetId = null,
  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onDeleteExercise,
  onStartSet,
  onUndoSet,
  onOpenNotes,
  onOpenAI,
  hasNotes = false,
  lastSessionWeight,
  lastSessionReps,
  weightUnit = 'lbs',
}: SetLoggerProps) {
  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center gap-2 px-2 pb-1 text-xs text-dark-500 font-medium uppercase tracking-wider">
        <span className="w-12">#</span>
        <span className="w-16 text-center">PREV</span>
        <span className="flex-1 text-center">REPS</span>
        <span className="flex-1 text-center">{weightUnit.toUpperCase()}</span>
        <span className="w-10"></span>
      </div>

      {/* Sets */}
      {sets.map((set, index) => {
        const isActive = set.id === activeSetId && !set.completed;
        const isCompleted = set.completed;
        const prevSet = index > 0 ? sets[index - 1] : null;
        const isPrevCompleted = prevSet?.completed || false;
        const needsExtraSpacing = isActive && isPrevCompleted;

        return (
          <div
            key={set.id}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded-xl transition-all ${
              isActive
                ? 'bg-primary/10 ring-2 ring-primary'
                : isCompleted
                ? 'bg-dark-100/50'
                : ''
            } ${needsExtraSpacing ? 'mt-4' : ''}`}
          >
            {/* Set number */}
            <div className="w-12 flex items-center gap-0.5">
              <span className={`w-5 text-center font-medium ${
                set.isWarmup
                  ? 'text-yellow-500'
                  : isActive
                  ? 'text-primary'
                  : 'text-dark-400'
              }`}>
                {set.isWarmup ? 'W' : set.setNumber}
              </span>
              {set.isDropSet && <Zap size={10} className="text-blue-400" />}
              {set.isFailure && <Flame size={10} className="text-red-500" />}
            </div>

            {/* Previous session */}
            <div className="w-16 text-center text-dark-500 text-sm">
              {lastSessionWeight && lastSessionReps ? (
                <span>{lastSessionReps}×{lastSessionWeight}</span>
              ) : (
                <span>-</span>
              )}
            </div>

            {/* Reps input */}
            <div className="flex-1">
              <input
                type="number"
                value={set.actualReps || ''}
                onChange={e => {
                  onUpdateSet(set.id, { actualReps: Number(e.target.value) || undefined });
                }}
                placeholder={set.targetReps?.toString() || '12'}
                className={`w-full text-center py-2 rounded-lg font-semibold text-lg no-spinners transition-all ${
                  isActive
                    ? 'bg-dark-100 text-white'
                    : isCompleted
                    ? 'bg-dark-100/50 text-dark-400'
                    : 'bg-dark-100 text-white'
                }`}
              />
            </div>

            {/* Weight input */}
            <div className="flex-1">
              <input
                type="number"
                value={set.actualWeight || ''}
                onChange={e => {
                  onUpdateSet(set.id, { actualWeight: Number(e.target.value) || undefined });
                }}
                placeholder={set.targetWeight?.toString() || '100'}
                className={`w-full text-center py-2 rounded-lg font-semibold text-lg no-spinners transition-all ${
                  isActive
                    ? 'bg-dark-100 text-white'
                    : isCompleted
                    ? 'bg-dark-100/50 text-dark-400'
                    : 'bg-dark-100 text-white'
                }`}
              />
            </div>

            {/* Status indicator / Action button */}
            <div className="w-10 flex items-center justify-center">
              {isActive ? (
                <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              ) : isCompleted ? (
                <button
                  onClick={() => onUndoSet?.(set.id)}
                  className="w-8 h-8 rounded-full bg-dark-100 hover:bg-dark-200 flex items-center justify-center transition-all"
                  title="Undo set"
                >
                  <RotateCcw size={16} className="text-dark-400" />
                </button>
              ) : (
                <button
                  onClick={() => onStartSet?.(set.id)}
                  className="w-8 h-8 rounded-full bg-primary/20 hover:bg-primary/30 flex items-center justify-center transition-all"
                  title="Start set"
                >
                  <Play size={16} className="text-primary fill-primary" />
                </button>
              )}
            </div>
          </div>
        );
      })}

      {/* Spacer before controls */}
      <div className="h-3" />

      {/* Bottom controls */}
      <div className="flex items-center justify-between pt-4 border-t border-dark-100">
        {/* Add/Remove set buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (sets.length > 1) {
                const lastSet = sets[sets.length - 1];
                onRemoveSet(lastSet.id);
              }
            }}
            disabled={sets.length <= 1}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
              sets.length <= 1
                ? 'bg-dark-100/50 text-dark-500 cursor-not-allowed'
                : 'bg-dark-100 text-white hover:bg-dark-200'
            }`}
          >
            <Minus size={18} />
          </button>
          <button
            onClick={onAddSet}
            className="w-10 h-10 rounded-lg bg-dark-100 text-white flex items-center justify-center hover:bg-dark-200 transition-all"
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Notes, AI, and Delete buttons */}
        <div className="flex items-center gap-2">
          {/* Notes button */}
          <button
            onClick={onOpenNotes}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
              hasNotes
                ? 'bg-yellow-500/20 text-yellow-500'
                : 'bg-dark-100 text-dark-400 hover:bg-dark-200'
            }`}
            title="Exercise notes"
          >
            <Pencil size={18} />
          </button>

          {/* AI button */}
          <button
            onClick={onOpenAI}
            className="w-10 h-10 rounded-lg bg-dark-100 text-dark-400 flex items-center justify-center hover:bg-purple-500/20 hover:text-purple-400 transition-all"
            title="AI coaching"
          >
            <Sparkles size={18} />
          </button>

          {/* Delete exercise */}
          {onDeleteExercise && (
            <button
              onClick={onDeleteExercise}
              className="w-10 h-10 rounded-lg bg-dark-100 text-dark-400 flex items-center justify-center hover:bg-red-500/20 hover:text-red-400 transition-all"
              title="Delete exercise"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
