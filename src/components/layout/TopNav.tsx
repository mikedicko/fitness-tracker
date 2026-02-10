import { Search, Bell, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, ReactNode } from 'react';
import ProfileSheet from './ProfileSheet';
import { useUserSettings } from '../../hooks/useStats';
import { useSocialNotifications } from '../../hooks/useSocial';

// Check for mockup mode
const isMockupMode = new URLSearchParams(window.location.search).get('mockup') === 'true';

interface TopNavProps {
  showSearch?: boolean;
  showActions?: boolean;
  title?: string;
  customActions?: ReactNode;
}

export default function TopNav({ showSearch = true, showActions = true, title, customActions }: TopNavProps) {
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const { settings } = useUserSettings();
  const { unreadCount } = useSocialNotifications();

  return (
    <>
      <header className={`top-nav ${isMockupMode ? 'top-nav-mockup' : ''}`}>
        {/* Left side - App name */}
        <img src="/strada-logo.png" alt="Strada" className="h-[24px] flex-shrink-0 brightness-0 invert" />

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right side - Search, Notifications, Profile */}
        <div className="flex items-center gap-1">
          {showSearch && (
            <button
              onClick={() => navigate('/search')}
              className="btn-icon-ghost flex-shrink-0"
            >
              <Search size={22} />
            </button>
          )}
          {showActions && (
            <button
              onClick={() => navigate('/notifications')}
              className="btn-icon-ghost flex-shrink-0 relative"
            >
              <Bell size={22} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          )}
          {customActions}
          <button
            onClick={() => setShowProfile(true)}
            className="avatar flex-shrink-0 ml-1 overflow-hidden"
          >
            {settings.profilePicture ? (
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
      <div className={`top-nav-spacer ${isMockupMode ? 'top-nav-spacer-mockup' : ''}`} />

      <ProfileSheet isOpen={showProfile} onClose={() => setShowProfile(false)} />
    </>
  );
}
