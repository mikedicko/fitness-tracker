import { useState, useRef } from 'react';
import { Camera, X, Share2, SkipForward } from 'lucide-react';
import BottomSheet from '../common/BottomSheet';
import { PersonalRecord } from '../../types';

interface PostWorkoutShareSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onShare: (caption: string, photoUrl: string | undefined) => void;
  onSkip: () => void;
  workoutName: string;
  prs: PersonalRecord[];
  duration: number;
  totalVolume: number;
  weightUnit?: string;
}

export default function PostWorkoutShareSheet({
  isOpen,
  onClose,
  onShare,
  onSkip,
  workoutName,
  prs,
  duration,
  totalVolume,
  weightUnit = 'kg',
}: PostWorkoutShareSheetProps) {
  const [caption, setCaption] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      // Compress and convert to base64
      const compressedBase64 = await compressImage(file);
      setPhotoUrl(compressedBase64);
    } catch (error) {
      console.error('Error processing image:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxSize = 1024; // Max dimension
          let { width, height } = img;

          // Scale down if needed
          if (width > maxSize || height > maxSize) {
            if (width > height) {
              height = (height / width) * maxSize;
              width = maxSize;
            } else {
              width = (width / height) * maxSize;
              height = maxSize;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to base64 with compression
          const base64 = canvas.toDataURL('image/jpeg', 0.8);
          resolve(base64);
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handleRemovePhoto = () => {
    setPhotoUrl(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleShare = () => {
    onShare(caption, photoUrl);
    // Reset state
    setCaption('');
    setPhotoUrl(undefined);
  };

  const handleSkip = () => {
    onSkip();
    // Reset state
    setCaption('');
    setPhotoUrl(undefined);
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min`;
  };

  const formatVolume = (volume: number): string => {
    if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}k`;
    }
    return volume.toString();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Share Your Workout">
      <div className="space-y-5">
        {/* Workout Summary */}
        <div className="flex items-center gap-3 p-3 bg-dark-50 rounded-xl">
          <div className="flex-1">
            <p className="font-medium text-white">{workoutName}</p>
            <p className="text-sm text-dark-400">
              {formatDuration(duration)} · {formatVolume(totalVolume)} {weightUnit}
              {prs.length > 0 && ` · ${prs.length} PR${prs.length > 1 ? 's' : ''}`}
            </p>
          </div>
        </div>

        {/* Caption Input */}
        <div>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="How was your workout?"
            className="input resize-none h-24 w-full"
            maxLength={500}
          />
          <p className="text-xs text-dark-500 text-right mt-1">{caption.length}/500</p>
        </div>

        {/* Photo Section */}
        <div>
          {photoUrl ? (
            <div className="relative">
              <img
                src={photoUrl}
                alt="Workout photo"
                className="w-full max-h-64 object-cover rounded-xl"
              />
              <button
                onClick={handleRemovePhoto}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="w-full py-4 border border-dashed border-dark-200 rounded-xl flex items-center justify-center gap-2 text-dark-400 hover:text-white hover:border-primary transition-colors disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-dark-400 border-t-transparent rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Camera size={20} />
                  Add Photo
                </>
              )}
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoSelect}
            className="hidden"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleSkip}
            className="flex-1 py-3 flex items-center justify-center gap-2 bg-dark-100 text-dark-400 rounded-xl font-medium hover:bg-dark-200 hover:text-white transition-colors"
          >
            <SkipForward size={18} />
            Skip
          </button>
          <button
            onClick={handleShare}
            className="flex-1 py-3 flex items-center justify-center gap-2 bg-primary/25 text-white border border-primary/30 rounded-xl font-medium hover:bg-primary/35 transition-colors"
          >
            <Share2 size={18} />
            Share to Feed
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
