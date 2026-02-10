import { useState, useRef, useEffect } from 'react';
import { GripVertical, Eye, EyeOff, X, RotateCcw, Lock } from 'lucide-react';
import { CardConfig } from '../../contexts/CardConfigContext';

interface CardCustomizerProps {
  cards: CardConfig[];
  onSave: (cards: CardConfig[]) => void;
  onClose: () => void;
  onReset: () => void;
  title?: string;
  disableDrag?: boolean;
  subtitle?: string;
}

export default function CardCustomizer({
  cards,
  onSave,
  onClose,
  onReset,
  title = 'Customize Cards',
  disableDrag = false,
  subtitle,
}: CardCustomizerProps) {
  const [localCards, setLocalCards] = useState<CardConfig[]>(cards);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const dragNode = useRef<HTMLDivElement | null>(null);

  // Hide bottom navigation when modal is open
  useEffect(() => {
    const bottomNav = document.querySelector('[data-bottom-nav]');
    if (bottomNav) {
      (bottomNav as HTMLElement).style.display = 'none';
    }
    return () => {
      if (bottomNav) {
        (bottomNav as HTMLElement).style.display = '';
      }
    };
  }, []);

  const toggleVisibility = (id: string) => {
    const card = localCards.find((c) => c.id === id);

    // Cannot toggle required cards
    if (card?.required) {
      return;
    }

    const visibleCount = localCards.filter((c) => c.visible).length;

    // If trying to hide the last visible card, show warning
    if (card?.visible && visibleCount <= 1) {
      setShowWarning(true);
      return;
    }

    setLocalCards(
      localCards.map((c) => (c.id === id ? { ...c, visible: !c.visible } : c))
    );
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    dragNode.current = e.target as HTMLDivElement;

    // Set drag image
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', index.toString());
    }

    // Add dragging class after a small delay
    setTimeout(() => {
      if (dragNode.current) {
        dragNode.current.classList.add('opacity-50');
      }
    }, 0);
  };

  const handleDragEnter = (index: number) => {
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();

    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const newCards = [...localCards];
    const [dragged] = newCards.splice(draggedIndex, 1);
    newCards.splice(dropIndex, 0, dragged);

    setLocalCards(newCards);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    if (dragNode.current) {
      dragNode.current.classList.remove('opacity-50');
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
    dragNode.current = null;
  };

  const handleSave = () => {
    onSave(localCards);
    onClose();
  };

  const handleReset = () => {
    onReset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[#0D0D10]" />

      {/* Subtle gradient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-primary/5 blur-[100px] pointer-events-none" />

      {/* Fixed Header */}
      <div
        className="fixed top-0 left-0 right-0 z-[102] px-4 pb-4 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.8)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 16px)',
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-lg font-semibold text-white">{title}</h1>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10"
          >
            <X className="w-5 h-5 text-white/70" />
          </button>
        </div>
        <p className="text-sm text-white/50">
          {subtitle || (disableDrag ? 'Tap the eye to show/hide content types.' : 'Drag to reorder. Tap the eye to show/hide cards.')}
        </p>
      </div>

      {/* Fixed Footer */}
      <div
        className="fixed bottom-0 left-0 right-0 z-[102] px-4 py-4 border-t border-white/10 space-y-2"
        style={{
          background: 'rgba(28, 28, 30, 0.8)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full py-3 rounded-xl bg-primary/25 border border-primary/30 text-white font-semibold"
        >
          Save Layout
        </button>

        {/* Reset Button */}
        <button
          onClick={handleReset}
          className="w-full py-3 rounded-xl bg-white/5 text-white/50 font-medium flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Reset to Default
        </button>
      </div>

      {/* Scrollable Card List */}
      <div
        className="absolute inset-0 overflow-y-auto overflow-x-hidden z-[101]"
        style={{
          paddingTop: '100px',
          paddingBottom: '140px'
        }}
      >
        <div className="p-4">
          {localCards.map((card, index) => (
            <div
              key={card.id}
              draggable={!disableDrag}
              onDragStart={!disableDrag ? (e) => handleDragStart(e, index) : undefined}
              onDragEnter={!disableDrag ? () => handleDragEnter(index) : undefined}
              onDragOver={!disableDrag ? handleDragOver : undefined}
              onDrop={!disableDrag ? (e) => handleDrop(e, index) : undefined}
              onDragEnd={!disableDrag ? handleDragEnd : undefined}
              className={`flex items-center gap-3 p-4 mb-2 rounded-xl transition-all ${
                !card.visible ? 'bg-white/[0.02] opacity-50' : 'bg-white/5'
              } ${!disableDrag && dragOverIndex === index ? 'ring-2 ring-primary/50' : ''}`}
            >
              {/* Visibility Toggle - LEFT */}
              {card.required ? (
                <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
                  <Lock className="w-4 h-4 text-white/30" />
                </div>
              ) : (
                <button
                  onClick={() => toggleVisibility(card.id)}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors flex-shrink-0"
                >
                  {card.visible ? (
                    <Eye className="w-5 h-5 text-primary" />
                  ) : (
                    <EyeOff className="w-5 h-5 text-white/30" />
                  )}
                </button>
              )}

              {/* Card Name - MIDDLE */}
              <span
                className={`flex-1 font-medium ${
                  card.visible ? 'text-white' : 'text-white/50'
                }`}
              >
                {card.label}
              </span>

              {/* Drag Handle - RIGHT (hidden when drag disabled) */}
              {!disableDrag && (
                <div className="touch-none cursor-grab active:cursor-grabbing flex-shrink-0">
                  <GripVertical className="w-5 h-5 text-white/30" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Warning popup when trying to hide last card */}
      {showWarning && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60">
          <div className="mx-6 p-5 rounded-2xl bg-[#1c1c1e] border border-white/10">
            <h3 className="text-lg font-semibold text-white mb-2">Can't hide this card</h3>
            <p className="text-white/60 text-sm mb-4">
              You need at least one card visible on this page.
            </p>
            <button
              onClick={() => setShowWarning(false)}
              className="w-full py-2.5 rounded-xl bg-primary/25 border border-primary/30 text-white font-medium"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
