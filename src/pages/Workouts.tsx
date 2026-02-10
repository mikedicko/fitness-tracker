import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Check for mockup mode
const isMockupMode = new URLSearchParams(window.location.search).get('mockup') === 'true';
import {
  Play,
  Copy,
  Trash2,
  Edit,
  ChevronRight,
  Search,
  Bell,
  User,
  LayoutGrid,
} from 'lucide-react';
import { useWorkoutTemplates, useWorkoutSessions } from '../hooks/useWorkouts';
import { useWorkoutRecommendation } from '../hooks/useWorkoutRecommendation';
import { useUserSettings } from '../hooks/useStats';
import { useCardConfig } from '../contexts/CardConfigContext';
import { WorkoutTemplate, CuratedWorkout, FriendWorkoutActivity } from '../types';
import BottomSheet from '../components/common/BottomSheet';
import CardCustomizer from '../components/common/CardCustomizer';
import ProfileSheet from '../components/layout/ProfileSheet';
import TodaysWorkoutCard from '../components/workouts/TodaysWorkoutCard';
import DiscoverCarousel from '../components/workouts/DiscoverCarousel';
import CommunityCarousel from '../components/workouts/CommunityCarousel';
import YourWorkoutsSection from '../components/workouts/YourWorkoutsSection';
import { mockCuratedWorkouts } from '../data/mockCuratedWorkouts';
import { mockFriendActivity } from '../data/mockFriendActivity';

export default function Workouts() {
  const navigate = useNavigate();
  const { templates, loading, duplicateTemplate, removeTemplate } = useWorkoutTemplates();
  const { sessions } = useWorkoutSessions();
  const { settings } = useUserSettings();
  const { workoutsCards, setWorkoutsCards, resetToDefaults } = useCardConfig();
  const weightUnit = settings?.weightUnit || 'kg';

  const [selectedTemplate, setSelectedTemplate] = useState<WorkoutTemplate | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [restDayDismissed, setRestDayDismissed] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);

  const isCardVisible = (cardId: string) => {
    const card = workoutsCards.find(c => c.id === cardId);
    return card?.visible ?? true;
  };

  // Get ordered cards for rendering
  const orderedCards = workoutsCards.filter(c => c.visible);

  // Get smart workout recommendation
  const recommendation = useWorkoutRecommendation(templates, sessions);

  // Adjust recommendation if user dismissed rest day
  const adjustedRecommendation = restDayDismissed && recommendation.isRestDay
    ? { ...recommendation, isRestDay: false, template: recommendation.alternatives[0] || null }
    : recommendation;

  const handleStartWorkout = (template: WorkoutTemplate) => {
    navigate(`/workout/active/${template.id}`);
  };

  const handleEditWorkout = (template: WorkoutTemplate) => {
    navigate(`/workout/edit/${template.id}`);
    setSelectedTemplate(null);
  };

  const handleDuplicate = async (template: WorkoutTemplate) => {
    await duplicateTemplate(template);
    setSelectedTemplate(null);
  };

  const handleDelete = async () => {
    if (selectedTemplate) {
      await removeTemplate(selectedTemplate.id);
      setSelectedTemplate(null);
      setShowDeleteConfirm(false);
    }
  };

  const handleCuratedWorkoutClick = (workout: CuratedWorkout) => {
    console.log('Curated workout clicked:', workout.title);
  };

  const handleFriendActivityClick = (activity: FriendWorkoutActivity) => {
    navigate('/feed');
  };

  const handleDismissRestDay = () => {
    setRestDayDismissed(true);
  };

  return (
    <div className="min-h-screen pb-24">
      {/* App Header - strada FAST with icons */}
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 flex items-center justify-between"
        style={{
          background: 'rgba(28, 28, 30, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          height: isMockupMode ? 'calc(env(safe-area-inset-top, 0px) + 118px)' : 'calc(env(safe-area-inset-top, 0px) + 68px)',
          paddingTop: isMockupMode ? 'calc(env(safe-area-inset-top, 0px) + 50px)' : 'env(safe-area-inset-top, 0px)',
          paddingLeft: '16px',
          paddingRight: 'max(1rem, env(safe-area-inset-right, 0px))',
        }}
      >
        <img src="/strada-logo.png" alt="Strada" className="h-[24px] flex-shrink-0 brightness-0 invert" />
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
            onClick={() => setShowCustomizer(true)}
            className="btn-icon-ghost flex-shrink-0"
          >
            <LayoutGrid size={22} />
          </button>
          <button
            onClick={() => setShowProfile(true)}
            className="avatar flex-shrink-0 ml-1 overflow-hidden"
          >
            {settings?.profilePicture ? (
              <img
                src={settings.profilePicture}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={20} />
            )}
          </button>
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div style={{ height: isMockupMode ? 'calc(env(safe-area-inset-top, 0px) + 118px)' : 'calc(env(safe-area-inset-top, 0px) + 68px)' }} />

      <div className="px-4 pt-4 pb-4">
        {/* Render sections in user-configured order */}
        {orderedCards.map((card, index) => {
          switch (card.id) {
            case 'quick-start':
              return (
                <button
                  key={card.id}
                  onClick={() => navigate('/workout/active')}
                  className="w-full rounded-2xl border border-white/10 flex items-center gap-3.5 p-4 active:scale-[0.98] transition-transform"
                  style={{
                    background: 'rgba(28, 28, 30, 0.6)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                  }}
                >
                  <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <Play size={20} className="text-white ml-0.5" fill="currentColor" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-white text-[16px]">Quick Start</p>
                    <p className="text-[13px] text-white/50">Start empty workout</p>
                  </div>
                  <ChevronRight size={20} className="text-white/30" />
                </button>
              );
            case 'todays-workout':
              return (
                <div key={card.id} className={index > 0 ? 'mt-6' : ''}>
                  <TodaysWorkoutCard
                    recommendation={adjustedRecommendation}
                    onDismissRestDay={handleDismissRestDay}
                  />
                </div>
              );
            case 'discover':
              return (
                <div key={card.id}>
                  <DiscoverCarousel
                    workouts={mockCuratedWorkouts}
                    onWorkoutClick={handleCuratedWorkoutClick}
                  />
                </div>
              );
            case 'community':
              return (
                <div key={card.id}>
                  <CommunityCarousel
                    activities={mockFriendActivity}
                    weightUnit={weightUnit}
                    onActivityClick={handleFriendActivityClick}
                    onSeeAll={() => navigate('/feed')}
                  />
                </div>
              );
            case 'your-workouts':
              return (
                <div key={card.id}>
                  <YourWorkoutsSection
                    templates={templates}
                    loading={loading}
                    onTemplateOptions={(template) => setSelectedTemplate(template)}
                  />
                </div>
              );
            default:
              return null;
          }
        })}
      </div>

      {/* Template Actions Bottom Sheet */}
      <BottomSheet
        isOpen={selectedTemplate !== null && !showDeleteConfirm}
        onClose={() => setSelectedTemplate(null)}
        title={selectedTemplate?.name}
      >
        <div className="pb-4">
          <button
            onClick={() => selectedTemplate && handleStartWorkout(selectedTemplate)}
            className="w-full flex items-center gap-3 py-4 border-b border-white/6 hover:bg-white/5 active:bg-white/10 transition-colors"
          >
            <Play size={18} className="text-primary" />
            <span className="flex-1 text-[15px]">Start Workout</span>
          </button>
          <button
            onClick={() => selectedTemplate && handleEditWorkout(selectedTemplate)}
            className="w-full flex items-center gap-3 py-4 border-b border-white/6 hover:bg-white/5 active:bg-white/10 transition-colors"
          >
            <Edit size={18} className="text-white/50" />
            <span className="flex-1 text-[15px]">Edit Template</span>
          </button>
          <button
            onClick={() => selectedTemplate && handleDuplicate(selectedTemplate)}
            className="w-full flex items-center gap-3 py-4 hover:bg-white/5 active:bg-white/10 transition-colors"
          >
            <Copy size={18} className="text-white/50" />
            <span className="flex-1 text-[15px]">Duplicate</span>
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full flex items-center gap-3 py-4 text-red-400 hover:bg-white/5 active:bg-white/10 transition-colors"
          >
            <Trash2 size={18} />
            <span className="flex-1 text-[15px]">Delete</span>
          </button>
        </div>
      </BottomSheet>

      {/* Delete Confirmation */}
      <BottomSheet
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Delete Template"
      >
        <p className="text-white/60 text-[15px] mb-6">
          Are you sure you want to delete "{selectedTemplate?.name}"? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setShowDeleteConfirm(false)}
            className="flex-1 h-[50px] rounded-xl font-medium text-[15px] border border-white/10 text-white active:bg-white/5 transition-colors"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            className="flex-1 h-[50px] rounded-xl bg-red-500 text-white font-medium text-[15px] active:opacity-80 transition-opacity"
          >
            Delete
          </button>
        </div>
      </BottomSheet>

      {/* Profile Sheet */}
      <ProfileSheet isOpen={showProfile} onClose={() => setShowProfile(false)} />

      {/* Card Customizer */}
      {showCustomizer && (
        <CardCustomizer
          cards={workoutsCards}
          onSave={setWorkoutsCards}
          onClose={() => setShowCustomizer(false)}
          onReset={() => resetToDefaults('workouts')}
          title="Customize Workouts"
        />
      )}
    </div>
  );
}
