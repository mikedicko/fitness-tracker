import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Scale,
  TrendingUp,
  Vibrate,
  Volume2,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Info,
  User,
  Camera,
  Check,
  X,
  Calendar,
} from 'lucide-react';
import { useUserSettings } from '../hooks/useStats';
import { UserSettings } from '../types';
import { resetDatabase, reseedWorkoutData } from '../db/seed';

export default function Settings() {
  const navigate = useNavigate();
  const { settings, updateSettings } = useUserSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingName, setEditingName] = useState(false);
  const [editingUsername, setEditingUsername] = useState(false);
  const [tempName, setTempName] = useState('');
  const [tempUsername, setTempUsername] = useState('');

  // Track pending changes
  const [pendingChanges, setPendingChanges] = useState<Partial<UserSettings>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Merge settings with pending changes for display
  const displaySettings = { ...settings, ...pendingChanges };
  const hasChanges = Object.keys(pendingChanges).length > 0;

  const handleChange = (key: keyof UserSettings, value: unknown) => {
    setPendingChanges(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!hasChanges) return;
    setIsSaving(true);
    try {
      await updateSettings(pendingChanges);
      setPendingChanges({});
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleProfilePictureClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert to base64
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      handleChange('profilePicture', base64);
    };
    reader.readAsDataURL(file);
  };

  const startEditingName = () => {
    setTempName(displaySettings.displayName);
    setEditingName(true);
  };

  const saveName = () => {
    if (tempName.trim()) {
      handleChange('displayName', tempName.trim());
    }
    setEditingName(false);
  };

  const startEditingUsername = () => {
    setTempUsername(displaySettings.username);
    setEditingUsername(true);
  };

  const saveUsername = () => {
    if (tempUsername.trim()) {
      handleChange('username', tempUsername.trim().toLowerCase().replace(/\s/g, ''));
    }
    setEditingUsername(false);
  };

  const handleResetDatabase = async () => {
    if (confirm('This will delete all your data and cannot be undone. Are you sure?')) {
      await resetDatabase();
      window.location.reload();
    }
  };

  const handleRefreshDemoData = async () => {
    if (confirm('This will refresh all workout history with new demo data showing 8 weeks of progress. Continue?')) {
      await reseedWorkoutData();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Header with back and save buttons */}
      <header
        className="sticky top-0 z-50 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.8)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        }}
      >
        <div className="flex items-center justify-between h-14 px-4">
          <button
            onClick={handleBack}
            className="flex items-center gap-1 text-primary font-medium"
          >
            <ChevronLeft size={20} />
            Back
          </button>
          <h1 className="text-[17px] font-semibold text-white">Settings</h1>
          <button
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
            className={`font-medium transition-colors ${
              hasChanges && !isSaving
                ? 'text-primary'
                : 'text-white/30'
            }`}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </header>

      <div className="px-4 py-6 space-y-6">
        {/* Profile Section */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <User size={16} className="text-white/70" />
            </div>
            <h2 className="font-semibold text-white">Profile</h2>
          </div>

          {/* Profile Picture */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <button
                onClick={handleProfilePictureClick}
                className="w-24 h-24 rounded-full bg-dark-200 flex items-center justify-center overflow-hidden border-2 border-dark-100 hover:border-primary/50 transition-colors"
              >
                {displaySettings.profilePicture ? (
                  <img
                    src={displaySettings.profilePicture}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={40} className="text-dark-500" />
                )}
              </button>
              <button
                onClick={handleProfilePictureClick}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-lg"
              >
                <Camera size={14} className="text-white" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Name */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-dark-500 mb-2">Display Name</label>
              {editingName ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="flex-1 bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-white placeholder-dark-500 focus:outline-none focus:border-primary/50"
                    placeholder="Your name"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && saveName()}
                  />
                  <button
                    onClick={saveName}
                    className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center"
                  >
                    <Check size={18} className="text-white" />
                  </button>
                  <button
                    onClick={() => setEditingName(false)}
                    className="w-12 h-12 rounded-xl bg-dark-100 flex items-center justify-center"
                  >
                    <X size={18} className="text-dark-400" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={startEditingName}
                  className="w-full bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-left text-white hover:border-primary/30 transition-colors"
                >
                  {displaySettings.displayName || 'Add your name'}
                </button>
              )}
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm text-dark-500 mb-2">Username</label>
              {editingUsername ? (
                <div className="flex gap-2">
                  <div className="flex-1 flex items-center bg-dark-100 border border-dark-200 rounded-xl overflow-hidden focus-within:border-primary/50">
                    <span className="pl-4 text-dark-500">@</span>
                    <input
                      type="text"
                      value={tempUsername}
                      onChange={(e) => setTempUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                      className="flex-1 bg-transparent px-1 py-3 text-white placeholder-dark-500 focus:outline-none"
                      placeholder="username"
                      autoFocus
                      onKeyDown={(e) => e.key === 'Enter' && saveUsername()}
                    />
                  </div>
                  <button
                    onClick={saveUsername}
                    className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center"
                  >
                    <Check size={18} className="text-white" />
                  </button>
                  <button
                    onClick={() => setEditingUsername(false)}
                    className="w-12 h-12 rounded-xl bg-dark-100 flex items-center justify-center"
                  >
                    <X size={18} className="text-dark-400" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={startEditingUsername}
                  className="w-full bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-left text-white hover:border-primary/30 transition-colors"
                >
                  @{displaySettings.username || 'username'}
                </button>
              )}
            </div>

            {/* Birth Date */}
            <div>
              <label className="block text-sm text-dark-500 mb-2">Birth Date</label>
              <div className="relative">
                <input
                  type="date"
                  value={displaySettings.birthDate ? new Date(displaySettings.birthDate).toISOString().split('T')[0] : ''}
                  onChange={(e) => handleChange('birthDate', e.target.value ? new Date(e.target.value) : undefined)}
                  className="w-full bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-white placeholder-dark-500 focus:outline-none focus:border-primary/50 [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-50"
                  placeholder="Select date"
                />
                <Calendar size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-500 pointer-events-none" />
              </div>
              <p className="text-xs text-dark-400 mt-1">Used for age-adjusted strength standards</p>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm text-dark-500 mb-2">Gender</label>
              <div className="flex gap-2">
                <button
                  onClick={() => handleChange('gender', 'male')}
                  className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                    displaySettings.gender === 'male'
                      ? 'bg-primary text-white'
                      : 'bg-dark-50 text-dark-400 hover:bg-dark-100'
                  }`}
                >
                  Male
                </button>
                <button
                  onClick={() => handleChange('gender', 'female')}
                  className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                    displaySettings.gender === 'female'
                      ? 'bg-primary text-white'
                      : 'bg-dark-50 text-dark-400 hover:bg-dark-100'
                  }`}
                >
                  Female
                </button>
              </div>
              <p className="text-xs text-dark-400 mt-1">Used for gender-adjusted strength standards</p>
            </div>

            {/* Bodyweight */}
            <div>
              <label className="block text-sm text-dark-500 mb-2">Bodyweight</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={displaySettings.bodyweight || ''}
                  onChange={(e) => handleChange('bodyweight', e.target.value ? parseFloat(e.target.value) : undefined)}
                  className="flex-1 bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-white placeholder-dark-500 focus:outline-none focus:border-primary/50"
                  placeholder="Enter weight"
                  min="20"
                  max="300"
                  step="0.5"
                />
                <div className="w-16 py-3 bg-dark-100 border border-dark-200 rounded-xl text-dark-400 text-center flex-shrink-0">
                  {displaySettings.weightUnit}
                </div>
              </div>
              <p className="text-xs text-dark-400 mt-1">Used for bodyweight-relative strength standards</p>
            </div>

            {/* Height */}
            <div>
              <label className="block text-sm text-dark-500 mb-2">Height</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={displaySettings.height || ''}
                  onChange={(e) => handleChange('height', e.target.value ? parseFloat(e.target.value) : undefined)}
                  className="flex-1 bg-dark-100 border border-dark-200 rounded-xl px-4 py-3 text-white placeholder-dark-500 focus:outline-none focus:border-primary/50"
                  placeholder="Enter height"
                  min={displaySettings.weightUnit === 'kg' ? 100 : 36}
                  max={displaySettings.weightUnit === 'kg' ? 250 : 96}
                  step="1"
                />
                <div className="w-16 py-3 bg-dark-100 border border-dark-200 rounded-xl text-dark-400 text-center flex-shrink-0">
                  {displaySettings.weightUnit === 'kg' ? 'cm' : 'in'}
                </div>
              </div>
              <p className="text-xs text-dark-400 mt-1">Used for BMI and body composition metrics</p>
            </div>
          </div>
        </div>

        {/* Units */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Scale size={16} className="text-white/70" />
            </div>
            <h2 className="font-semibold text-white">Units</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-dark-500 mb-2">Measurement System</label>
              <div className="flex gap-2">
                <button
                  onClick={() => handleChange('weightUnit', 'lbs')}
                  className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                    displaySettings.weightUnit === 'lbs'
                      ? 'bg-primary text-white'
                      : 'bg-dark-50 text-dark-400 hover:bg-dark-100'
                  }`}
                >
                  Imperial
                </button>
                <button
                  onClick={() => handleChange('weightUnit', 'kg')}
                  className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                    displaySettings.weightUnit === 'kg'
                      ? 'bg-primary text-white'
                      : 'bg-dark-50 text-dark-400 hover:bg-dark-100'
                  }`}
                >
                  Metric
                </button>
              </div>
              <p className="text-xs text-dark-400 mt-1">
                {displaySettings.weightUnit === 'kg' ? 'Weight in kg, height in cm' : 'Weight in lbs, height in ft/in'}
              </p>
            </div>
          </div>
        </div>

        {/* Timer Settings */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Clock size={16} className="text-white/70" />
            </div>
            <h2 className="font-semibold text-white">Rest Timer</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-white">Auto-start Timer</div>
                <div className="text-sm text-dark-500">Start after completing a set</div>
              </div>
              <button
                onClick={() => handleChange('enableRestTimer', !displaySettings.enableRestTimer)}
                className={`w-12 h-7 rounded-full transition-all ${
                  displaySettings.enableRestTimer ? 'bg-primary' : 'bg-dark-100'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform mx-1 ${
                    displaySettings.enableRestTimer ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div>
              <label className="block text-sm text-dark-500 mb-2">Default Rest Time</label>
              <div className="grid grid-cols-4 gap-2">
                {[60, 90, 120, 180].map(seconds => (
                  <button
                    key={seconds}
                    onClick={() => handleChange('defaultRestSeconds', seconds)}
                    className={`py-2 rounded-xl text-sm font-medium transition-all ${
                      displaySettings.defaultRestSeconds === seconds
                        ? 'bg-primary text-white'
                        : 'bg-dark-50 text-dark-400 hover:bg-dark-100'
                    }`}
                  >
                    {seconds >= 60 ? `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}` : `${seconds}s`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Vibrate size={16} className="text-white/70" />
            </div>
            <h2 className="font-semibold text-white">Notifications</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Vibrate size={18} className="text-dark-400" />
                <div>
                  <div className="font-medium text-white">Vibration</div>
                  <div className="text-sm text-dark-500">Vibrate when timer ends</div>
                </div>
              </div>
              <button
                onClick={() => handleChange('enableVibration', !displaySettings.enableVibration)}
                className={`w-12 h-7 rounded-full transition-all ${
                  displaySettings.enableVibration ? 'bg-primary' : 'bg-dark-100'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform mx-1 ${
                    displaySettings.enableVibration ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Volume2 size={18} className="text-dark-400" />
                <div>
                  <div className="font-medium text-white">Sound</div>
                  <div className="text-sm text-dark-500">Play sound when timer ends</div>
                </div>
              </div>
              <button
                onClick={() => handleChange('enableSound', !displaySettings.enableSound)}
                className={`w-12 h-7 rounded-full transition-all ${
                  displaySettings.enableSound ? 'bg-primary' : 'bg-dark-100'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform mx-1 ${
                    displaySettings.enableSound ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Progressive Overload */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <TrendingUp size={16} className="text-white/70" />
            </div>
            <h2 className="font-semibold text-white">Progressive Overload</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-dark-500 mb-1">Weight Increment</label>
              <p className="text-xs text-dark-400 mb-2">
                Suggested increase when you hit your rep target
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[2.5, 5, 10].map(amount => (
                  <button
                    key={amount}
                    onClick={() => handleChange('autoProgressWeight', amount)}
                    className={`py-2 rounded-xl text-sm font-medium transition-all ${
                      displaySettings.autoProgressWeight === amount
                        ? 'bg-primary text-white'
                        : 'bg-dark-50 text-dark-400 hover:bg-dark-100'
                    }`}
                  >
                    +{amount} {displaySettings.weightUnit}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-dark-500 mb-1">Deload Reminder</label>
              <p className="text-xs text-dark-400 mb-2">
                Suggest a deload after this many weeks
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[3, 4, 5, 6].map(weeks => (
                  <button
                    key={weeks}
                    onClick={() => handleChange('deloadFrequencyWeeks', weeks)}
                    className={`py-2 rounded-xl text-sm font-medium transition-all ${
                      displaySettings.deloadFrequencyWeeks === weeks
                        ? 'bg-primary text-white'
                        : 'bg-dark-50 text-dark-400 hover:bg-dark-100'
                    }`}
                  >
                    {weeks}w
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Data */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Trash2 size={16} className="text-white/70" />
            </div>
            <h2 className="font-semibold text-white">Data</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-white">Show Warmup Sets</div>
                <div className="text-sm text-dark-500">Display warmup sets in workout view</div>
              </div>
              <button
                onClick={() => handleChange('showWarmupSets', !displaySettings.showWarmupSets)}
                className={`w-12 h-7 rounded-full transition-all ${
                  displaySettings.showWarmupSets ? 'bg-primary' : 'bg-dark-100'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform mx-1 ${
                    displaySettings.showWarmupSets ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <button
              onClick={handleRefreshDemoData}
              className="w-full py-3 bg-primary/10 text-primary rounded-xl font-medium border border-primary/20 flex items-center justify-center gap-2"
            >
              <TrendingUp size={16} />
              Refresh Demo Data
            </button>
            <p className="text-xs text-dark-500 text-center mt-2 mb-4">
              Regenerate 8 weeks of workout history with progressive overload
            </p>

            <button
              onClick={handleResetDatabase}
              className="w-full py-3 bg-red-500/10 text-red-400 rounded-xl font-medium border border-red-500/20 flex items-center justify-center gap-2"
            >
              <Trash2 size={16} />
              Reset All Data
            </button>
          </div>
        </div>

        {/* About */}
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Info size={16} className="text-white/70" />
            </div>
            <h2 className="font-semibold text-white">About</h2>
          </div>

          <div>
            <button className="w-full list-item-interactive">
              <span className="flex-1 text-left">Version</span>
              <span className="text-dark-500">2.0.0</span>
              <ChevronRight size={16} className="text-dark-400" />
            </button>
            <button className="w-full list-item-interactive">
              <span className="flex-1 text-left">Privacy Policy</span>
              <ChevronRight size={16} className="text-dark-400" />
            </button>
            <button className="w-full list-item-interactive">
              <span className="flex-1 text-left">Terms of Service</span>
              <ChevronRight size={16} className="text-dark-400" />
            </button>
          </div>
        </div>

        {/* App info */}
        <div className="text-center text-dark-500 text-xs py-4">
          <img src="/strada-logo.png" alt="Strada" className="h-[24px] mx-auto brightness-0 invert" />
          <p className="mt-2">strada <span className="brand-fast">FAST</span></p>
        </div>
      </div>
    </div>
  );
}
