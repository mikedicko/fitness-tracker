import { useEffect, Component, ReactNode } from 'react';
import { X, User, Settings, HelpCircle, Shield, Bell, Link2, LogOut, ChevronRight, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useBottomSheet } from '../../contexts/BottomSheetContext';
import { useUserSettings } from '../../hooks/useStats';

// Error boundary to catch rendering errors
class ProfileSheetErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error?: Error }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-center">
          <AlertTriangle size={32} className="text-red-500 mx-auto mb-4" />
          <h3 className="text-white font-semibold mb-2">Something went wrong</h3>
          <p className="text-dark-500 text-sm mb-4">{this.state.error?.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface ProfileSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProfileSheet({ isOpen, onClose }: ProfileSheetProps) {
  const navigate = useNavigate();
  const { registerSheet, unregisterSheet } = useBottomSheet();
  const { settings, loading } = useUserSettings();

  useEffect(() => {
    if (isOpen) {
      registerSheet();
    }
    return () => {
      if (isOpen) {
        unregisterSheet();
      }
    };
  }, [isOpen, registerSheet, unregisterSheet]);

  if (!isOpen) return null;

  const menuItems = [
    { icon: Settings, label: 'Settings', path: '/settings' },
    { icon: HelpCircle, label: 'Help & Support', path: '/help' },
    { icon: Shield, label: 'Privacy', path: '/privacy' },
    { icon: Bell, label: 'Notifications', path: '/notifications' },
    { icon: Link2, label: 'Connected Apps', path: '/connected-apps' },
  ];

  const handleNavigate = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <ProfileSheetErrorBoundary>
      <>
        {/* Overlay */}
        <div className="bottom-sheet-overlay" onClick={onClose} />

        {/* Sheet */}
        <div className="bottom-sheet">
          <div className="bottom-sheet-handle" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 btn-icon-ghost"
          >
            <X size={20} />
          </button>

          {loading ? (
            <div className="p-6 text-center text-dark-500">Loading...</div>
          ) : (
            <>
              {/* Profile header */}
              <div className="flex flex-col items-center pt-2 pb-6 px-4">
                <div className="w-20 h-20 rounded-full bg-dark-200 flex items-center justify-center mb-3 overflow-hidden">
                  {settings?.profilePicture ? (
                    <img
                      src={settings.profilePicture}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={32} className="text-dark-500" />
                  )}
                </div>
                <p className="text-lg font-semibold text-white mb-1">{settings?.displayName || 'User'}</p>
                <p className="text-dark-500 text-sm">@{settings?.username || 'username'}</p>
              </div>

              {/* Quick stats */}
              <div className="grid grid-cols-2 gap-3 mb-6 px-4">
                <div className="bg-dark-50 rounded-xl text-center py-3">
                  <div className="text-xl font-bold text-white">Pro</div>
                  <div className="text-xs text-dark-500">Your Plan</div>
                </div>
                <div className="bg-dark-50 rounded-xl text-center py-3">
                  <div className="text-xl font-bold text-white">5</div>
                  <div className="text-xs text-dark-500">Friends</div>
                </div>
              </div>

              {/* Menu items */}
              <div className="px-4">
                {menuItems.map(({ icon: Icon, label, path }) => (
                  <button
                    key={path}
                    onClick={() => handleNavigate(path)}
                    className="w-full flex items-center gap-4 py-4 border-b border-dark-100 last:border-0 hover:bg-dark-50 active:bg-dark-100 transition-colors"
                  >
                    <Icon size={20} className="text-dark-400 flex-shrink-0" />
                    <span className="flex-1 text-left text-white">{label}</span>
                    <ChevronRight size={18} className="text-dark-400 flex-shrink-0" />
                  </button>
                ))}
              </div>

              {/* Logout */}
              <div className="px-4">
                <button className="w-full flex items-center gap-4 py-4 border-b border-dark-100 text-error hover:bg-dark-50 active:bg-dark-100 transition-colors">
                  <LogOut size={20} className="flex-shrink-0" />
                  <span className="flex-1 text-left">Sign Out</span>
                  <ChevronRight size={18} className="text-dark-400 flex-shrink-0" />
                </button>
              </div>

              {/* App version */}
              <p className="text-center text-dark-500 text-xs mt-4 mb-6">
                strada <span className="brand-fast">FAST</span> v2.0.0
              </p>
            </>
          )}
        </div>
      </>
    </ProfileSheetErrorBoundary>
  );
}
