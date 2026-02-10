import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useBottomSheet } from '../../contexts/BottomSheetContext';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showHandle?: boolean;
}

export default function BottomSheet({
  isOpen,
  onClose,
  title,
  children,
  showHandle = true,
}: BottomSheetProps) {
  const { registerSheet, unregisterSheet } = useBottomSheet();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      registerSheet();
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      if (isOpen) {
        unregisterSheet();
      }
    };
  }, [isOpen, registerSheet, unregisterSheet]);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="bottom-sheet-overlay" onClick={onClose} />

      {/* Sheet */}
      <div
        className="bottom-sheet px-4 border-t border-white/10"
        style={{
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 2rem)',
          background: 'rgba(28, 28, 30, 0.8)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        {showHandle && <div className="bottom-sheet-handle" />}

        {/* Header */}
        {title && (
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">{title}</h2>
            <button onClick={onClose} className="btn-icon-ghost">
              <X size={20} />
            </button>
          </div>
        )}

        {/* Content */}
        {children}
      </div>
    </>
  );
}
