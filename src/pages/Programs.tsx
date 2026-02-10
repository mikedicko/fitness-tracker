import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Calendar,
  ArrowLeft,
  Search,
  Bell,
  User,
} from 'lucide-react';
import { usePrograms, useActiveProgram } from '../hooks/usePrograms';
import ProgramCard from '../components/programs/ProgramCard';
import BottomSheet from '../components/common/BottomSheet';

export default function Programs() {
  const navigate = useNavigate();
  const { programs, loading, deleteProgram, duplicateProgram } = usePrograms();
  const { activeProgram, startProgram, pauseProgram, resumeProgram } = useActiveProgram();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    await deleteProgram(id);
    setShowDeleteConfirm(null);
  };

  const handleDuplicate = async (id: string) => {
    const newId = await duplicateProgram(id);
    navigate(`/program/edit/${newId}`);
  };

  // Separate active program from others
  const otherPrograms = programs.filter(p => !p.isActive);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
          paddingLeft: 'max(1rem, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(1rem, env(safe-area-inset-right, 0px))',
        }}
      >
        <div className="flex items-center justify-between pb-3">
          <button onClick={() => navigate(-1)} className="btn-icon-ghost">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-semibold text-white">Programs</h1>
          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate('/search')}
              className="btn-icon-ghost flex-shrink-0"
            >
              <Search size={22} />
            </button>
            <button
              onClick={() => navigate('/notifications')}
              className="btn-icon-ghost flex-shrink-0"
            >
              <Bell size={22} />
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="avatar flex-shrink-0 ml-1"
            >
              <User size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div style={{ height: 'calc(env(safe-area-inset-top, 0px) + 70px)' }} />

      <div className="px-4 py-6 space-y-6">
        {/* Create new program button */}
        <button
          onClick={() => navigate('/program/new')}
          className="w-full btn-primary py-4"
        >
          <Plus size={20} />
          Create New Program
        </button>

        {/* Active Program */}
        {activeProgram && (
          <div>
            <h2 className="text-sm text-dark-500 uppercase tracking-wider mb-3">
              Active Program
            </h2>
            <ProgramCard
              program={activeProgram}
              onPause={pauseProgram}
              onEdit={(id) => navigate(`/program/edit/${id}`)}
              onDelete={(id) => setShowDeleteConfirm(id)}
              onDuplicate={handleDuplicate}
              onClick={(id) => navigate(`/program/edit/${id}`)}
            />
          </div>
        )}

        {/* Other Programs */}
        {otherPrograms.length > 0 && (
          <div>
            <h2 className="text-sm text-dark-500 uppercase tracking-wider mb-3">
              {activeProgram ? 'Other Programs' : 'My Programs'}
            </h2>
            <div className="space-y-3">
              {otherPrograms.map((program) => (
                <ProgramCard
                  key={program.id}
                  program={program}
                  onStart={startProgram}
                  onResume={resumeProgram}
                  onEdit={(id) => navigate(`/program/edit/${id}`)}
                  onDelete={(id) => setShowDeleteConfirm(id)}
                  onDuplicate={handleDuplicate}
                  onClick={(id) => navigate(`/program/edit/${id}`)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {programs.length === 0 && !loading && (
          <div className="empty-state">
            <Calendar className="empty-state-icon" />
            <h3 className="empty-state-title">No programs yet</h3>
            <p className="empty-state-text">
              Create a multi-week training program to structure your workouts
            </p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="text-center py-12 text-dark-500">
            Loading...
          </div>
        )}
      </div>

      {/* Delete confirmation */}
      <BottomSheet
        isOpen={showDeleteConfirm !== null}
        onClose={() => setShowDeleteConfirm(null)}
        title="Delete Program?"
      >
        <div className="space-y-4">
          <p className="text-dark-400">
            Are you sure you want to delete this program? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowDeleteConfirm(null)}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={() => showDeleteConfirm && handleDelete(showDeleteConfirm)}
              className="flex-1 btn-danger"
            >
              Delete
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
