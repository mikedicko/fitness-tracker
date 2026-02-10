import { Star, Bookmark, CheckCircle } from 'lucide-react';
import { CuratedWorkout } from '../../types';

interface CuratedWorkoutCardProps {
  workout: CuratedWorkout;
  onClick?: () => void;
}

// Format large numbers with K suffix
const formatCount = (num: number): string => {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}k`;
  }
  return num.toString();
};

// Get difficulty badge styles
const getDifficultyStyles = (difficulty: CuratedWorkout['difficulty']) => {
  switch (difficulty) {
    case 'beginner':
      return 'bg-white/20 text-white/80';
    case 'intermediate':
      return 'bg-green-500/30 text-green-300';
    case 'advanced':
      return 'bg-blue-500/30 text-blue-300';
    default:
      return 'bg-white/20 text-white/80';
  }
};

export default function CuratedWorkoutCard({ workout, onClick }: CuratedWorkoutCardProps) {
  const difficultyClass = getDifficultyStyles(workout.difficulty);

  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 w-[166px] rounded-2xl overflow-hidden text-left active:scale-[0.98] transition-transform border border-white/10"
      style={{
        background: 'rgba(28, 28, 30, 0.6)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.25)',
      }}
    >
      {/* Image section with gradient overlay */}
      <div className="relative h-[140px] bg-dark-200">
        {workout.coverImageUrl ? (
          <>
            <img
              src={workout.coverImageUrl}
              alt={workout.title}
              className="w-full h-full object-cover"
            />
            {/* Gradient overlay */}
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.6) 100%)',
              }}
            />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl">🏋️</span>
          </div>
        )}

        {/* Difficulty badge */}
        <span
          className={`absolute top-2 right-2 text-[11px] font-medium px-2.5 py-1 rounded-md capitalize ${difficultyClass}`}
          style={{
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
        >
          {workout.difficulty}
        </span>
      </div>

      {/* Content section */}
      <div className="p-3.5">
        {/* Title */}
        <h4 className="font-semibold text-white text-[15px] truncate mb-2">{workout.title}</h4>

        {/* Trainer row */}
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-7 h-7 rounded-full bg-dark-200 overflow-hidden flex-shrink-0 border border-white/10">
            {workout.trainer.avatarUrl ? (
              <img
                src={workout.trainer.avatarUrl}
                alt={workout.trainer.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-primary/20" />
            )}
          </div>
          <span className="text-[13px] text-white/60 truncate">{workout.trainer.name}</span>
          {workout.trainer.isVerified && (
            <CheckCircle size={12} className="text-primary flex-shrink-0" />
          )}
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-2.5 text-[12px] text-white/50">
          <span className="flex items-center gap-1">
            <Star size={11} className="text-yellow-400" fill="#facc15" />
            {workout.rating.toFixed(1)}
          </span>
          <span className="flex items-center gap-1">
            <Bookmark size={11} />
            {formatCount(workout.saveCount)}
          </span>
          <span>{workout.estimatedDuration}m</span>
        </div>
      </div>
    </button>
  );
}
