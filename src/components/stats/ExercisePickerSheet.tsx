import { createPortal } from 'react-dom';
import BottomSheet from '../common/BottomSheet';
import { Dumbbell } from 'lucide-react';

interface Exercise {
  exerciseId: string;
  exerciseName: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  exercises: Exercise[];
  selectedExerciseId: string | null;
  onSelect: (exerciseId: string) => void;
}

// Group exercises by category
const exerciseCategories: Record<string, string[]> = {
  'Push': ['bench-press', 'overhead-press'],
  'Pull': ['barbell-row', 'deadlift'],
  'Legs': ['squat'],
};

export default function ExercisePickerSheet({
  isOpen,
  onClose,
  exercises,
  selectedExerciseId,
  onSelect,
}: Props) {
  const handleSelect = (exerciseId: string) => {
    onSelect(exerciseId);
    onClose();
  };

  // Group available exercises by category
  const groupedExercises = Object.entries(exerciseCategories).map(([category, exerciseIds]) => ({
    category,
    exercises: exercises.filter((e) => exerciseIds.includes(e.exerciseId)),
  })).filter((group) => group.exercises.length > 0);

  return createPortal(
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Select Exercise">
      <div className="space-y-4">
        {groupedExercises.map((group) => (
          <div key={group.category}>
            <p className="text-xs text-dark-500 uppercase tracking-wider mb-2">
              {group.category}
            </p>
            <div className="space-y-1">
              {group.exercises.map((exercise) => (
                <button
                  key={exercise.exerciseId}
                  onClick={() => handleSelect(exercise.exerciseId)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${
                    selectedExerciseId === exercise.exerciseId
                      ? 'bg-primary/20 border border-primary/30'
                      : 'bg-dark-100 hover:bg-dark-200'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      selectedExerciseId === exercise.exerciseId
                        ? 'bg-primary/30'
                        : 'bg-dark-200'
                    }`}
                  >
                    <Dumbbell
                      size={16}
                      className={
                        selectedExerciseId === exercise.exerciseId
                          ? 'text-primary'
                          : 'text-dark-400'
                      }
                    />
                  </div>
                  <span
                    className={`font-medium ${
                      selectedExerciseId === exercise.exerciseId
                        ? 'text-primary'
                        : 'text-white'
                    }`}
                  >
                    {exercise.exerciseName}
                  </span>
                  {selectedExerciseId === exercise.exerciseId && (
                    <div className="ml-auto w-2 h-2 rounded-full bg-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}

        {exercises.length === 0 && (
          <div className="text-center py-8 text-dark-500">
            <p>No exercises with data yet</p>
          </div>
        )}
      </div>
    </BottomSheet>,
    document.body
  );
}
