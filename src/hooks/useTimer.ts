import { useState, useEffect, useCallback, useRef } from 'react';

export function useRestTimer(defaultSeconds: number = 90) {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(defaultSeconds);
  const [hasNotified, setHasNotified] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Create audio element for notification
  useEffect(() => {
    audioRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleR0DHnO72/WyZx0jbr3k6YlmN0F0Yt+7k4ZoYFxcXHx7fWddYXZye5eCgoKChJGKkZmXrKmsqaqmp6CgnpyZmZeMi4yKjoqPj4+Tj5WUmJqXmZmYl5eTkI6NjIuKiYmKioqMjI2OjY6Ojo6Ojo6OjYyMjIuKiYmJiYmIiIiIiIeHh4eHhoaGhoaGhoaGhoaGhoaFhYWFhYSEhISEg4ODg4OCgoKCgoKBgYGBgYCAgICAf39/f39+fn5+fn19fX19fHx8fHx8e3t7e3t7enp6enp5eXl5eXl5eHh4eHh4d3d3d3d3dnZ2dnZ2dXV1dXV1dXR0dHR0dHNzc3Nzc3JycnJycnFxcXFxcXBwcHBwcG9vb29vb25ubm5ubm1tbW1tbWxsbGxsbGtra2tra2pqampqamlpaWlpaWhnaGhoaGdnZ2dnZ2ZmZmZmZmVlZWVlZWRkZGRkZGNjY2NjY2JiYmJiYmFhYWFhYWBgYGBgYF9fX19fX15eXl5eXl1dXV1dXVxcXFxcXFtbW1tbW1paWlpaWllZWVlZWVhYWFhYWFdXV1dXV1ZWVlZWVlVVVVVVVVRUVFRUVFNTU1NTU1JSUlJSUlFRUVFRUVBQUFBQUE9PT09PT05OTk5OTk1NTU1NTUxMTExMTEtLS0tLS0pKSkpKSklJSUlJSUhISEhISEdHR0dHR0ZGRkZGRkVFRUVFRURERERERENDQ0NDQ0JCQkJCQkFBQUFBQUBAQEBAQD8/Pz8/Pz4+Pj4+Pj09PT09PTw8PDw8PDw7Ozs7Ozs6Ojo6Ojo5OTk5OTk4ODg4ODg3Nzc3Nzc2NjY2NjY1NTU1NTU0NDQ0NDQzMzMzMzMyMjIyMjIxMTExMTEwMDAwMDAvLy8vLy8uLi4uLi4tLS0tLS0sLCwsLCwrKysrKysqKioqKiop');
    return () => {
      audioRef.current = null;
    };
  }, []);

  // Timer logic - keep counting up even after reaching total
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setElapsedSeconds(prev => {
          const newElapsed = prev + 1;
          // Notify once when reaching total time
          if (newElapsed === totalSeconds && !hasNotified) {
            setHasNotified(true);
            // Play sound and vibrate
            if (audioRef.current) {
              audioRef.current.play().catch(() => {});
            }
            if ('vibrate' in navigator) {
              navigator.vibrate([200, 100, 200]);
            }
          }
          return newElapsed;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, totalSeconds, hasNotified]);

  const start = useCallback((seconds?: number) => {
    const time = seconds || totalSeconds;
    setTotalSeconds(time);
    setElapsedSeconds(0);
    setHasNotified(false);
    setIsRunning(true);
  }, [totalSeconds]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const resume = useCallback(() => {
    setIsRunning(true);
  }, []);

  const reset = useCallback((seconds?: number) => {
    const time = seconds || totalSeconds;
    setIsRunning(false);
    setElapsedSeconds(0);
    setTotalSeconds(time);
    setHasNotified(false);
  }, [totalSeconds]);

  const stop = useCallback(() => {
    setIsRunning(false);
    setElapsedSeconds(0);
    setHasNotified(false);
  }, []);

  const addTime = useCallback((seconds: number) => {
    setTotalSeconds(prev => Math.max(1, prev + seconds));
  }, []);

  const setTime = useCallback((seconds: number) => {
    setTotalSeconds(seconds);
  }, []);

  return {
    isRunning,
    elapsedSeconds,
    totalSeconds,
    remainingSeconds: Math.max(0, totalSeconds - elapsedSeconds),
    isOvertime: elapsedSeconds > totalSeconds,
    progress: totalSeconds > 0 ? Math.min(1, elapsedSeconds / totalSeconds) : 0,
    start,
    pause,
    resume,
    reset,
    stop,
    addTime,
    setTime,
  };
}

export function useStopwatch() {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - elapsedSeconds * 1000;
      intervalRef.current = window.setInterval(() => {
        if (startTimeRef.current) {
          setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
        }
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setElapsedSeconds(0);
    startTimeRef.current = null;
  }, []);

  return {
    isRunning,
    elapsedSeconds,
    start,
    pause,
    reset,
  };
}
