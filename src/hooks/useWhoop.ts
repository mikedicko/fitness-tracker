import { useState, useEffect, useCallback } from 'react';

// Whoop data types
export interface WhoopSleepData {
  totalSleepMs: number; // Total sleep in milliseconds
  sleepScore: number; // 0-100 percentage
  remPercentage: number;
  deepPercentage: number;
  lightPercentage: number;
  awakePercentage: number;
  efficiency: number; // 0-100 percentage
  sleepNeededMs: number;
  date: string;
}

export interface WhoopStrainData {
  strain: number; // 0-21 scale
  calories: number;
  avgHeartRate: number;
  maxHeartRate: number;
  date: string;
}

export interface WhoopRecoveryData {
  recoveryScore: number; // 0-100 percentage
  hrvMs: number; // Heart rate variability in ms
  restingHeartRate: number;
  spo2Percentage: number; // Blood oxygen
  skinTempCelsius: number;
  date: string;
}

export interface WhoopData {
  sleep: WhoopSleepData | null;
  strain: WhoopStrainData | null;
  recovery: WhoopRecoveryData | null;
  isConnected: boolean;
  isLoading: boolean;
  lastSynced: Date | null;
  error: string | null;
}

// Recovery status based on score
export type RecoveryStatus = 'red' | 'yellow' | 'green';

export function getRecoveryStatus(score: number): RecoveryStatus {
  if (score < 34) return 'red';
  if (score < 67) return 'yellow';
  return 'green';
}

export function getRecoveryColor(status: RecoveryStatus): string {
  switch (status) {
    case 'red': return '#ef4444';
    case 'yellow': return '#eab308';
    case 'green': return '#44D62C'; // WHOOP green
  }
}

// WHOOP brand colors
export const WHOOP_COLORS = {
  sleep: '#7EB1D1',      // Light blue/cyan
  recovery: '#44D62C',   // Bright green
  strain: '#0096FF',     // Bright blue
};

// Strain color - always blue like WHOOP
export function getStrainColor(_strain: number): string {
  return WHOOP_COLORS.strain;
}

// Format milliseconds to "Xh Ym" format
export function formatSleepDuration(ms: number): string {
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}

// Mock data for demonstration (in production, this would fetch from Whoop API)
function generateMockWhoopData(): WhoopData {
  const today = new Date().toISOString().split('T')[0];

  // Generate somewhat realistic mock data
  const sleepHours = 6 + Math.random() * 2.5; // 6-8.5 hours
  const sleepMs = sleepHours * 60 * 60 * 1000;

  const remPct = 20 + Math.random() * 10; // 20-30%
  const deepPct = 15 + Math.random() * 15; // 15-30%
  const awakePct = 3 + Math.random() * 7; // 3-10%
  const lightPct = 100 - remPct - deepPct - awakePct;

  return {
    sleep: {
      totalSleepMs: sleepMs,
      sleepScore: Math.round(65 + Math.random() * 30), // 65-95
      remPercentage: Math.round(remPct),
      deepPercentage: Math.round(deepPct),
      lightPercentage: Math.round(lightPct),
      awakePercentage: Math.round(awakePct),
      efficiency: Math.round(85 + Math.random() * 13), // 85-98
      sleepNeededMs: 8 * 60 * 60 * 1000, // 8 hours needed
      date: today,
    },
    strain: {
      strain: Math.round((8 + Math.random() * 10) * 10) / 10, // 8.0-18.0
      calories: Math.round(2200 + Math.random() * 1200), // 2200-3400
      avgHeartRate: Math.round(65 + Math.random() * 20), // 65-85
      maxHeartRate: Math.round(140 + Math.random() * 40), // 140-180
      date: today,
    },
    recovery: {
      recoveryScore: Math.round(40 + Math.random() * 55), // 40-95
      hrvMs: Math.round(40 + Math.random() * 60), // 40-100ms
      restingHeartRate: Math.round(50 + Math.random() * 15), // 50-65
      spo2Percentage: Math.round(95 + Math.random() * 4), // 95-99
      skinTempCelsius: Math.round((36 + Math.random() * 1) * 10) / 10, // 36-37
      date: today,
    },
    isConnected: true,
    isLoading: false,
    lastSynced: new Date(),
    error: null,
  };
}

const WHOOP_STORAGE_KEY = 'whoop_connected';

export function useWhoop() {
  const [data, setData] = useState<WhoopData>({
    sleep: null,
    strain: null,
    recovery: null,
    isConnected: false,
    isLoading: true,
    lastSynced: null,
    error: null,
  });

  // Load initial state from localStorage
  useEffect(() => {
    const isConnected = localStorage.getItem(WHOOP_STORAGE_KEY) === 'true';

    if (isConnected) {
      // Simulate fetching data for connected user
      const timer = setTimeout(() => {
        const mockData = generateMockWhoopData();
        setData(mockData);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setData(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  // Refresh data function (for manual refresh)
  const refresh = useCallback(async () => {
    setData(prev => ({ ...prev, isLoading: true }));

    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1000));

    const mockData = generateMockWhoopData();
    setData(mockData);
  }, []);

  // Disconnect Whoop
  const disconnect = useCallback(() => {
    localStorage.removeItem(WHOOP_STORAGE_KEY);
    setData({
      sleep: null,
      strain: null,
      recovery: null,
      isConnected: false,
      isLoading: false,
      lastSynced: null,
      error: null,
    });
  }, []);

  // Connect Whoop (would redirect to OAuth in production)
  const connect = useCallback(async () => {
    setData(prev => ({ ...prev, isLoading: true }));

    // Simulate OAuth flow
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Save connection state
    localStorage.setItem(WHOOP_STORAGE_KEY, 'true');

    const mockData = generateMockWhoopData();
    setData(mockData);
  }, []);

  return {
    ...data,
    refresh,
    disconnect,
    connect,
  };
}
