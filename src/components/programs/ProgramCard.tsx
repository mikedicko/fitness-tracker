import { WorkoutProgram } from '../../types';
import { Calendar, ChevronRight, Play, Pause, MoreVertical, Trash2, Copy, Edit } from 'lucide-react';
import { useState } from 'react';

interface ProgramCardProps {
  program: WorkoutProgram;
  onStart?: (id: string) => void;
  onPause?: () => void;
  onResume?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  onClick?: (id: string) => void;
}

export default function ProgramCard({
  program,
  onStart,
  onPause,
  onResume,
  onEdit,
  onDelete,
  onDuplicate,
  onClick,
}: ProgramCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  // Calculate progress
  const totalDays = program.durationWeeks * 7;
  const completedDays = (program.currentWeek - 1) * 7 + (program.currentDay - 1);
  const progressPercent = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;

  // Count workout days vs rest days
  const workoutDays = program.weeks.reduce((count, week) => {
    return count + week.days.filter(d => !d.isRestDay).length;
  }, 0);

  const handleMenuAction = (action: () => void) => {
    setShowMenu(false);
    action();
  };

  return (
    <div
      className={`card relative ${program.isActive ? 'ring-2 ring-primary' : ''}`}
      onClick={() => onClick?.(program.id)}
    >
      {/* Active badge */}
      {program.isActive && (
        <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-primary text-white text-xs font-medium rounded-full">
          Active
        </div>
      )}

      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
          program.isActive ? 'bg-primary/20' : 'bg-dark-100'
        }`}>
          <Calendar size={24} className={program.isActive ? 'text-primary' : 'text-dark-400'} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">{program.name}</h3>
          {program.description && (
            <p className="text-sm text-dark-500 line-clamp-1 mt-0.5">{program.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2 text-xs text-dark-500">
            <span>{program.durationWeeks} weeks</span>
            <span>{workoutDays} workouts</span>
            {program.startDate && (
              <span>Started {new Date(program.startDate).toLocaleDateString()}</span>
            )}
          </div>

          {/* Progress bar (only if started) */}
          {(program.isActive || program.startDate) && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-dark-400">
                  Week {program.currentWeek}, Day {program.currentDay}
                </span>
                <span className="text-xs text-primary font-medium">{progressPercent}%</span>
              </div>
              <div className="h-1.5 bg-dark-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {/* Start/Resume/Pause button */}
          {program.isActive ? (
            <button
              onClick={() => onPause?.()}
              className="btn-icon-ghost"
              title="Pause program"
            >
              <Pause size={18} />
            </button>
          ) : program.startDate ? (
            <button
              onClick={() => onResume?.(program.id)}
              className="btn-icon-ghost text-primary"
              title="Resume program"
            >
              <Play size={18} />
            </button>
          ) : (
            <button
              onClick={() => onStart?.(program.id)}
              className="btn-icon-ghost text-primary"
              title="Start program"
            >
              <Play size={18} />
            </button>
          )}

          {/* More menu */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="btn-icon-ghost"
            >
              <MoreVertical size={18} />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-full mt-1 z-50 w-40 bg-dark-100 border border-dark-200 rounded-xl shadow-lg overflow-hidden">
                  <button
                    onClick={() => handleMenuAction(() => onEdit?.(program.id))}
                    className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-dark-200 flex items-center gap-2"
                  >
                    <Edit size={16} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleMenuAction(() => onDuplicate?.(program.id))}
                    className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-dark-200 flex items-center gap-2"
                  >
                    <Copy size={16} />
                    Duplicate
                  </button>
                  <button
                    onClick={() => handleMenuAction(() => onDelete?.(program.id))}
                    className="w-full px-4 py-2.5 text-left text-sm text-error hover:bg-dark-200 flex items-center gap-2"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>

          <ChevronRight size={18} className="text-dark-400" />
        </div>
      </div>
    </div>
  );
}
