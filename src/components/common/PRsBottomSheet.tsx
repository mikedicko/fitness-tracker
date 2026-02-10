import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Dumbbell, X } from 'lucide-react';
import { PersonalRecord, MuscleGroup } from '../../types';
import { useExercises } from '../../hooks/useExercises';
import { useBottomSheet } from '../../contexts/BottomSheetContext';

interface RecentPR {
  id: string;
  exercise: string;
  exerciseId: string;
  workoutSessionId: string;
  previousWeight: number;
  newWeight: number;
  date: Date;
  improvement: number;
}

interface NearPR {
  id: string;
  exercise: string;
  exerciseId: string;
  currentBest: number;
  potentialPR: number;
  confidence: number;
}

interface PRsBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  prs: PersonalRecord[];
  recentPRs?: RecentPR[];
  nearPRs?: NearPR[];
  weightUnit?: string;
  initialTab?: 'all' | 'recent' | 'close';
}

type TabType = 'all' | 'recent' | 'close';
type BodyArea = 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core';

const bodyAreaConfig: Record<BodyArea, { muscles: MuscleGroup[]; color: string }> = {
  Chest: { muscles: ['chest'], color: '#ef4444' },
  Back: { muscles: ['back', 'lats', 'traps'], color: '#3b82f6' },
  Shoulders: { muscles: ['shoulders'], color: '#8b5cf6' },
  Arms: { muscles: ['biceps', 'triceps', 'forearms'], color: '#f97316' },
  Legs: { muscles: ['quads', 'hamstrings', 'glutes', 'calves'], color: '#22c55e' },
  Core: { muscles: ['core'], color: '#eab308' },
};

const bodyAreaOrder: BodyArea[] = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core'];

function getBodyAreaForMuscle(muscle: MuscleGroup): BodyArea {
  for (const [area, config] of Object.entries(bodyAreaConfig)) {
    if (config.muscles.includes(muscle)) {
      return area as BodyArea;
    }
  }
  return 'Core'; // Default fallback
}

export default function PRsBottomSheet({
  isOpen,
  onClose,
  prs,
  recentPRs = [],
  nearPRs = [],
  weightUnit = 'kg',
  initialTab = 'all'
}: PRsBottomSheetProps) {
  const navigate = useNavigate();
  const { exercises } = useExercises();
  const { registerSheet, unregisterSheet } = useBottomSheet();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showTopGradient, setShowTopGradient] = useState(false);
  const [showBottomGradient, setShowBottomGradient] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  // Register/unregister sheet with context
  useEffect(() => {
    if (isOpen) {
      registerSheet();
    }
    return () => {
      if (isOpen) {
        unregisterSheet();
      }
    };
  }, [isOpen, registerSheet, unregisterSheet]);

  // Reset state when sheet closes
  useEffect(() => {
    if (!isOpen) {
      setIsExpanded(false);
      setShowTopGradient(false);
      setShowBottomGradient(true);
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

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

    prs.forEach((pr) => {
      const exercise = exercises.find((e) => e.id === pr.exerciseId);
      if (exercise && exercise.primaryMuscles.length > 0) {
        const bodyArea = getBodyAreaForMuscle(exercise.primaryMuscles[0]);
        groups[bodyArea].push(pr);
      }
    });

    return groups;
  }, [prs, exercises]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;

    // Show top gradient when scrolled down
    setShowTopGradient(scrollTop > 10);

    // Hide bottom gradient when near bottom
    setShowBottomGradient(scrollTop < scrollHeight - clientHeight - 10);

    // Expand sheet when scrolled past threshold
    if (scrollTop > 50 && !isExpanded) {
      setIsExpanded(true);
    }
  };

  const handlePRClick = (pr: PersonalRecord) => {
    onClose();
    navigate(`/exercise/${pr.exerciseId}`);
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const tabs: { id: TabType; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'recent', label: 'Recent PRs' },
    { id: 'close', label: 'Close to PR' },
  ];

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60 z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        className="fixed left-0 right-0 bottom-0 z-50 rounded-t-3xl border-t border-white/10"
        style={{
          top: isExpanded ? '48px' : 'auto',
          maxHeight: isExpanded ? 'calc(100vh - 48px)' : '70vh',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)',
          background: 'rgba(28, 28, 30, 0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          transition: 'top 0.4s cubic-bezier(0.32, 0.72, 0, 1), max-height 0.4s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 bg-dark-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pb-3">
          <h2 className="text-xl font-semibold text-white">Personal Records</h2>
          <button onClick={onClose} className="btn-icon-ghost">
            <X size={20} />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex gap-2 px-4 pb-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-white'
                  : 'bg-white/10 text-white/60 hover:bg-white/15'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scroll container with gradients */}
        <div className="relative flex-1 overflow-hidden" style={{ height: isExpanded ? 'calc(100% - 130px)' : 'calc(70vh - 160px)' }}>
          {/* Top gradient */}
          <div
            className={`absolute top-0 left-0 right-0 h-8 z-10 pointer-events-none transition-opacity duration-200 ${
              showTopGradient ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background: 'linear-gradient(to bottom, rgba(28, 28, 30, 1) 0%, rgba(28, 28, 30, 0) 100%)',
            }}
          />

          {/* Scrollable content */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="h-full overflow-y-auto px-4 space-y-4"
          >
            {/* ALL TAB - Grouped by muscle */}
            {activeTab === 'all' && (
              <>
                {bodyAreaOrder.map((area) => {
                  const areaPRs = groupedPRs[area];
                  if (areaPRs.length === 0) return null;

                  const config = bodyAreaConfig[area];

                  return (
                    <div key={area}>
                      {/* Section Header */}
                      <div className="flex items-center gap-2 mb-2 pt-1">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: config.color }}
                        />
                        <h3 className="font-semibold text-white text-sm">{area}</h3>
                        <span className="text-xs text-dark-500">({areaPRs.length})</span>
                      </div>

                      {/* PRs in this area */}
                      <div className="space-y-2">
                        {areaPRs.map((pr) => (
                          <button
                            key={pr.id}
                            onClick={() => handlePRClick(pr)}
                            className="w-full flex items-center justify-between p-3 bg-dark-100 rounded-xl text-left active:bg-dark-200 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                                style={{ backgroundColor: `${config.color}20` }}
                              >
                                <Dumbbell size={18} style={{ color: config.color }} />
                              </div>
                              <div>
                                <p className="font-medium text-white text-sm">{pr.exerciseName}</p>
                                <p className="text-xs text-dark-500">
                                  {new Date(pr.achievedAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="pr-badge">
                                {pr.type === 'weight' && `${pr.value} ${weightUnit}`}
                                {pr.type === 'reps' && `${pr.value} reps`}
                                {pr.type === 'estimated1rm' && `${pr.value} E1RM`}
                              </span>
                              <ChevronRight size={18} className="text-dark-400" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {prs.length === 0 && (
                  <div className="text-center py-12 text-white/40">
                    <p>No personal records yet</p>
                    <p className="text-sm mt-1">Keep training to set your first PR!</p>
                  </div>
                )}
              </>
            )}

            {/* RECENT PRs TAB */}
            {activeTab === 'recent' && (
              <>
                {recentPRs.length > 0 ? (
                  <div className="space-y-3">
                    {recentPRs.map((pr) => {
                      const daysAgo = Math.floor((Date.now() - pr.date.getTime()) / (1000 * 60 * 60 * 24));
                      return (
                        <button
                          key={pr.id}
                          onClick={() => {
                            onClose();
                            navigate(`/workout/history/${pr.workoutSessionId}`);
                          }}
                          className="w-full p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-left"
                        >
                          {/* Row 1: Label + Exercise + Time */}
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-white">new pr · {pr.exercise}</span>
                            <span className="text-xs text-white/40">
                              {daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo}d ago`}
                            </span>
                          </div>
                          {/* Row 2: Numbers + Accent */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="text-xl font-semibold text-white">{pr.previousWeight} {weightUnit}</span>
                              <div className="flex items-center text-white/30">
                                <div className="w-5 h-0.5 bg-white/30" />
                                <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-[5px] border-l-white/30" />
                              </div>
                              <span className="text-xl font-semibold text-white">{pr.newWeight} {weightUnit}</span>
                            </div>
                            <span className="text-sm text-green-400 font-semibold">+{pr.improvement} {weightUnit}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-white/40">
                    <p>No recent PRs</p>
                    <p className="text-sm mt-1">Keep pushing to hit new records!</p>
                  </div>
                )}
              </>
            )}

            {/* CLOSE TO PR TAB */}
            {activeTab === 'close' && (
              <>
                {nearPRs.length > 0 ? (
                  <div className="space-y-3">
                    {nearPRs.map((nearPR) => {
                      const toGo = nearPR.potentialPR - nearPR.currentBest;
                      return (
                        <button
                          key={nearPR.id}
                          onClick={() => {
                            onClose();
                            navigate(`/exercise/${nearPR.exerciseId}`);
                          }}
                          className="w-full p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-left"
                        >
                          {/* Row 1: Label + Exercise + Percentage */}
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-white">close · {nearPR.exercise}</span>
                            <span className="text-xs text-white/40">{nearPR.confidence}% to pr</span>
                          </div>
                          {/* Row 2: Numbers + Accent */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="text-xl font-semibold text-white">{nearPR.currentBest} {weightUnit}</span>
                              <div className="flex items-center text-white/30">
                                <div className="w-5 h-0.5 bg-white/30" />
                                <div className="w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-[5px] border-l-white/30" />
                              </div>
                              <span className="text-xl font-semibold text-white">{nearPR.potentialPR} {weightUnit}</span>
                            </div>
                            <span className="text-sm text-primary font-semibold">{toGo} {weightUnit} to go</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-white/40">
                    <p>No exercises close to PR</p>
                    <p className="text-sm mt-1">Keep training consistently!</p>
                  </div>
                )}
              </>
            )}

            {/* Bottom padding for scroll */}
            <div className="h-4" />
          </div>

          {/* Bottom gradient */}
          <div
            className={`absolute bottom-0 left-0 right-0 h-12 z-10 pointer-events-none transition-opacity duration-200 ${
              showBottomGradient ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background: 'linear-gradient(to top, rgba(28, 28, 30, 1) 0%, rgba(28, 28, 30, 0) 100%)',
            }}
          />
        </div>
      </div>
    </>
  );
}
