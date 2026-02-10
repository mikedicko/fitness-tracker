import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useGoals } from '../../hooks/useGoals';
import BottomSheet from '../common/BottomSheet';
import { Target, Trash2, Calendar } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  exerciseId: string;
  exerciseName: string;
  currentValue: number;
  weightUnit: string;
}

export default function SetGoalSheet({
  isOpen,
  onClose,
  exerciseId,
  exerciseName,
  currentValue,
  weightUnit,
}: Props) {
  const { getGoalForExercise, setGoal, updateGoal, deleteGoal } = useGoals();
  const existingGoal = getGoalForExercise(exerciseId);

  const [targetWeight, setTargetWeight] = useState<string>('');
  const [targetDate, setTargetDate] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  // Reset form when opened
  useEffect(() => {
    if (isOpen) {
      if (existingGoal) {
        setTargetWeight(existingGoal.targetWeight.toString());
        setTargetDate(
          existingGoal.targetDate
            ? new Date(existingGoal.targetDate).toISOString().split('T')[0]
            : ''
        );
      } else {
        // Suggest a 10% improvement as default
        const suggested = Math.round(currentValue * 1.1);
        setTargetWeight(suggested.toString());
        setTargetDate('');
      }
    }
  }, [isOpen, existingGoal, currentValue]);

  const remaining = targetWeight ? Number(targetWeight) - currentValue : 0;

  const handleSave = async () => {
    if (!targetWeight || Number(targetWeight) <= 0) return;

    setIsLoading(true);
    try {
      if (existingGoal) {
        await updateGoal(existingGoal.id, {
          targetWeight: Number(targetWeight),
          targetDate: targetDate ? new Date(targetDate) : undefined,
        });
      } else {
        await setGoal({
          exerciseId,
          exerciseName,
          targetWeight: Number(targetWeight),
          targetDate: targetDate ? new Date(targetDate) : undefined,
          metric: 'e1rm',
        });
      }
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!existingGoal) return;

    setIsLoading(true);
    try {
      await deleteGoal(existingGoal.id);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  // Use portal to render at document body level to avoid CSS containment issues
  return createPortal(
    <BottomSheet isOpen={isOpen} onClose={onClose} title={`${exerciseName} Goal`}>
      <div className="space-y-6">
        {/* Current value */}
        <div className="bg-dark-100 rounded-xl p-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-dark-400">Current E1RM</span>
            <span className="text-lg font-bold text-white">
              {currentValue} {weightUnit}
            </span>
          </div>
        </div>

        {/* Target weight input */}
        <div>
          <label className="block text-sm text-dark-400 mb-2">
            <Target size={14} className="inline mr-1" />
            Target Weight ({weightUnit})
          </label>
          <input
            type="number"
            value={targetWeight}
            onChange={(e) => setTargetWeight(e.target.value)}
            placeholder={`e.g., ${Math.round(currentValue * 1.1)}`}
            className="w-full bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-white text-lg font-medium focus:outline-none focus:border-primary/50"
          />
          {Number(targetWeight) > 0 && (
            <p className={`text-xs mt-2 ${remaining > 0 ? 'text-dark-400' : 'text-success'}`}>
              {remaining > 0 ? (
                <>
                  <span className="text-primary font-medium">{remaining} {weightUnit}</span> to go
                </>
              ) : (
                'You have already reached this goal!'
              )}
            </p>
          )}
        </div>

        {/* Target date input (optional) */}
        <div>
          <label className="block text-sm text-dark-400 mb-2">
            <Calendar size={14} className="inline mr-1" />
            Target Date (optional)
          </label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="w-full bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50"
          />
        </div>

        {/* Action buttons */}
        <div className="space-y-3">
          <button
            onClick={handleSave}
            disabled={isLoading || !targetWeight || Number(targetWeight) <= 0}
            className="w-full py-3 bg-primary/25 text-white border border-primary/30 font-medium rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/35 transition-colors"
          >
            {isLoading ? 'Saving...' : existingGoal ? 'Update Goal' : 'Set Goal'}
          </button>

          {existingGoal && (
            <button
              onClick={handleDelete}
              disabled={isLoading}
              className="w-full py-3 bg-dark-100 text-error font-medium rounded-xl flex items-center justify-center gap-2 hover:bg-dark-200 transition-colors"
            >
              <Trash2 size={16} />
              Delete Goal
            </button>
          )}
        </div>
      </div>
    </BottomSheet>,
    document.body
  );
}
