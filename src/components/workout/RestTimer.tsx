import React from 'react';
import { Play, Pause, RotateCcw, Plus, Minus } from 'lucide-react';
import { formatDuration } from '../../utils/calculations';

interface RestTimerProps {
  isRunning: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  progress: number;
  onStart: (seconds?: number) => void;
  onPause: () => void;
  onResume: () => void;
  onReset: (seconds?: number) => void;
  onAddTime: (seconds: number) => void;
}

export default function RestTimer({
  isRunning,
  remainingSeconds,
  totalSeconds,
  progress,
  onStart,
  onPause,
  onResume,
  onReset,
  onAddTime,
}: RestTimerProps) {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference * (1 - progress);

  const presetTimes = [60, 90, 120, 180];

  return (
    <div className="glass-card text-center">
      <h3 className="text-lg font-semibold mb-4 text-white/80">Rest Timer</h3>

      {/* Circular progress timer */}
      <div className="relative inline-block mb-4">
        <svg width="140" height="140" className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="70"
            cy="70"
            r="45"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <circle
            cx="70"
            cy="70"
            r="45"
            fill="none"
            stroke="url(#gradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-300"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7cddfc" />
              <stop offset="100%" stopColor="#5ec8ea" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-bold gradient-text">
            {formatDuration(remainingSeconds)}
          </span>
        </div>
      </div>

      {/* Preset time buttons */}
      <div className="flex justify-center gap-2 mb-4">
        {presetTimes.map(time => (
          <button
            key={time}
            onClick={() => onReset(time)}
            className={`px-3 py-1 rounded-lg text-sm transition-all ${
              totalSeconds === time && !isRunning
                ? 'bg-primary-500 text-white'
                : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}
          >
            {time}s
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-3">
        <button
          onClick={() => onAddTime(-15)}
          className="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
          disabled={remainingSeconds <= 15}
        >
          <Minus size={20} />
        </button>

        {isRunning ? (
          <button
            onClick={onPause}
            className="p-4 bg-primary-500 rounded-full hover:bg-primary-400 transition-colors"
          >
            <Pause size={24} />
          </button>
        ) : remainingSeconds === 0 || remainingSeconds === totalSeconds ? (
          <button
            onClick={() => onStart()}
            className="p-4 bg-primary-500 rounded-full hover:bg-primary-400 transition-colors"
          >
            <Play size={24} />
          </button>
        ) : (
          <button
            onClick={onResume}
            className="p-4 bg-primary-500 rounded-full hover:bg-primary-400 transition-colors"
          >
            <Play size={24} />
          </button>
        )}

        <button
          onClick={() => onAddTime(15)}
          className="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      <button
        onClick={() => onReset()}
        className="mt-3 text-sm text-white/50 hover:text-white/80 flex items-center gap-1 mx-auto"
      >
        <RotateCcw size={14} />
        Reset
      </button>
    </div>
  );
}
