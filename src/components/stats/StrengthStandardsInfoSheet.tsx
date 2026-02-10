import { createPortal } from 'react-dom';
import { levelColors, levelLabels, getAgeBracket, StrengthLevel, Gender } from '../../data/strengthStandards';
import BottomSheet from '../common/BottomSheet';
import { User, Scale, Info } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  bodyweight: number;
  weightUnit: string;
  age?: number;
  gender?: Gender;
}

export default function StrengthStandardsInfoSheet({
  isOpen,
  onClose,
  bodyweight,
  weightUnit,
  age,
  gender,
}: Props) {
  // Use portal to render at document body level to avoid CSS containment issues
  return createPortal(
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Strength Standards">
      <div className="space-y-6">
        {/* User context */}
        <div className="bg-dark-100 rounded-xl p-4">
          <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <User size={16} className="text-primary" />
            Your Profile
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-dark-400">Bodyweight</span>
              <span className="text-white">
                {bodyweight} {weightUnit}
              </span>
            </div>
            {age && (
              <div className="flex justify-between">
                <span className="text-dark-400">Age Bracket</span>
                <span className="text-white">{getAgeBracket(age)}</span>
              </div>
            )}
            {gender && (
              <div className="flex justify-between">
                <span className="text-dark-400">Gender</span>
                <span className="text-white capitalize">{gender}</span>
              </div>
            )}
            {!age && !gender && (
              <p className="text-dark-500 text-xs italic">
                Set your birth date and gender in Settings for personalized standards
              </p>
            )}
          </div>
        </div>

        {/* Level legend */}
        <div className="bg-dark-100 rounded-xl p-4">
          <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <Scale size={16} className="text-primary" />
            Strength Levels
          </h4>
          <div className="space-y-3">
            {(['beginner', 'intermediate', 'advanced', 'elite'] as StrengthLevel[]).map((level) => (
              <div key={level} className="flex items-start gap-3">
                <div
                  className="w-3 h-3 rounded-full mt-0.5 flex-shrink-0"
                  style={{ backgroundColor: levelColors[level] }}
                />
                <div>
                  <span className="text-sm font-medium text-white">
                    {levelLabels[level]}
                  </span>
                  <p className="text-xs text-dark-400 mt-0.5">
                    {getLevelDescription(level)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div className="bg-dark-100 rounded-xl p-4">
          <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <Info size={16} className="text-primary" />
            How Standards Work
          </h4>
          <div className="text-xs text-dark-400 space-y-2">
            <p>
              Strength standards are calculated based on your estimated one-rep max (E1RM)
              relative to your bodyweight. The standards are adjusted for age and gender
              to provide fair comparisons.
            </p>
            <p>
              E1RM is calculated using the Epley formula from your heaviest working sets.
              The more data you log, the more accurate your standards become.
            </p>
            <p>
              Progress bars show fixed 25% segments for each level, making it easy to
              visualize your journey from Beginner to Elite.
            </p>
          </div>
        </div>
      </div>
    </BottomSheet>,
    document.body
  );
}

function getLevelDescription(level: StrengthLevel): string {
  switch (level) {
    case 'beginner':
      return 'Starting out with strength training. Building foundational strength.';
    case 'intermediate':
      return 'Consistent training for 6-12 months. Stronger than average gym-goers.';
    case 'advanced':
      return '2+ years of dedicated training. Stronger than most recreational lifters.';
    case 'elite':
      return 'Competition-level strength. Top 1% of trained individuals.';
    default:
      return '';
  }
}
