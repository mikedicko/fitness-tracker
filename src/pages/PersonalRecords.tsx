import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, Dumbbell } from 'lucide-react';
import { useStats, useUserSettings } from '../hooks/useStats';
import { useExercises } from '../hooks/useExercises';
import { PersonalRecord, MuscleGroup } from '../types';

type TabType = 'all' | 'recent' | 'close';
type BodyArea = 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core';

const bodyAreaConfig: Record<BodyArea, { muscles: MuscleGroup[] }> = {
  Chest: { muscles: ['chest'] },
  Back: { muscles: ['back', 'lats', 'traps'] },
  Shoulders: { muscles: ['shoulders'] },
  Arms: { muscles: ['biceps', 'triceps', 'forearms'] },
  Legs: { muscles: ['quads', 'hamstrings', 'glutes', 'calves'] },
  Core: { muscles: ['core'] },
};

const bodyAreaOrder: BodyArea[] = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core'];

function getBodyAreaForMuscle(muscle: MuscleGroup): BodyArea {
  for (const [area, config] of Object.entries(bodyAreaConfig)) {
    if (config.muscles.includes(muscle)) {
      return area as BodyArea;
    }
  }
  return 'Core';
}

// Section Label component (same as Home page)
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="pt-6 pb-1.5 flex items-center gap-3">
      <span className="text-xs text-white/40 uppercase tracking-wider font-medium">
        {children}
      </span>
      <div className="flex-1 h-px bg-white/10" />
    </div>
  );
}

// Mock data for recent PRs
const mockRecentPRs = [
  { id: '1', exercise: 'Bench Press', exerciseId: 'bench-press', workoutSessionId: 'session-123', previousWeight: 100, newWeight: 102.5, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), improvement: 2.5 },
  { id: '2', exercise: 'Barbell Curl', exerciseId: 'barbell-curl', workoutSessionId: 'session-124', previousWeight: 40, newWeight: 42.5, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), improvement: 2.5 },
  { id: '3', exercise: 'Deadlift', exerciseId: 'deadlift', workoutSessionId: 'session-125', previousWeight: 180, newWeight: 185, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), improvement: 5 },
  { id: '4', exercise: 'Overhead Press', exerciseId: 'overhead-press', workoutSessionId: 'session-126', previousWeight: 60, newWeight: 62.5, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), improvement: 2.5 },
];

// Mock data for near PRs
const mockNearPRs = [
  { id: '1', exercise: 'Squat', exerciseId: 'barbell-squat', currentBest: 140, potentialPR: 145, confidence: 92 },
  { id: '2', exercise: 'Tricep Pushdown', exerciseId: 'tricep-pushdown', currentBest: 35, potentialPR: 37.5, confidence: 88 },
  { id: '3', exercise: 'Lat Pulldown', exerciseId: 'lat-pulldown', currentBest: 75, potentialPR: 80, confidence: 85 },
  { id: '4', exercise: 'Leg Press', exerciseId: 'leg-press', currentBest: 200, potentialPR: 210, confidence: 78 },
];

// Mock PRs for All tab (grouped by body area)
const mockAllPRs: Record<BodyArea, { id: string; exerciseName: string; exerciseId: string; type: string; value: number; achievedAt: Date }[]> = {
  Chest: [
    { id: 'c1', exerciseName: 'Barbell Bench Press', exerciseId: 'bench-press', type: 'weight', value: 102.5, achievedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
    { id: 'c2', exerciseName: 'Incline Dumbbell Press', exerciseId: 'incline-db-press', type: 'weight', value: 40, achievedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
  ],
  Back: [
    { id: 'b1', exerciseName: 'Deadlift', exerciseId: 'deadlift', type: 'weight', value: 185, achievedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
    { id: 'b2', exerciseName: 'Barbell Row', exerciseId: 'barbell-row', type: 'weight', value: 90, achievedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
    { id: 'b3', exerciseName: 'Lat Pulldown', exerciseId: 'lat-pulldown', type: 'weight', value: 75, achievedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
  ],
  Shoulders: [
    { id: 's1', exerciseName: 'Overhead Press', exerciseId: 'overhead-press', type: 'weight', value: 62.5, achievedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    { id: 's2', exerciseName: 'Lateral Raise', exerciseId: 'lateral-raise', type: 'weight', value: 15, achievedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000) },
  ],
  Arms: [
    { id: 'a1', exerciseName: 'Barbell Curl', exerciseId: 'barbell-curl', type: 'weight', value: 42.5, achievedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    { id: 'a2', exerciseName: 'Tricep Pushdown', exerciseId: 'tricep-pushdown', type: 'weight', value: 35, achievedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
    { id: 'a3', exerciseName: 'Hammer Curl', exerciseId: 'hammer-curl', type: 'weight', value: 20, achievedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000) },
  ],
  Legs: [
    { id: 'l1', exerciseName: 'Barbell Squat', exerciseId: 'barbell-squat', type: 'weight', value: 140, achievedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
    { id: 'l2', exerciseName: 'Leg Press', exerciseId: 'leg-press', type: 'weight', value: 200, achievedAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000) },
    { id: 'l3', exerciseName: 'Romanian Deadlift', exerciseId: 'rdl', type: 'weight', value: 100, achievedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
  ],
  Core: [
    { id: 'co1', exerciseName: 'Cable Crunch', exerciseId: 'cable-crunch', type: 'weight', value: 50, achievedAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000) },
  ],
};

export default function PersonalRecords() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabType) || 'all';
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  const { recentPRs: allPRs } = useStats();
  const { settings } = useUserSettings();
  const { exercises } = useExercises();
  const weightUnit = settings?.weightUnit || 'kg';

  // Group PRs by body area
  const groupedPRs = useMemo(() => {
    const groups: Record<BodyArea, PersonalRecord[]> = {
      Chest: [],
      Back: [],
      Shoulders: [],
      Arms: [],
      Legs: [],
      Core: [],
    };

    (allPRs || []).forEach((pr) => {
      const exercise = exercises.find((e) => e.id === pr.exerciseId);
      if (exercise && exercise.primaryMuscles.length > 0) {
        const bodyArea = getBodyAreaForMuscle(exercise.primaryMuscles[0]);
        groups[bodyArea].push(pr);
      }
    });

    return groups;
  }, [allPRs, exercises]);

  const handlePRClick = (pr: PersonalRecord) => {
    navigate(`/exercise/${pr.exerciseId}`);
  };

  const tabs: { id: TabType; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'recent', label: 'Recent PRs' },
    { id: 'close', label: 'Close to PR' },
  ];

  return (
    <div className="min-h-screen">
      {/* Combined Header with Title and Tabs */}
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.8)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
          paddingLeft: 'max(1rem, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(1rem, env(safe-area-inset-right, 0px))',
        }}
      >
        {/* Title Row */}
        <div className="flex items-center justify-between pb-3">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 -ml-2 flex items-center justify-center text-white"
          >
            <ChevronLeft size={28} />
          </button>
          <h1 className="text-[17px] font-semibold text-white">Personal Records</h1>
          <div className="w-10 h-10" />
        </div>

        {/* Tab Bar */}
        <div className="pb-3">
          <div className="period-selector">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`period-pill flex-1 ${activeTab === tab.id ? 'active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div style={{ height: 'calc(env(safe-area-inset-top, 0px) + 116px)' }} />

      {/* Content */}
      <div className="px-4 py-2">
        {/* ALL TAB - Grouped by muscle */}
        {activeTab === 'all' && (
          <>
            {bodyAreaOrder.map((area) => {
              const areaPRs = mockAllPRs[area];
              if (areaPRs.length === 0) return null;

              return (
                <div key={area}>
                  <SectionLabel>{area}</SectionLabel>

                  {/* PRs in this area */}
                  <div className="space-y-2">
                    {areaPRs.map((pr) => (
                      <button
                        key={pr.id}
                        onClick={() => navigate(`/exercise/${pr.exerciseId}`)}
                        className="w-full flex items-center justify-between p-3 rounded-2xl text-left active:scale-[0.98] transition-transform border border-white/10"
                        style={{
                          background: 'rgba(28, 28, 30, 0.6)',
                          backdropFilter: 'blur(20px)',
                          WebkitBackdropFilter: 'blur(20px)',
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                            <Dumbbell size={18} className="text-white/50" />
                          </div>
                          <div>
                            <p className="font-medium text-white text-[15px]">{pr.exerciseName}</p>
                            <p className="text-xs text-white/40">
                              {new Date(pr.achievedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-semibold">
                          {pr.type === 'weight' && `${pr.value} ${weightUnit}`}
                          {pr.type === 'reps' && `${pr.value} reps`}
                          {pr.type === 'estimated1rm' && `${pr.value} E1RM`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* RECENT PRs TAB */}
        {activeTab === 'recent' && (
          <>
            {mockRecentPRs.length > 0 ? (
              <div className="space-y-3 pt-4">
                {mockRecentPRs.map((pr) => {
                  const daysAgo = Math.floor((Date.now() - pr.date.getTime()) / (1000 * 60 * 60 * 24));
                  return (
                    <button
                      key={pr.id}
                      onClick={() => navigate(`/workout/history/${pr.workoutSessionId}`)}
                      className="w-full p-4 rounded-2xl text-left border border-white/10"
                      style={{
                        background: 'rgba(28, 28, 30, 0.6)',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                      }}
                    >
                      {/* Row 1: Badge + Exercise + Time */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-baseline">
                          <span className="text-xs text-green-400 font-semibold tracking-wide">new pr</span>
                          <span className="text-base text-white/70 ml-2">· {pr.exercise}</span>
                        </div>
                        <span className="text-sm text-white/40">
                          {daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo}d ago`}
                        </span>
                      </div>
                      {/* Row 2: Progress arrow */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="text-xl text-white/40 font-medium">{pr.previousWeight} {weightUnit}</span>
                          <div className="flex items-center text-green-400">
                            <div className="w-8 h-0.5 bg-green-400" />
                            <div className="w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[8px] border-l-green-400" />
                          </div>
                          <span className="text-xl text-white/40 font-medium">{pr.newWeight} {weightUnit}</span>
                        </div>
                        <span className="text-base text-green-400 font-semibold">+{pr.improvement} {weightUnit}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16 text-white/40">
                <Dumbbell size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">No recent PRs</p>
                <p className="text-sm mt-1">Keep pushing to hit new records!</p>
              </div>
            )}
          </>
        )}

        {/* CLOSE TO PR TAB */}
        {activeTab === 'close' && (
          <>
            {mockNearPRs.length > 0 ? (
              <div className="space-y-3 pt-4">
                {mockNearPRs.map((nearPR) => {
                  const toGo = nearPR.potentialPR - nearPR.currentBest;
                  return (
                    <button
                      key={nearPR.id}
                      onClick={() => navigate(`/exercise/${nearPR.exerciseId}`)}
                      className="w-full p-4 rounded-2xl text-left border border-white/10"
                      style={{
                        background: 'rgba(28, 28, 30, 0.6)',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                      }}
                    >
                      {/* Row 1: Exercise + Percentage */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-base text-white/70">{nearPR.exercise}</span>
                        <span className="text-sm text-white/40">{nearPR.confidence}% to PR</span>
                      </div>
                      {/* Row 2: Progress arrow */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <span className="text-xl text-white/60 font-medium">{nearPR.currentBest} {weightUnit}</span>
                          <div className="flex items-center text-white/30">
                            <div className="w-8 h-0.5 bg-white/30" />
                            <div className="w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[8px] border-l-white/30" />
                          </div>
                          <span className="text-xl text-white/50 font-medium">{nearPR.potentialPR} {weightUnit}</span>
                        </div>
                        <span className="text-base text-white/40">{toGo} {weightUnit} to go</span>
                      </div>
                      {/* Progress bar */}
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${nearPR.confidence}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16 text-white/40">
                <Dumbbell size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">No exercises close to PR</p>
                <p className="text-sm mt-1">Keep training consistently!</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
