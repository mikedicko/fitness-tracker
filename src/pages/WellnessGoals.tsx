import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Target,
  Sparkles,
  Moon,
  Flame,
  Timer,
  Heart,
  Zap,
  Battery,
  Footprints,
  Check,
  Trash2,
  ChevronLeft,
  MoreVertical,
  Pencil,
  TrendingUp,
  Calendar,
  X,
  BarChart3,
  AlertTriangle,
} from 'lucide-react';

// Section label component matching Home page style
const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="pt-6 pb-1.5 flex items-center gap-3">
    <span className="text-xs text-white/40 uppercase tracking-wider font-medium">
      {children}
    </span>
    <div className="flex-1 h-px bg-white/10" />
  </div>
);
import {
  useWellnessGoals,
  FITNESS_OBJECTIVES,
  FitnessObjective,
  generateGoals,
  WellnessGoals,
} from '../hooks/useWellnessGoals';
import { useUserSettings } from '../hooks/useStats';

type ViewMode = 'overview' | 'auto' | 'manual';

export default function WellnessGoalsPage() {
  const navigate = useNavigate();
  const { activeGoals, templates, createGoals, saveAsTemplate, loadTemplate, deleteTemplate, clearGoals, updateGoal } = useWellnessGoals();
  const { settings } = useUserSettings();

  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [selectedObjectives, setSelectedObjectives] = useState<FitnessObjective[]>([]);
  const [goalName, setGoalName] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [showNewGoalsWarning, setShowNewGoalsWarning] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Mock today's progress data (in a real app, this would come from a hook)
  const todayProgress = {
    sleepHours: 7.2,
    calories: 380,
    exerciseMinutes: 25,
    steps: 7500,
    restingHR: 58,
    strain: 12.5,
    recovery: 72,
  };

  // Mock weekly data (M-T-W-T-F-S-S, true = goals met)
  const weeklyProgress = [true, true, false, true, null, null, null]; // null = future/no data

  // Mock stats
  const goalStats = {
    streak: 4,
    completionRate: 78,
    daysActive: 23,
  };

  // Chart period state
  const [chartPeriod, setChartPeriod] = useState<'W' | 'M' | 'Y'>('W');

  // Mock history data for chart
  const historyData = {
    W: [
      { label: 'M', value: 71 },
      { label: 'T', value: 86 },
      { label: 'W', value: 57 },
      { label: 'T', value: 100 },
      { label: 'F', value: 43 },
      { label: 'S', value: null },
      { label: 'S', value: null },
    ],
    M: [
      { label: 'W1', value: 82 },
      { label: 'W2', value: 75 },
      { label: 'W3', value: 91 },
      { label: 'W4', value: 68 },
    ],
    Y: [
      { label: 'J', value: 65 },
      { label: 'F', value: 72 },
      { label: 'M', value: 78 },
      { label: 'A', value: 81 },
      { label: 'M', value: 85 },
      { label: 'J', value: 79 },
      { label: 'J', value: 82 },
      { label: 'A', value: 88 },
      { label: 'S', value: 76 },
      { label: 'O', value: 83 },
      { label: 'N', value: 80 },
      { label: 'D', value: null },
    ],
  };

  // Manual goal values
  const [manualGoals, setManualGoals] = useState({
    sleepHours: 7,
    calories: 500,
    exerciseMinutes: 30,
    restingHRMax: 65,
    strainMin: 10,
    recoveryMin: 50,
    steps: 10000,
  });

  // Track original values for detecting changes and enabling cancel
  const [originalGoals, setOriginalGoals] = useState<typeof manualGoals | null>(null);
  const [originalGoalName, setOriginalGoalName] = useState<string>('');

  // Editable preview goals (for auto-generate)
  const [editedPreviewGoals, setEditedPreviewGoals] = useState<{
    sleepHours: number;
    calories: number;
    exerciseMinutes: number;
    restingHRMax: number;
    strainMin: number;
    recoveryMin: number;
    steps: number;
  } | null>(null);

  // Calculate age from birthDate
  const calculateAge = (birthDate: Date | undefined): number | undefined => {
    if (!birthDate) return undefined;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const userProfile = {
    age: calculateAge(settings?.birthDate),
    weight: settings?.bodyweight,
    gender: settings?.gender as 'male' | 'female' | undefined,
  };

  const toggleObjective = (objective: FitnessObjective) => {
    const newObjectives = selectedObjectives.includes(objective)
      ? selectedObjectives.filter(o => o !== objective)
      : [...selectedObjectives, objective];

    setSelectedObjectives(newObjectives);

    // Auto-update preview goals when objectives change
    if (newObjectives.length > 0) {
      const generated = generateGoals(newObjectives, userProfile);
      setEditedPreviewGoals(generated);
    } else {
      setEditedPreviewGoals(null);
    }
  };

  const handleAutoGenerate = () => {
    if (selectedObjectives.length === 0 || !editedPreviewGoals) return;

    const name = goalName.trim() || `${selectedObjectives.map(o =>
      FITNESS_OBJECTIVES.find(f => f.id === o)?.label
    ).join(' + ')} Plan`;

    // Use the edited preview goals instead of regenerating
    createGoals(name, selectedObjectives, userProfile, editedPreviewGoals);
    setViewMode('overview');
    setSelectedObjectives([]);
    setEditedPreviewGoals(null);
    setGoalName('');
  };

  const handleManualSave = () => {
    if (!goalName.trim()) return;
    createGoals(goalName.trim(), [], userProfile, manualGoals);
    setViewMode('overview');
    setGoalName('');
  };

  // Helper to calculate progress percentage
  const getProgressPercent = (current: number, target: number, isMax = false) => {
    if (isMax) {
      // For "max" targets like resting HR, being lower is better
      return current <= target ? 100 : Math.max(0, 100 - ((current - target) / target) * 100);
    }
    return Math.min(100, (current / target) * 100);
  };

  // Overview mode - show current goals or setup options
  if (viewMode === 'overview') {
    const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    return (
      <div className="min-h-screen">
        {/* Header with back button */}
        <div
          className="sticky top-0 z-40 border-b border-white/10"
          style={{
            background: 'rgba(28, 28, 30, 0.6)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
          }}
        >
          <div className="flex items-center justify-between px-4 py-4">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/5"
            >
              <ChevronLeft size={24} className="text-white" />
            </button>
            <h1 className="text-lg font-semibold text-white">Your Goals</h1>
            {/* 3-dot menu in header */}
            {activeGoals ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/5"
                >
                  <MoreVertical size={20} className="text-white/50" />
                </button>
                {showMenu && (
                  <div className="absolute right-0 top-full mt-1 w-48 bg-dark-100 rounded-xl border border-white/10 shadow-xl z-10 overflow-hidden">
                    <button
                      onClick={() => {
                        // Pre-fill form with current goal values and store originals
                        if (activeGoals) {
                          const goals = {
                            sleepHours: activeGoals.sleepHours,
                            calories: activeGoals.calories,
                            exerciseMinutes: activeGoals.exerciseMinutes,
                            restingHRMax: activeGoals.restingHRMax,
                            strainMin: activeGoals.strainMin,
                            recoveryMin: activeGoals.recoveryMin,
                            steps: activeGoals.steps,
                          };
                          setGoalName(activeGoals.name);
                          setManualGoals(goals);
                          setOriginalGoals(goals);
                          setOriginalGoalName(activeGoals.name);
                        }
                        setViewMode('manual');
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-3 text-left text-white text-sm flex items-center gap-3 hover:bg-white/5"
                    >
                      <Pencil size={16} className="text-white/50" />
                      Edit Goals
                    </button>
                    <button
                      onClick={() => {
                        setShowNewGoalsWarning(true);
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-3 text-left text-white text-sm flex items-center gap-3 hover:bg-white/5 border-t border-white/5"
                    >
                      <Target size={16} className="text-white/50" />
                      Create New Goals
                    </button>
                    <button
                      onClick={() => {
                        clearGoals();
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-3 text-left text-red-400 text-sm flex items-center gap-3 hover:bg-white/5 border-t border-white/5"
                    >
                      <Trash2 size={16} />
                      Delete Goals
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-10" />
            )}
          </div>
        </div>

        <div className="px-4 pt-4">
          {/* Current Goals */}
          {activeGoals ? (
            <>
              {/* Goal Header */}
              <div className="pt-4 pb-6">
                {/* Centered goal name */}
                <h2 className="text-xl font-bold text-white text-center mb-3">{activeGoals.name}</h2>

                {/* Daily Score with circular progress */}
                <div className="flex flex-col items-center">
                  {(() => {
                    // Calculate percentage of goals met today
                    let goalsHit = 0;
                    const totalGoals = 7;

                    if (todayProgress.sleepHours >= activeGoals.sleepHours) goalsHit++;
                    if (todayProgress.calories >= activeGoals.calories) goalsHit++;
                    if (todayProgress.exerciseMinutes >= activeGoals.exerciseMinutes) goalsHit++;
                    if (todayProgress.steps >= activeGoals.steps) goalsHit++;
                    if (todayProgress.restingHR <= activeGoals.restingHRMax) goalsHit++;
                    if (todayProgress.strain >= activeGoals.strainMin) goalsHit++;
                    if (todayProgress.recovery >= activeGoals.recoveryMin) goalsHit++;

                    const percent = Math.round((goalsHit / totalGoals) * 100);
                    const circumference = 2 * Math.PI * 70; // radius = 70
                    const strokeDashoffset = circumference - (percent / 100) * circumference;

                    return (
                      <div className="relative w-44 h-44">
                        {/* Background circle */}
                        <svg className="w-full h-full -rotate-90">
                          <circle
                            cx="88"
                            cy="88"
                            r="70"
                            fill="none"
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth="8"
                          />
                          {/* Progress circle */}
                          <circle
                            cx="88"
                            cy="88"
                            r="70"
                            fill="none"
                            stroke="rgb(94, 200, 234)"
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            className="transition-all duration-500"
                          />
                        </svg>
                        {/* Center text */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-4xl font-bold text-white">{percent}%</span>
                          <span className="text-xs text-white/50">daily goals</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Objective tags - below the circle */}
                {activeGoals.objectives.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-2 mt-2">
                    {activeGoals.objectives.map(o => {
                      const objective = FITNESS_OBJECTIVES.find(f => f.id === o);
                      return objective ? (
                        <span
                          key={o}
                          className="px-3 py-1 text-xs bg-white/10 text-white/70 rounded-full"
                        >
                          {objective.label}
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              {/* Today's Progress Section */}
              <div>
                <SectionLabel>Today's Progress</SectionLabel>
                <div className="card space-y-3 mt-3">
                  <ProgressRow
                    icon={<Moon size={16} />}
                    label="Sleep"
                    current={todayProgress.sleepHours}
                    target={activeGoals.sleepHours}
                    suffix="h"
                    percent={getProgressPercent(todayProgress.sleepHours, activeGoals.sleepHours)}
                  />
                  <ProgressRow
                    icon={<Flame size={16} />}
                    label="Calories"
                    current={todayProgress.calories}
                    target={activeGoals.calories}
                    percent={getProgressPercent(todayProgress.calories, activeGoals.calories)}
                  />
                  <ProgressRow
                    icon={<Timer size={16} />}
                    label="Exercise"
                    current={todayProgress.exerciseMinutes}
                    target={activeGoals.exerciseMinutes}
                    suffix="min"
                    percent={getProgressPercent(todayProgress.exerciseMinutes, activeGoals.exerciseMinutes)}
                  />
                  <ProgressRow
                    icon={<Footprints size={16} />}
                    label="Steps"
                    current={todayProgress.steps}
                    target={activeGoals.steps}
                    formatValue={(v) => v.toLocaleString()}
                    percent={getProgressPercent(todayProgress.steps, activeGoals.steps)}
                  />
                  <ProgressRow
                    icon={<Heart size={16} />}
                    label="Resting HR"
                    current={todayProgress.restingHR}
                    target={activeGoals.restingHRMax}
                    suffix=" bpm"
                    isMax
                    percent={getProgressPercent(todayProgress.restingHR, activeGoals.restingHRMax, true)}
                  />
                  <ProgressRow
                    icon={<Zap size={16} />}
                    label="Strain"
                    current={todayProgress.strain}
                    target={activeGoals.strainMin}
                    isMin
                    percent={getProgressPercent(todayProgress.strain, activeGoals.strainMin)}
                  />
                  <ProgressRow
                    icon={<Battery size={16} />}
                    label="Recovery"
                    current={todayProgress.recovery}
                    target={activeGoals.recoveryMin}
                    suffix="%"
                    isMin
                    percent={getProgressPercent(todayProgress.recovery, activeGoals.recoveryMin)}
                  />
                </div>
              </div>

              {/* This Week Section */}
              <div>
                <SectionLabel>This Week</SectionLabel>
                <div className="card mt-3">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                      <Calendar size={16} className="text-white/70" />
                    </div>
                    <span className="font-medium text-white">Weekly Summary</span>
                  </div>
                  <div className="flex justify-between">
                    {dayLabels.map((day, i) => (
                      <div key={i} className="flex flex-col items-center gap-2">
                        <span className="text-xs text-white/40">{day}</span>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          weeklyProgress[i] === true
                            ? 'bg-green-500/20'
                            : weeklyProgress[i] === false
                            ? 'bg-white/5 border border-white/10'
                            : 'bg-white/5'
                        }`}>
                          {weeklyProgress[i] === true && <Check size={14} className="text-green-400" />}
                          {weeklyProgress[i] === false && <X size={14} className="text-white/20" />}
                          {weeklyProgress[i] === null && <span className="text-white/20 text-xs">—</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stats Section */}
              <div>
                <SectionLabel>Stats</SectionLabel>
                <div className="card mt-3">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                      <TrendingUp size={16} className="text-white/70" />
                    </div>
                    <span className="font-medium text-white">Goal Progress</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center p-3 bg-white/5 rounded-xl">
                      <div className="text-2xl font-bold text-white">{goalStats.streak}</div>
                      <div className="text-xs text-white/50">Day Streak</div>
                    </div>
                    <div className="text-center p-3 bg-white/5 rounded-xl">
                      <div className="text-2xl font-bold text-white">{goalStats.completionRate}%</div>
                      <div className="text-xs text-white/50">Completion</div>
                    </div>
                    <div className="text-center p-3 bg-white/5 rounded-xl">
                      <div className="text-2xl font-bold text-white">{goalStats.daysActive}</div>
                      <div className="text-xs text-white/50">Days Active</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* History Chart Section */}
              <div>
                <SectionLabel>History</SectionLabel>
                <div className="card mt-3">
                  {/* Header with period toggle */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                        <BarChart3 size={16} className="text-white/70" />
                      </div>
                      <span className="font-medium text-white">Daily Achievement</span>
                    </div>
                    {/* Period toggle */}
                    <div className="flex bg-white/5 rounded-lg p-0.5">
                      {(['W', 'M', 'Y'] as const).map((period) => (
                        <button
                          key={period}
                          onClick={() => setChartPeriod(period)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                            chartPeriod === period
                              ? 'bg-primary text-white'
                              : 'text-white/50 hover:text-white/70'
                          }`}
                        >
                          {period}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bar chart */}
                  <div className="flex items-end justify-between gap-1 h-32">
                    {historyData[chartPeriod].map((item, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full flex flex-col items-center justify-end h-24">
                          {item.value !== null ? (
                            <div
                              className="w-full max-w-8 rounded-t-md bg-primary/60"
                              style={{ height: `${item.value}%` }}
                            />
                          ) : (
                            <div className="w-full max-w-8 h-1 rounded bg-white/10" />
                          )}
                        </div>
                        <span className="text-[10px] text-white/40">{item.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Average line */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                    <span className="text-xs text-white/50">Average</span>
                    <span className="text-sm font-medium text-white">
                      {Math.round(
                        historyData[chartPeriod]
                          .filter((d) => d.value !== null)
                          .reduce((sum, d) => sum + (d.value || 0), 0) /
                          historyData[chartPeriod].filter((d) => d.value !== null).length
                      )}%
                    </span>
                  </div>
                </div>
              </div>

            </>
          ) : (
            <div>
              {/* Main CTA Card */}
              <div className="p-5 rounded-2xl bg-[#1c1c1e]/80 backdrop-blur-xl border border-white/10 text-center">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Target className="w-7 h-7 text-primary" />
                </div>
                <h2 className="text-xl font-bold mb-2">No Active Goals</h2>
                <p className="text-white/50 text-sm mb-5">
                  Set daily wellness goals to track your progress
                </p>

                <button
                  onClick={() => {
                    setOriginalGoals(null);
                    setOriginalGoalName('');
                    setViewMode('auto');
                  }}
                  className="w-full py-3 rounded-xl bg-primary/25 border border-primary/30 text-white font-semibold mb-3 flex items-center justify-center"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Auto-Generate Goals
                </button>
                <button
                  onClick={() => {
                    setOriginalGoals(null);
                    setOriginalGoalName('');
                    setGoalName('');
                    setViewMode('manual');
                  }}
                  className="w-full py-3 rounded-xl bg-white/5 text-white/70 font-medium"
                >
                  Set Custom Goals
                </button>
              </div>

              {/* Why Set Goals Section */}
              <SectionLabel>Why Set Goals?</SectionLabel>
              <div className="space-y-2">
                <div className="p-4 rounded-xl bg-[#1c1c1e]/80 backdrop-blur-xl border border-white/10 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-4 h-4 text-white/70" />
                  </div>
                  <div>
                    <p className="font-medium text-white">Stay Accountable</p>
                    <p className="text-white/50 text-sm">Daily targets keep you focused</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#1c1c1e]/80 backdrop-blur-xl border border-white/10 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-4 h-4 text-white/70" />
                  </div>
                  <div>
                    <p className="font-medium text-white">Track Progress</p>
                    <p className="text-white/50 text-sm">See how you're improving week over week</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#1c1c1e]/80 backdrop-blur-xl border border-white/10 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                    <Flame className="w-4 h-4 text-white/70" />
                  </div>
                  <div>
                    <p className="font-medium text-white">Build Streaks</p>
                    <p className="text-white/50 text-sm">Hit your goals daily and grow your streak</p>
                  </div>
                </div>
              </div>

              {/* Social Proof Section */}
              <SectionLabel>Community Stats</SectionLabel>
              <div className="p-4 rounded-xl bg-[#1c1c1e]/80 backdrop-blur-xl border border-white/10">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">12.4k</p>
                    <p className="text-white/40 text-xs">Active Goals</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">78%</p>
                    <p className="text-white/40 text-xs">Avg Completion</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">5.2</p>
                    <p className="text-white/40 text-xs">Avg Day Streak</p>
                  </div>
                </div>
              </div>

              {/* Social proof - outside card */}
              <div className="flex items-center justify-center gap-3 pt-4 pb-2">
                {/* Stacked profile images */}
                <div className="flex -space-x-2">
                  <img
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face"
                    alt=""
                    className="w-8 h-8 rounded-full border-2 border-dark object-cover"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
                    alt=""
                    className="w-8 h-8 rounded-full border-2 border-dark object-cover"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face"
                    alt=""
                    className="w-8 h-8 rounded-full border-2 border-dark object-cover"
                  />
                </div>
                <p className="text-white/50 text-sm">
                  <span className="text-white font-medium">+1,234</span> others are crushing their goals
                </p>
              </div>
            </div>
          )}

          {/* Saved Templates */}
          {templates.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-white mb-4">Saved Templates</h3>
              <div className="space-y-2">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="flex items-center justify-between p-3 bg-dark-100 rounded-xl"
                  >
                    <button
                      onClick={() => loadTemplate(template.id)}
                      className="flex-1 text-left"
                    >
                      <p className="font-medium text-white">{template.name}</p>
                      <p className="text-xs text-dark-500">
                        {template.sleepHours}h sleep • {template.calories} cal • {template.steps.toLocaleString()} steps
                      </p>
                    </button>
                    <button
                      onClick={() => deleteTemplate(template.id)}
                      className="p-2 text-dark-400 hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Warning Modal for Create New Goals */}
        {showNewGoalsWarning && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/60"
              onClick={() => setShowNewGoalsWarning(false)}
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
                <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mb-4">
                  <AlertTriangle size={32} className="text-yellow-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Create New Goals?</h3>
                <p className="text-sm text-white/60 mb-4">
                  Creating new goals will reset your current progress and history. This cannot be undone.
                </p>
                <div className="w-full p-3 bg-white/5 rounded-xl mb-6">
                  <p className="text-xs text-white/50 mb-1">Recommended</p>
                  <p className="text-sm text-white">
                    Edit your existing goals instead to keep your streak and progress.
                  </p>
                </div>
                <div className="flex flex-col gap-2 w-full">
                  <button
                    onClick={() => {
                      // Pre-fill form with current goal values for editing
                      if (activeGoals) {
                        const goals = {
                          sleepHours: activeGoals.sleepHours,
                          calories: activeGoals.calories,
                          exerciseMinutes: activeGoals.exerciseMinutes,
                          restingHRMax: activeGoals.restingHRMax,
                          strainMin: activeGoals.strainMin,
                          recoveryMin: activeGoals.recoveryMin,
                          steps: activeGoals.steps,
                        };
                        setGoalName(activeGoals.name);
                        setManualGoals(goals);
                        setOriginalGoals(goals);
                        setOriginalGoalName(activeGoals.name);
                      }
                      setViewMode('manual');
                      setShowNewGoalsWarning(false);
                    }}
                    className="w-full py-3 px-4 rounded-xl bg-primary/25 text-white border border-primary/30 font-medium hover:bg-primary/35 transition-colors"
                  >
                    Edit Existing Goals
                  </button>
                  <button
                    onClick={() => {
                      clearGoals();
                      setSelectedObjectives([]);
                      setEditedPreviewGoals(null);
                      setGoalName('');
                      setOriginalGoals(null);
                      setOriginalGoalName('');
                      setViewMode('auto');
                      setShowNewGoalsWarning(false);
                    }}
                    className="w-full py-3 px-4 rounded-xl bg-white/5 text-white/70 font-medium hover:bg-white/10 transition-colors"
                  >
                    Start Fresh Anyway
                  </button>
                  <button
                    onClick={() => setShowNewGoalsWarning(false)}
                    className="w-full py-2 text-white/50 text-sm hover:text-white/70 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Auto-generate mode
  if (viewMode === 'auto') {
    return (
      <div className="min-h-screen pb-6">
        {/* Header - matching app header style */}
        <div
          className="sticky top-0 z-40 border-b border-white/10"
          style={{
            background: 'rgba(28, 28, 30, 0.6)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
          }}
        >
          <div className="flex items-center justify-between px-4 py-4">
            <button
              onClick={() => setViewMode('overview')}
              className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/5"
            >
              <ChevronLeft size={24} className="text-white" />
            </button>
            <h1 className="text-lg font-semibold text-white">Auto-Generate Goals</h1>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>
        </div>

        <div className="px-4 py-6 space-y-6">
          {/* Objectives Selection */}
          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <Sparkles size={20} className="text-primary" />
              <h2 className="font-semibold text-white">What do you want to achieve?</h2>
            </div>
            <p className="text-sm text-dark-500 mb-4">Select one or more objectives</p>

            <div className="space-y-2">
              {FITNESS_OBJECTIVES.map((objective) => (
                <button
                  key={objective.id}
                  onClick={() => toggleObjective(objective.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                    selectedObjectives.includes(objective.id)
                      ? 'bg-primary/10 border-primary/50'
                      : 'bg-dark-100 border-transparent hover:border-dark-200'
                  }`}
                >
                  <div className="text-left">
                    <p className="font-medium text-white">{objective.label}</p>
                    <p className="text-xs text-dark-500">{objective.description}</p>
                  </div>
                  {selectedObjectives.includes(objective.id) && (
                    <Check size={20} className="text-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Preview Generated Goals - Editable */}
          {editedPreviewGoals && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">Preview Goals</h3>
                <button
                  onClick={() => {
                    // Pre-fill manual goals with preview values and switch to manual mode
                    setManualGoals({
                      sleepHours: editedPreviewGoals.sleepHours,
                      calories: editedPreviewGoals.calories,
                      exerciseMinutes: editedPreviewGoals.exerciseMinutes,
                      restingHRMax: editedPreviewGoals.restingHRMax,
                      strainMin: editedPreviewGoals.strainMin,
                      recoveryMin: editedPreviewGoals.recoveryMin,
                      steps: editedPreviewGoals.steps,
                    });
                    setViewMode('manual');
                  }}
                  className="text-primary text-sm"
                >
                  Tap to edit
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <EditablePreviewItem
                  icon={<Moon size={14} />}
                  label="Sleep"
                  value={editedPreviewGoals.sleepHours}
                  suffix="h"
                  onChange={(v) => setEditedPreviewGoals({ ...editedPreviewGoals, sleepHours: v })}
                  step={0.5}
                />
                <EditablePreviewItem
                  icon={<Flame size={14} />}
                  label="Calories"
                  value={editedPreviewGoals.calories}
                  onChange={(v) => setEditedPreviewGoals({ ...editedPreviewGoals, calories: v })}
                  step={50}
                />
                <EditablePreviewItem
                  icon={<Timer size={14} />}
                  label="Exercise"
                  value={editedPreviewGoals.exerciseMinutes}
                  suffix="min"
                  onChange={(v) => setEditedPreviewGoals({ ...editedPreviewGoals, exerciseMinutes: v })}
                  step={5}
                />
                <EditablePreviewItem
                  icon={<Footprints size={14} />}
                  label="Steps"
                  value={editedPreviewGoals.steps}
                  onChange={(v) => setEditedPreviewGoals({ ...editedPreviewGoals, steps: v })}
                  step={1000}
                  formatValue={(v) => v.toLocaleString()}
                />
                <EditablePreviewItem
                  icon={<Heart size={14} />}
                  label="RHR Max"
                  value={editedPreviewGoals.restingHRMax}
                  onChange={(v) => setEditedPreviewGoals({ ...editedPreviewGoals, restingHRMax: v })}
                  step={1}
                />
                <EditablePreviewItem
                  icon={<Zap size={14} />}
                  label="Strain Min"
                  value={editedPreviewGoals.strainMin}
                  onChange={(v) => setEditedPreviewGoals({ ...editedPreviewGoals, strainMin: v })}
                  step={0.5}
                />
                <EditablePreviewItem
                  icon={<Battery size={14} />}
                  label="Recovery"
                  value={editedPreviewGoals.recoveryMin}
                  prefix="≥"
                  suffix="%"
                  onChange={(v) => setEditedPreviewGoals({ ...editedPreviewGoals, recoveryMin: v })}
                  step={5}
                />
              </div>
            </div>
          )}

          {/* Goal Name */}
          <div className="card">
            <label className="block text-sm text-dark-500 mb-2">Goal Name (optional)</label>
            <input
              type="text"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              placeholder="e.g., Summer Shred Plan"
              className="w-full bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-white"
            />
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={handleAutoGenerate}
              disabled={selectedObjectives.length === 0}
              className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 ${
                selectedObjectives.length > 0
                  ? 'bg-primary text-white'
                  : 'bg-dark-200 text-dark-500'
              }`}
            >
              <Sparkles size={18} />
              Generate Goals
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Manual mode
  return (
    <div className="min-h-screen pb-6">
      {/* Header - matching app header style */}
      <div
        className="sticky top-0 z-40 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        }}
      >
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={() => {
              setViewMode('overview');
              setGoalName('');
              setOriginalGoals(null);
              setOriginalGoalName('');
            }}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/5"
          >
            <ChevronLeft size={24} className="text-white" />
          </button>
          <h1 className="text-lg font-semibold text-white">Custom Goals</h1>
          <div className="w-10" /> {/* Spacer for centering */}
        </div>
      </div>

      <div className="px-4 py-4 space-y-4 relative">
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-4">Set Your Daily Targets</h2>

          <div>
            <GoalInput
              icon={<Moon className="w-5 h-5" />}
              label="Sleep"
              value={manualGoals.sleepHours}
              onChange={(v) => setManualGoals({ ...manualGoals, sleepHours: v })}
              unit="hours"
              min={4}
              max={12}
              step={0.5}
              isFirst
            />
            <GoalInput
              icon={<Flame className="w-5 h-5" />}
              label="Active Calories"
              value={manualGoals.calories}
              onChange={(v) => setManualGoals({ ...manualGoals, calories: v })}
              unit="cal"
              min={100}
              max={2000}
              step={50}
            />
            <GoalInput
              icon={<Timer className="w-5 h-5" />}
              label="Exercise"
              value={manualGoals.exerciseMinutes}
              onChange={(v) => setManualGoals({ ...manualGoals, exerciseMinutes: v })}
              unit="min"
              min={10}
              max={120}
              step={5}
            />
            <GoalInput
              icon={<Footprints className="w-5 h-5" />}
              label="Steps"
              value={manualGoals.steps}
              onChange={(v) => setManualGoals({ ...manualGoals, steps: v })}
              unit="steps"
              min={2000}
              max={30000}
              step={1000}
            />
            <GoalInput
              icon={<Heart className="w-5 h-5" />}
              label="Resting HR (max)"
              value={manualGoals.restingHRMax}
              onChange={(v) => setManualGoals({ ...manualGoals, restingHRMax: v })}
              unit="bpm"
              min={40}
              max={100}
              step={1}
            />
            <GoalInput
              icon={<Zap className="w-5 h-5" />}
              label="Strain (min)"
              value={manualGoals.strainMin}
              onChange={(v) => setManualGoals({ ...manualGoals, strainMin: v })}
              unit=""
              min={0}
              max={21}
              step={0.5}
            />
            <GoalInput
              icon={<Battery className="w-5 h-5" />}
              label="Recovery (min)"
              value={manualGoals.recoveryMin}
              onChange={(v) => setManualGoals({ ...manualGoals, recoveryMin: v })}
              unit="%"
              min={0}
              max={100}
              step={5}
              isLast
            />
          </div>
        </div>

        {/* Goal Name */}
        <div className="card">
          <label className="block text-sm text-white/70 mb-2">Goal Name</label>
          <input
            type="text"
            value={goalName}
            onChange={(e) => setGoalName(e.target.value)}
            placeholder="e.g., Summer Shred"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
            required
          />
        </div>

        {/* Actions */}
        {(() => {
          // Check if we're editing existing goals and if values have changed
          const isEditing = originalGoals !== null;
          const hasChanges = isEditing && (
            goalName !== originalGoalName ||
            manualGoals.sleepHours !== originalGoals.sleepHours ||
            manualGoals.calories !== originalGoals.calories ||
            manualGoals.exerciseMinutes !== originalGoals.exerciseMinutes ||
            manualGoals.restingHRMax !== originalGoals.restingHRMax ||
            manualGoals.strainMin !== originalGoals.strainMin ||
            manualGoals.recoveryMin !== originalGoals.recoveryMin ||
            manualGoals.steps !== originalGoals.steps
          );
          const canSave = isEditing ? (hasChanges && goalName.trim()) : goalName.trim();

          return (
            <div className="space-y-3">
              <button
                onClick={handleManualSave}
                disabled={!canSave}
                className={`w-full py-4 rounded-xl font-semibold ${
                  canSave
                    ? 'bg-primary text-white'
                    : 'bg-dark-200 text-dark-500'
                }`}
              >
                Save Goals
              </button>
              {isEditing && hasChanges && (
                <button
                  onClick={() => {
                    // Revert to original values
                    setManualGoals(originalGoals);
                    setGoalName(originalGoalName);
                  }}
                  className="w-full py-3 rounded-xl font-medium bg-white/5 text-white/70"
                >
                  Cancel Changes
                </button>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// Helper components
function GoalRow({ icon, color, label, value, suffix = '', onEdit }: {
  icon: React.ReactNode;
  color: string;
  label: string;
  value: string;
  suffix?: string;
  onEdit: (value: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(value.replace(/[^0-9.]/g, ''));

  return (
    <div className="flex items-center justify-between p-3 bg-dark-100 rounded-xl">
      <div className="flex items-center gap-3">
        <span style={{ color }}>{icon}</span>
        <span className="text-sm text-dark-400">{label}</span>
      </div>
      {editing ? (
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="w-20 bg-dark-200 rounded px-2 py-1 text-white text-right text-sm"
            autoFocus
          />
          <button
            onClick={() => {
              onEdit(editValue);
              setEditing(false);
            }}
            className="text-primary"
          >
            <Check size={16} />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="font-medium text-white"
        >
          {value}{suffix && <span className="text-dark-500 text-sm ml-1">{suffix}</span>}
        </button>
      )}
    </div>
  );
}

function GoalInput({ icon, label, value, onChange, unit, min, max, step, isFirst = false, isLast = false }: {
  icon: React.ReactNode;
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit: string;
  min: number;
  max: number;
  step: number;
  isFirst?: boolean;
  isLast?: boolean;
}) {
  // Padding: no top on first, no bottom on last, border between items
  const paddingClass = isFirst
    ? 'pb-4'
    : isLast
    ? 'pt-4'
    : 'py-4';

  return (
    <div className={`flex items-center justify-between ${paddingClass} ${!isLast ? 'border-b border-white/5' : ''}`}>
      <div className="flex items-center gap-3">
        <span className="text-white/50">{icon}</span>
        <span className="text-white">{label}</span>
      </div>
      {/* Combined input with unit inside */}
      <div className="flex items-center w-32 px-3 py-2 rounded-lg bg-white/5 border border-white/10">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          min={min}
          max={max}
          step={step}
          className="flex-1 bg-transparent text-white text-left outline-none w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          placeholder="0"
        />
        {unit && <span className="text-white/40 text-sm ml-2 shrink-0">{unit}</span>}
      </div>
    </div>
  );
}

function PreviewItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-dark-100 rounded-xl p-3">
      <div className="flex items-center gap-2 text-white/60 mb-1">
        {icon}
        <span className="text-xs text-white/60">{label}</span>
      </div>
      <p className="font-semibold text-white">{value}</p>
    </div>
  );
}

function EditablePreviewItem({
  icon,
  label,
  value,
  prefix = '',
  suffix = '',
  onChange,
  step = 1,
  formatValue,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  onChange: (value: number) => void;
  step?: number;
  formatValue?: (value: number) => string;
}) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(value.toString());
  const inputRef = useRef<HTMLInputElement>(null);

  const displayValue = formatValue ? formatValue(value) : value.toString();

  // Focus input when editing starts
  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  // Update editValue when value prop changes
  useEffect(() => {
    if (!editing) {
      setEditValue(value.toString());
    }
  }, [value, editing]);

  const handleSave = () => {
    const parsed = parseFloat(editValue);
    if (!isNaN(parsed)) {
      onChange(parsed);
    }
    setEditing(false);
  };

  const handleClick = () => {
    if (!editing) {
      setEditValue(value.toString());
      setEditing(true);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className="bg-dark-100 rounded-xl p-3 text-left w-full active:bg-dark-200 transition-colors cursor-pointer select-none"
      style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
      onClick={handleClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick(); }}
    >
      <div className="flex items-center gap-2 text-white/60 mb-1">
        {icon}
        <span className="text-xs text-white/60">{label}</span>
      </div>
      {editing ? (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <input
            ref={inputRef}
            type="number"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') setEditing(false);
            }}
            step={step}
            className="w-full bg-dark-200 rounded px-2 py-1 text-white font-semibold text-lg border border-primary/50"
          />
        </div>
      ) : (
        <p className="font-semibold text-white">{prefix}{displayValue}{suffix}</p>
      )}
    </div>
  );
}

// Progress row with mini progress bar - all cyan
function ProgressRow({
  icon,
  label,
  current,
  target,
  suffix = '',
  percent,
  isMax = false,
  isMin = false,
  formatValue,
}: {
  icon: React.ReactNode;
  label: string;
  current: number;
  target: number;
  suffix?: string;
  percent: number;
  isMax?: boolean;
  isMin?: boolean;
  formatValue?: (v: number) => string;
}) {
  const displayCurrent = formatValue ? formatValue(current) : current.toString();
  const displayTarget = formatValue ? formatValue(target) : target.toString();
  const isComplete = percent >= 100;

  return (
    <div className="p-3 bg-dark-100 rounded-xl">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-white/50">{icon}</span>
          <span className="text-sm text-white/70">{label}</span>
        </div>
        <div className="text-sm">
          <span className="text-white font-medium">
            {displayCurrent}{suffix}
          </span>
          <span className="text-white/40"> / {isMax ? '≤' : isMin ? '≥' : ''}{displayTarget}{suffix}</span>
        </div>
      </div>
      {/* Mini progress bar with target line */}
      <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${isComplete ? 'bg-green-500' : 'bg-primary'}`}
          style={{ width: `${Math.min(100, percent)}%` }}
        />
        {/* Target line marker */}
        <div
          className="absolute top-0 w-0.5 h-full bg-white/50 rounded-full"
          style={{ left: '100%', transform: 'translateX(-100%)' }}
        />
      </div>
    </div>
  );
}
