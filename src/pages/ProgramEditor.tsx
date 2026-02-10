import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Plus,
  Minus,
  Check,
  X,
  Calendar,
  Dumbbell,
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { usePrograms, createBlankProgram } from '../hooks/usePrograms';
import { useWorkoutTemplates } from '../hooks/useWorkouts';
import { WorkoutProgram, ProgramWeek, ProgramDay } from '../types';
import WeekGrid from '../components/programs/WeekGrid';
import BottomSheet from '../components/common/BottomSheet';

export default function ProgramEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const { createProgram, updateProgram } = usePrograms();
  const { templates } = useWorkoutTemplates();

  // Load existing program if editing
  const existingProgram = useLiveQuery(
    () => (id ? db.workoutPrograms.get(id) : undefined),
    [id]
  );

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [durationWeeks, setDurationWeeks] = useState(4);
  const [weeks, setWeeks] = useState<ProgramWeek[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  // Template picker state
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [selectedDayLocation, setSelectedDayLocation] = useState<{
    weekIndex: number;
    dayIndex: number;
  } | null>(null);

  // Initialize form when editing
  useEffect(() => {
    if (existingProgram) {
      setName(existingProgram.name);
      setDescription(existingProgram.description || '');
      setDurationWeeks(existingProgram.durationWeeks);
      setWeeks(existingProgram.weeks);
    } else if (!isEditing) {
      // Create blank structure for new program
      const blank = createBlankProgram(durationWeeks);
      setWeeks(blank.weeks);
    }
  }, [existingProgram, isEditing, durationWeeks]);

  // Update weeks when duration changes (only for new programs)
  const handleDurationChange = (newDuration: number) => {
    if (newDuration < 1 || newDuration > 52) return;
    setDurationWeeks(newDuration);
    setHasChanges(true);

    if (newDuration > weeks.length) {
      // Add weeks
      const newWeeks = [...weeks];
      for (let w = weeks.length + 1; w <= newDuration; w++) {
        const days: ProgramDay[] = [];
        for (let d = 1; d <= 7; d++) {
          days.push({ dayNumber: d, isRestDay: true });
        }
        newWeeks.push({ weekNumber: w, days, isDeload: false });
      }
      setWeeks(newWeeks);
    } else {
      // Remove weeks
      setWeeks(weeks.slice(0, newDuration));
    }
  };

  // Handle day click to open template picker
  const handleDayClick = (weekIndex: number, dayIndex: number) => {
    setSelectedDayLocation({ weekIndex, dayIndex });
    setShowTemplatePicker(true);
  };

  // Assign template to day
  const handleTemplateSelect = (templateId: string | null) => {
    if (!selectedDayLocation) return;

    const { weekIndex, dayIndex } = selectedDayLocation;
    const newWeeks = [...weeks];
    const template = templateId ? templates.find(t => t.id === templateId) : null;

    newWeeks[weekIndex] = {
      ...newWeeks[weekIndex],
      days: newWeeks[weekIndex].days.map((day, idx) =>
        idx === dayIndex
          ? {
              ...day,
              templateId: templateId || undefined,
              templateName: template?.name,
              isRestDay: !templateId,
            }
          : day
      ),
    };

    setWeeks(newWeeks);
    setHasChanges(true);
    setShowTemplatePicker(false);
    setSelectedDayLocation(null);
  };

  // Toggle deload week
  const handleToggleDeload = (weekIndex: number) => {
    const newWeeks = [...weeks];
    newWeeks[weekIndex] = {
      ...newWeeks[weekIndex],
      isDeload: !newWeeks[weekIndex].isDeload,
    };
    setWeeks(newWeeks);
    setHasChanges(true);
  };

  // Save program
  const handleSave = async () => {
    if (!name.trim()) return;

    const programData = {
      name: name.trim(),
      description: description.trim() || undefined,
      weeks,
      durationWeeks,
      currentWeek: existingProgram?.currentWeek || 1,
      currentDay: existingProgram?.currentDay || 1,
      isActive: existingProgram?.isActive || false,
      startDate: existingProgram?.startDate,
    };

    if (isEditing && id) {
      await updateProgram(id, programData);
    } else {
      await createProgram(programData);
    }

    navigate('/programs');
  };

  const selectedDay = selectedDayLocation
    ? weeks[selectedDayLocation.weekIndex]?.days[selectedDayLocation.dayIndex]
    : null;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
          paddingLeft: 'max(1rem, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(1rem, env(safe-area-inset-right, 0px))',
        }}
      >
        <div className="flex items-center justify-between pb-3">
          <button onClick={() => navigate(-1)} className="btn-icon-ghost">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-semibold text-white">
            {isEditing ? 'Edit Program' : 'New Program'}
          </h1>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="btn-icon-ghost text-primary disabled:opacity-50"
          >
            <Save size={20} />
          </button>
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div style={{ height: 'calc(env(safe-area-inset-top, 0px) + 70px)' }} />

      <div className="px-4 py-6 space-y-6">
        {/* Program details */}
        <div className="card space-y-4">
          <div>
            <label className="text-sm text-dark-500 block mb-1">Program Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setHasChanges(true);
              }}
              placeholder="e.g., 5/3/1 BBB, PPL Split, etc."
              className="input w-full"
            />
          </div>

          <div>
            <label className="text-sm text-dark-500 block mb-1">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setHasChanges(true);
              }}
              placeholder="Brief description of this program..."
              className="input w-full min-h-[80px] resize-none"
            />
          </div>

          <div>
            <label className="text-sm text-dark-500 block mb-2">Duration</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleDurationChange(durationWeeks - 1)}
                disabled={durationWeeks <= 1}
                className="btn-icon-ghost disabled:opacity-50"
              >
                <Minus size={18} />
              </button>
              <span className="text-xl font-semibold text-white min-w-[80px] text-center">
                {durationWeeks} {durationWeeks === 1 ? 'week' : 'weeks'}
              </span>
              <button
                onClick={() => handleDurationChange(durationWeeks + 1)}
                disabled={durationWeeks >= 52}
                className="btn-icon-ghost"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-primary/10 rounded-xl p-4 flex items-start gap-3">
          <Calendar size={20} className="text-primary flex-shrink-0 mt-0.5" />
          <div className="text-sm text-dark-400">
            <p className="font-medium text-white mb-1">Schedule Your Workouts</p>
            <p>Tap on any day to assign a workout template. Days without a template are rest days.</p>
          </div>
        </div>

        {/* Week grids */}
        <div className="space-y-4">
          {weeks.map((week, weekIndex) => (
            <WeekGrid
              key={week.weekNumber}
              week={week}
              weekIndex={weekIndex}
              templates={templates}
              onDayClick={handleDayClick}
              onToggleDeload={handleToggleDeload}
              editable={true}
            />
          ))}
        </div>

        {/* Quick stats */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Program Summary</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-primary">
                {weeks.reduce((count, w) => count + w.days.filter(d => !d.isRestDay).length, 0)}
              </p>
              <p className="text-xs text-dark-500">Total Workouts</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {weeks.filter(w => w.isDeload).length}
              </p>
              <p className="text-xs text-dark-500">Deload Weeks</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {weeks.reduce((count, w) => count + w.days.filter(d => d.isRestDay).length, 0)}
              </p>
              <p className="text-xs text-dark-500">Rest Days</p>
            </div>
          </div>
        </div>
      </div>

      {/* Template picker bottom sheet */}
      <BottomSheet
        isOpen={showTemplatePicker}
        onClose={() => {
          setShowTemplatePicker(false);
          setSelectedDayLocation(null);
        }}
        title={`Select Workout for Day ${selectedDay?.dayNumber || ''}`}
      >
        <div className="space-y-2 max-h-[50vh] overflow-y-auto">
          {/* Rest day option */}
          <button
            onClick={() => handleTemplateSelect(null)}
            className={`w-full p-3 rounded-xl flex items-center gap-3 transition-colors ${
              selectedDay?.isRestDay
                ? 'bg-primary/20 ring-1 ring-primary'
                : 'bg-dark-100 hover:bg-dark-200'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-dark-200 flex items-center justify-center">
              <X size={18} className="text-dark-400" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-medium text-white">Rest Day</p>
              <p className="text-xs text-dark-500">No workout scheduled</p>
            </div>
            {selectedDay?.isRestDay && (
              <Check size={18} className="text-primary" />
            )}
          </button>

          {/* Template options */}
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => handleTemplateSelect(template.id)}
              className={`w-full p-3 rounded-xl flex items-center gap-3 transition-colors ${
                selectedDay?.templateId === template.id
                  ? 'bg-primary/20 ring-1 ring-primary'
                  : 'bg-dark-100 hover:bg-dark-200'
              }`}
            >
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Dumbbell size={18} className="text-primary" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-white">{template.name}</p>
                <p className="text-xs text-dark-500">
                  {template.exercises.length} exercises
                  {template.targetMuscles.length > 0 && (
                    <> • {template.targetMuscles.slice(0, 2).join(', ')}</>
                  )}
                </p>
              </div>
              {selectedDay?.templateId === template.id && (
                <Check size={18} className="text-primary" />
              )}
            </button>
          ))}

          {templates.length === 0 && (
            <div className="text-center py-8 text-dark-500">
              <p>No templates yet.</p>
              <button
                onClick={() => navigate('/workout/new')}
                className="text-primary mt-2"
              >
                Create a template
              </button>
            </div>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
