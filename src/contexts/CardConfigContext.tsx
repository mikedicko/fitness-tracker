import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface CardConfig {
  id: string;
  label: string;
  visible: boolean;
  required?: boolean; // If true, card cannot be hidden
}

interface CardConfigContextType {
  progressCards: CardConfig[];
  setProgressCards: (cards: CardConfig[]) => void;
  homeCards: CardConfig[];
  setHomeCards: (cards: CardConfig[]) => void;
  workoutsCards: CardConfig[];
  setWorkoutsCards: (cards: CardConfig[]) => void;
  feedCards: CardConfig[];
  setFeedCards: (cards: CardConfig[]) => void;
  resetToDefaults: (page: 'progress' | 'home' | 'workouts' | 'feed') => void;
}

const CardConfigContext = createContext<CardConfigContextType | undefined>(undefined);

export const defaultProgressCards: CardConfig[] = [
  { id: 'personal-records', label: 'Personal Records', visible: true },
  { id: 'consistency-streak', label: 'Consistency Streak', visible: true },
  { id: 'week-comparison', label: 'This Week vs Last Week', visible: true },
  { id: 'strength-level', label: 'Strength Level', visible: true },
  { id: 'exercise-progress', label: 'Exercise Progress', visible: true },
  { id: 'most-improved', label: 'Most Improved', visible: true },
  { id: 'total-volume', label: 'Total Volume Load', visible: true },
  { id: 'training-summary', label: 'Training Summary', visible: true },
  { id: 'muscle-group-volume', label: 'Muscle Group Volume', visible: true },
  { id: 'history', label: 'History', visible: true },
];

export const defaultHomeCards: CardConfig[] = [
  { id: 'suggested-workout', label: 'Your Workout', visible: true },
  { id: 'this-week', label: 'This Week', visible: true },
  { id: 'daily-goals', label: 'Daily Goals', visible: true },
  { id: 'whoop-wellness', label: 'WHOOP', visible: true },
  { id: 'apple-health', label: 'Activity', visible: true },
];

export const defaultWorkoutsCards: CardConfig[] = [
  { id: 'quick-start', label: 'Quick Start', visible: true, required: true },
  { id: 'todays-workout', label: "Today's Workout", visible: true },
  { id: 'your-workouts', label: 'Your Workouts', visible: true, required: true },
  { id: 'community', label: 'Community', visible: true },
  { id: 'discover', label: 'Discover', visible: true },
];

export const defaultFeedCards: CardConfig[] = [
  { id: 'workouts', label: 'Workouts', visible: true },
  { id: 'prs', label: 'Personal Records', visible: true },
  { id: 'streaks', label: 'Streaks', visible: true },
];

export function CardConfigProvider({ children }: { children: ReactNode }) {
  const [progressCards, setProgressCardsState] = useState<CardConfig[]>(defaultProgressCards);
  const [homeCards, setHomeCardsState] = useState<CardConfig[]>(defaultHomeCards);
  const [workoutsCards, setWorkoutsCardsState] = useState<CardConfig[]>(defaultWorkoutsCards);
  const [feedCards, setFeedCardsState] = useState<CardConfig[]>(defaultFeedCards);

  // Load from localStorage on mount
  useEffect(() => {
    const savedProgress = localStorage.getItem('progressCardConfig');
    const savedHome = localStorage.getItem('homeCardConfig');
    const savedWorkouts = localStorage.getItem('workoutsCardConfig');
    const savedFeed = localStorage.getItem('feedCardConfig');

    if (savedProgress) {
      try {
        const parsed = JSON.parse(savedProgress);
        // Merge with defaults to handle new cards added after user saved config
        const merged = mergeWithDefaults(parsed, defaultProgressCards);
        setProgressCardsState(merged);
      } catch (e) {
        console.error('Failed to parse progress card config:', e);
      }
    }

    if (savedHome) {
      try {
        const parsed = JSON.parse(savedHome);
        const merged = mergeWithDefaults(parsed, defaultHomeCards);
        setHomeCardsState(merged);
      } catch (e) {
        console.error('Failed to parse home card config:', e);
      }
    }

    if (savedWorkouts) {
      try {
        const parsed = JSON.parse(savedWorkouts);
        const merged = mergeWithDefaults(parsed, defaultWorkoutsCards);
        setWorkoutsCardsState(merged);
      } catch (e) {
        console.error('Failed to parse workouts card config:', e);
      }
    }

    if (savedFeed) {
      try {
        const parsed = JSON.parse(savedFeed);
        const merged = mergeWithDefaults(parsed, defaultFeedCards);
        setFeedCardsState(merged);
      } catch (e) {
        console.error('Failed to parse feed card config:', e);
      }
    }
  }, []);

  const setProgressCards = (cards: CardConfig[]) => {
    setProgressCardsState(cards);
    localStorage.setItem('progressCardConfig', JSON.stringify(cards));
  };

  const setHomeCards = (cards: CardConfig[]) => {
    setHomeCardsState(cards);
    localStorage.setItem('homeCardConfig', JSON.stringify(cards));
  };

  const setWorkoutsCards = (cards: CardConfig[]) => {
    setWorkoutsCardsState(cards);
    localStorage.setItem('workoutsCardConfig', JSON.stringify(cards));
  };

  const setFeedCards = (cards: CardConfig[]) => {
    setFeedCardsState(cards);
    localStorage.setItem('feedCardConfig', JSON.stringify(cards));
  };

  const resetToDefaults = (page: 'progress' | 'home' | 'workouts' | 'feed') => {
    if (page === 'progress') {
      setProgressCardsState(defaultProgressCards);
      localStorage.removeItem('progressCardConfig');
    } else if (page === 'home') {
      setHomeCardsState(defaultHomeCards);
      localStorage.removeItem('homeCardConfig');
    } else if (page === 'workouts') {
      setWorkoutsCardsState(defaultWorkoutsCards);
      localStorage.removeItem('workoutsCardConfig');
    } else if (page === 'feed') {
      setFeedCardsState(defaultFeedCards);
      localStorage.removeItem('feedCardConfig');
    }
  };

  return (
    <CardConfigContext.Provider
      value={{
        progressCards,
        setProgressCards,
        homeCards,
        setHomeCards,
        workoutsCards,
        setWorkoutsCards,
        feedCards,
        setFeedCards,
        resetToDefaults,
      }}
    >
      {children}
    </CardConfigContext.Provider>
  );
}

export function useCardConfig() {
  const context = useContext(CardConfigContext);
  if (!context) {
    throw new Error('useCardConfig must be used within a CardConfigProvider');
  }
  return context;
}

// Helper function to merge saved config with defaults (handles new cards)
function mergeWithDefaults(saved: CardConfig[], defaults: CardConfig[]): CardConfig[] {
  const savedIds = new Set(saved.map((c) => c.id));
  const result = [...saved];

  // Add any new default cards that weren't in the saved config
  for (const defaultCard of defaults) {
    if (!savedIds.has(defaultCard.id)) {
      result.push(defaultCard);
    }
  }

  // Remove any cards that no longer exist in defaults
  const defaultIds = new Set(defaults.map((c) => c.id));
  return result.filter((c) => defaultIds.has(c.id));
}
