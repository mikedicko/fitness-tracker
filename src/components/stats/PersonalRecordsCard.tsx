import { useNavigate } from 'react-router-dom';
import { Trophy } from 'lucide-react';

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

interface PersonalRecordsCardProps {
  recentPRs: RecentPR[];
  nearPRs: NearPR[];
  weightUnit: string;
  showHeader?: boolean;
}

export default function PersonalRecordsCard({
  recentPRs,
  nearPRs,
  weightUnit,
  showHeader = true,
}: PersonalRecordsCardProps) {
  const navigate = useNavigate();

  if (recentPRs.length === 0 && nearPRs.length === 0) {
    return null;
  }

  return (
    <div className="card">
      {/* Header */}
      {showHeader && (
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <Trophy size={16} className="text-white/60" />
          </div>
          <span className="font-semibold text-white">PR Progress</span>
        </div>
      )}

      {/* PR Items */}
      <div className="space-y-3">
        {/* Recent PRs */}
        {recentPRs.map((pr) => {
          const daysAgo = Math.floor((Date.now() - pr.date.getTime()) / (1000 * 60 * 60 * 24));
          return (
            <button
              key={pr.id}
              onClick={() => navigate(`/workout/history/${pr.workoutSessionId}`)}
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

        {/* Near PRs */}
        {nearPRs.map((nearPR) => {
          const toGo = nearPR.potentialPR - nearPR.currentBest;
          return (
            <button
              key={nearPR.id}
              onClick={() => navigate(`/exercise/${nearPR.exerciseId}`)}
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
    </div>
  );
}
