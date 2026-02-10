import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, ChevronDown, ChevronRight, Dumbbell, Clock } from 'lucide-react';
import { WorkoutRecommendation } from '../../types';

interface TodaysWorkoutCardProps {
  recommendation: WorkoutRecommendation;
  onDismissRestDay?: () => void;
}

export default function TodaysWorkoutCard({ recommendation, onDismissRestDay }: TodaysWorkoutCardProps) {
  const navigate = useNavigate();
  const [showAlternatives, setShowAlternatives] = useState(false);

  const handleStartWorkout = () => {
    if (recommendation.template) {
      navigate(`/workout/active/${recommendation.template.id}`);
    }
  };

  const handleStartAlternative = (templateId: string) => {
    navigate(`/workout/active/${templateId}`);
  };

  // Rest day suggestion state
  if (recommendation.isRestDay) {
    return (
      <div
        className="rounded-2xl p-5 border border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.7)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 8px 24px rgba(0, 0, 0, 0.2)',
        }}
      >
        <p className="text-[11px] text-purple-400 font-medium uppercase tracking-wider mb-2">Rest Day</p>
        <h3 className="font-semibold text-white text-2xl mb-2">Take a Break</h3>
        <p className="text-white/70 text-[15px] leading-relaxed mb-5">
          {recommendation.reasoning}
        </p>

        <div className="flex gap-3">
          <button
            onClick={onDismissRestDay}
            className="flex-1 h-[50px] rounded-xl bg-purple-500 text-white font-medium text-[15px] active:opacity-80 transition-opacity"
          >
            Confirm Rest Day
          </button>
          <button
            onClick={() => setShowAlternatives(!showAlternatives)}
            className="flex-1 h-[50px] rounded-xl bg-white/5 text-white/70 font-medium text-[15px] flex items-center justify-center gap-1 active:bg-white/10 transition-colors"
          >
            Train Anyway
            <ChevronDown
              size={16}
              className={`transition-transform duration-300 ${showAlternatives ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {/* Alternatives */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-out ${
            showAlternatives ? 'mt-4 opacity-100' : 'max-h-0 opacity-0'
          }`}
          style={{ maxHeight: showAlternatives ? '400px' : '0' }}
        >
          {recommendation.alternatives.length > 0 && (
            <div className="rounded-xl overflow-hidden bg-white/[0.03]">
              {recommendation.alternatives.map((template, index) => (
                <button
                  key={template.id}
                  onClick={() => handleStartAlternative(template.id)}
                  className="w-full h-[60px] flex items-center gap-3 px-4 hover:bg-white/5 active:bg-white/10 transition-colors"
                  style={{
                    borderTop: index > 0 ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
                  }}
                >
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                    <Dumbbell size={18} className="text-white/70" />
                  </div>
                  <p className="flex-1 text-left text-white font-medium text-[15px] truncate">{template.name}</p>
                  <ChevronRight size={20} className="text-white/30 flex-shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // No template available
  if (!recommendation.template) {
    return (
      <button
        onClick={() => navigate('/workout/new')}
        className="w-full rounded-2xl p-5 border border-white/10 text-left active:scale-[0.98] transition-transform"
        style={{
          background: 'rgba(28, 28, 30, 0.7)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 8px 24px rgba(0, 0, 0, 0.2)',
        }}
      >
        <p className="text-[11px] text-primary font-medium uppercase tracking-wider mb-2">Today's Workout</p>
        <h3 className="font-semibold text-white text-xl mb-1">Create Your First Workout</h3>
        <p className="text-white/60 text-[15px]">{recommendation.reasoning}</p>
      </button>
    );
  }

  // Normal recommendation - no icon, left-aligned
  return (
    <div
      className="rounded-2xl p-5 border border-white/10"
      style={{
        background: 'rgba(28, 28, 30, 0.7)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 8px 24px rgba(0, 0, 0, 0.2)',
      }}
    >
      <p className="text-[11px] text-primary font-medium uppercase tracking-wider mb-2">Today's Workout</p>
      <h3 className="font-semibold text-white text-2xl mb-1">{recommendation.template.name}</h3>
      <p className="text-white/70 text-[15px] mb-3">{recommendation.reasoning}</p>

      <div className="flex items-center gap-4 text-[13px] text-white/50 mb-5">
        <span className="flex items-center gap-1.5">
          <Dumbbell size={14} />
          {recommendation.template.exercises.length} exercises
        </span>
        {recommendation.template.estimatedDuration && (
          <span className="flex items-center gap-1.5">
            <Clock size={14} />
            ~{recommendation.template.estimatedDuration} min
          </span>
        )}
      </div>

      {/* Start button */}
      <button
        onClick={handleStartWorkout}
        className="w-full h-[50px] btn-primary flex items-center justify-center gap-2 rounded-xl"
      >
        <Play size={18} fill="currentColor" />
        Start Workout
      </button>

      {/* Alternatives toggle */}
      {recommendation.alternatives.length > 0 && (
        <>
          <button
            onClick={() => setShowAlternatives(!showAlternatives)}
            className="w-full mt-4 py-2 text-[14px] text-white/60 hover:text-white/80 flex items-center justify-center gap-1 transition-colors"
          >
            See alternatives
            <ChevronDown
              size={14}
              className={`transition-transform duration-300 ${showAlternatives ? 'rotate-180' : ''}`}
            />
          </button>

          <div
            className={`overflow-hidden transition-all duration-300 ease-out ${
              showAlternatives ? 'mt-2 opacity-100' : 'max-h-0 opacity-0'
            }`}
            style={{ maxHeight: showAlternatives ? '400px' : '0' }}
          >
            <div className="rounded-xl overflow-hidden bg-white/[0.03]">
              {recommendation.alternatives.map((template, index) => (
                <button
                  key={template.id}
                  onClick={() => handleStartAlternative(template.id)}
                  className="w-full h-[60px] flex items-center gap-3 px-4 hover:bg-white/5 active:bg-white/10 transition-colors"
                  style={{
                    borderTop: index > 0 ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
                  }}
                >
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                    <Dumbbell size={18} className="text-white/70" />
                  </div>
                  <p className="flex-1 text-left text-white font-medium text-[15px] truncate">{template.name}</p>
                  <ChevronRight size={20} className="text-white/30 flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
