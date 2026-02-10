import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, Dumbbell, Clock, TrendingUp, Trophy } from 'lucide-react';
import { useWorkoutSessions } from '../hooks/useWorkouts';
import { useUserSettings } from '../hooks/useStats';
import { WorkoutSession } from '../types';
import { formatDuration, formatNumber, getWeekNumber } from '../utils/calculations';

type ViewMode = 'list' | 'calendar';

export default function History() {
  const navigate = useNavigate();
  const { sessions, loading } = useWorkoutSessions();
  const { settings } = useUserSettings();
  const weightUnit = settings?.weightUnit || 'kg';
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];

    // Add empty days for the start of the month
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  }, [currentMonth]);

  const sessionsByDate = useMemo(() => {
    const map: Record<string, WorkoutSession[]> = {};
    sessions.forEach(session => {
      const date = new Date(session.startTime).toDateString();
      if (!map[date]) map[date] = [];
      map[date].push(session);
    });
    return map;
  }, [sessions]);

  const goToPrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold gradient-text">History</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 rounded-lg text-sm ${
              viewMode === 'list' ? 'bg-primary-500 text-white' : 'bg-white/10 text-white/70'
            }`}
          >
            List
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-3 py-1.5 rounded-lg text-sm ${
              viewMode === 'calendar' ? 'bg-primary-500 text-white' : 'bg-white/10 text-white/70'
            }`}
          >
            Calendar
          </button>
        </div>
      </div>

      {loading ? (
        <div className="glass-card text-center py-12">
          <div className="animate-pulse text-white/50">Loading history...</div>
        </div>
      ) : sessions.length === 0 ? (
        <div className="glass-card text-center py-12">
          <Calendar size={48} className="mx-auto mb-4 text-primary-400 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No workout history</h3>
          <p className="text-white/50 text-sm">
            Complete your first workout to see it here
          </p>
        </div>
      ) : viewMode === 'calendar' ? (
        /* Calendar View */
        <div className="glass-card">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-4">
            <button onClick={goToPrevMonth} className="p-2 hover:bg-white/10 rounded-lg">
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-lg font-semibold">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <button onClick={goToNextMonth} className="p-2 hover:bg-white/10 rounded-lg">
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs text-white/50 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} className="aspect-square" />;
              }

              const daySessions = sessionsByDate[day.toDateString()] || [];
              const isToday = day.toDateString() === new Date().toDateString();
              const hasWorkout = daySessions.length > 0;

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => hasWorkout && navigate(`/history/${daySessions[0].id}`)}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center text-sm transition-all ${
                    hasWorkout
                      ? 'bg-primary-500/20 border border-primary-500/30 hover:bg-primary-500/30'
                      : 'hover:bg-white/5'
                  } ${isToday ? 'ring-2 ring-primary-500' : ''}`}
                >
                  <span className={hasWorkout ? 'text-primary-400 font-medium' : 'text-white/60'}>
                    {day.getDate()}
                  </span>
                  {hasWorkout && (
                    <div className="w-1.5 h-1.5 rounded-full bg-primary-400 mt-1" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* List View */
        <div className="space-y-3">
          {sessions.map(session => (
            <div
              key={session.id}
              onClick={() => navigate(`/history/${session.id}`)}
              className="workout-history-item cursor-pointer"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white">{session.name}</h3>
                  {session.personalRecords.length > 0 && (
                    <span className="pr-badge">
                      <Trophy size={10} />
                      {session.personalRecords.length}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-white/50">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(session.startTime).toLocaleDateString()}
                  </span>
                  {session.duration && (
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {formatDuration(session.duration)}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Dumbbell size={12} />
                    {session.exercises.length} exercises
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-semibold gradient-text">
                  {formatNumber(session.totalVolume)}
                </div>
                <div className="text-xs text-white/50">{weightUnit} volume</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
