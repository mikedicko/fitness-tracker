import { ProgramWeek, ProgramDay, WorkoutTemplate } from '../../types';
import { Dumbbell, Moon, Check, AlertCircle } from 'lucide-react';

interface WeekGridProps {
  week: ProgramWeek;
  weekIndex: number;
  templates: WorkoutTemplate[];
  onDayClick?: (weekIndex: number, dayIndex: number) => void;
  onToggleDeload?: (weekIndex: number) => void;
  editable?: boolean;
  currentWeek?: number;
  currentDay?: number;
}

const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function WeekGrid({
  week,
  weekIndex,
  templates,
  onDayClick,
  onToggleDeload,
  editable = false,
  currentWeek,
  currentDay,
}: WeekGridProps) {
  const isCurrentWeek = currentWeek === week.weekNumber;

  return (
    <div className={`card ${week.isDeload ? 'border border-yellow-500/30' : ''}`}>
      {/* Week header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-white">Week {week.weekNumber}</h3>
          {week.isDeload && (
            <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">
              Deload
            </span>
          )}
          {isCurrentWeek && (
            <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full">
              Current
            </span>
          )}
        </div>
        {editable && (
          <button
            onClick={() => onToggleDeload?.(weekIndex)}
            className={`text-xs px-2 py-1 rounded-md transition-colors ${
              week.isDeload
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'bg-dark-100 text-dark-400 hover:text-white'
            }`}
          >
            {week.isDeload ? 'Remove Deload' : 'Mark as Deload'}
          </button>
        )}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-2">
        {/* Day headers */}
        {dayNames.map((name, index) => (
          <div key={name} className="text-center">
            <span className="text-xs text-dark-500">{name}</span>
          </div>
        ))}

        {/* Day cells */}
        {week.days.map((day, dayIndex) => {
          const template = day.templateId
            ? templates.find(t => t.id === day.templateId)
            : null;
          const isCurrentDay = isCurrentWeek && currentDay === day.dayNumber;
          const isPastDay = currentWeek !== undefined && (
            week.weekNumber < currentWeek ||
            (isCurrentWeek && day.dayNumber < currentDay!)
          );

          return (
            <button
              key={day.dayNumber}
              onClick={() => editable && onDayClick?.(weekIndex, dayIndex)}
              disabled={!editable}
              className={`
                aspect-square rounded-lg flex flex-col items-center justify-center p-1 transition-all
                ${day.isRestDay
                  ? 'bg-dark-100 text-dark-500'
                  : 'bg-primary/20 text-primary'
                }
                ${isCurrentDay ? 'ring-2 ring-primary' : ''}
                ${isPastDay ? 'opacity-50' : ''}
                ${editable ? 'hover:ring-1 hover:ring-white/30 cursor-pointer' : 'cursor-default'}
              `}
            >
              {day.isRestDay ? (
                <Moon size={16} className="text-dark-400" />
              ) : isPastDay ? (
                <Check size={16} className="text-green-400" />
              ) : (
                <Dumbbell size={16} />
              )}
              {!day.isRestDay && template && (
                <span className="text-[9px] mt-0.5 truncate w-full text-center leading-tight">
                  {template.name.split(' ')[0]}
                </span>
              )}
              {!day.isRestDay && day.templateName && !template && (
                <span className="text-[9px] mt-0.5 truncate w-full text-center leading-tight">
                  {day.templateName.split(' ')[0]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Week summary */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-dark-200 text-xs text-dark-500">
        <span>
          {week.days.filter(d => !d.isRestDay).length} workouts
        </span>
        <span>
          {week.days.filter(d => d.isRestDay).length} rest days
        </span>
      </div>
    </div>
  );
}

// Compact version for viewing in lists
export function WeekGridCompact({
  week,
  templates,
  currentWeek,
  currentDay,
}: {
  week: ProgramWeek;
  templates: WorkoutTemplate[];
  currentWeek?: number;
  currentDay?: number;
}) {
  const isCurrentWeek = currentWeek === week.weekNumber;

  return (
    <div className="flex items-center gap-1">
      {week.days.map((day) => {
        const isCurrentDay = isCurrentWeek && currentDay === day.dayNumber;
        const isPastDay = currentWeek !== undefined && (
          week.weekNumber < currentWeek ||
          (isCurrentWeek && day.dayNumber < currentDay!)
        );

        return (
          <div
            key={day.dayNumber}
            className={`
              w-4 h-4 rounded flex items-center justify-center
              ${day.isRestDay
                ? 'bg-dark-200'
                : isPastDay
                  ? 'bg-green-500/30'
                  : 'bg-primary/30'
              }
              ${isCurrentDay ? 'ring-1 ring-primary' : ''}
            `}
          >
            {isPastDay && !day.isRestDay && (
              <Check size={10} className="text-green-400" />
            )}
          </div>
        );
      })}
    </div>
  );
}
