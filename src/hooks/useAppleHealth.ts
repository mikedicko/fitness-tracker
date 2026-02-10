import { useState, useEffect, useCallback } from 'react';

// Apple Health data types
export interface AppleHealthData {
  steps: number;
  stepsGoal: number;
  activeCalories: number;
  activeCaloriesGoal: number;
  exerciseMinutes: number;
  exerciseGoal: number;
  standHours: number;
  standGoal: number;
  restingHeartRate: number | null;
  date: string;
}

export interface AppleHealthState {
  data: AppleHealthData | null;
  isConnected: boolean;
  isLoading: boolean;
  lastSynced: Date | null;
  error: string | null;
}

// Format large numbers with commas
export function formatSteps(steps: number): string {
  return steps.toLocaleString();
}

// Get color based on progress toward goal
export function getProgressColor(current: number, goal: number): string {
  const percentage = (current / goal) * 100;
  if (percentage >= 100) return '#22c55e'; // Green - goal met
  if (percentage >= 75) return '#eab308'; // Yellow - almost there
  if (percentage >= 50) return '#f97316'; // Orange - halfway
  return '#ef4444'; // Red - just starting
}

// Mock data for demonstration
function generateMockAppleHealthData(): AppleHealthData {
  const today = new Date().toISOString().split('T')[0];

  return {
    steps: Math.round(4000 + Math.random() * 8000), // 4000-12000 steps
    stepsGoal: 10000,
    activeCalories: Math.round(200 + Math.random() * 400), // 200-600 cal
    activeCaloriesGoal: 500,
    exerciseMinutes: Math.round(15 + Math.random() * 45), // 15-60 min
    exerciseGoal: 30,
    standHours: Math.round(6 + Math.random() * 6), // 6-12 hours
    standGoal: 12,
    restingHeartRate: Math.round(55 + Math.random() * 15), // 55-70 bpm
    date: today,
  };
}

const APPLE_HEALTH_STORAGE_KEY = 'apple_health_connected';

export function useAppleHealth() {
  const [state, setState] = useState<AppleHealthState>({
    data: null,
    isConnected: false,
    isLoading: true,
    lastSynced: null,
    error: null,
  });

  // Load initial state from localStorage
  useEffect(() => {
    const isConnected = localStorage.getItem(APPLE_HEALTH_STORAGE_KEY) === 'true';

    if (isConnected) {
      const timer = setTimeout(() => {
        const mockData = generateMockAppleHealthData();
        setState({
          data: mockData,
          isConnected: true,
          isLoading: false,
          lastSynced: new Date(),
          error: null,
        });
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  // Refresh data
  const refresh = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));

    await new Promise(resolve => setTimeout(resolve, 1000));

    const mockData = generateMockAppleHealthData();
    setState({
      data: mockData,
      isConnected: true,
      isLoading: false,
      lastSynced: new Date(),
      error: null,
    });
  }, []);

  // Disconnect
  const disconnect = useCallback(() => {
    localStorage.removeItem(APPLE_HEALTH_STORAGE_KEY);
    setState({
      data: null,
      isConnected: false,
      isLoading: false,
      lastSynced: null,
      error: null,
    });
  }, []);

  // Connect (would request HealthKit permissions in production)
  const connect = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));

    // Simulate permission request
    await new Promise(resolve => setTimeout(resolve, 1500));

    localStorage.setItem(APPLE_HEALTH_STORAGE_KEY, 'true');

    const mockData = generateMockAppleHealthData();
    setState({
      data: mockData,
      isConnected: true,
      isLoading: false,
      lastSynced: new Date(),
      error: null,
    });
  }, []);

  return {
    ...state,
    refresh,
    disconnect,
    connect,
  };
}
