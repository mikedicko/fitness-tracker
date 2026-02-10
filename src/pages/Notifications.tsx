import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Trophy,
  TrendingUp,
  Dumbbell,
  Calendar,
  CheckCircle,
  Circle,
  Trash2,
  AlertTriangle,
  Users,
  UserPlus,
  Hand,
  MessageCircle,
  Flame,
  Zap,
} from 'lucide-react';
import { useSocialNotifications } from '../hooks/useSocial';
import { SocialNotification, SocialNotificationType } from '../types';

export default function Notifications() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    loading,
  } = useSocialNotifications();
  const [notificationToDelete, setNotificationToDelete] = useState<SocialNotification | null>(null);

  const getIcon = (type: SocialNotificationType) => {
    switch (type) {
      case 'friend_request':
        return <UserPlus size={20} className="text-blue-400" />;
      case 'friend_accepted':
        return <Users size={20} className="text-green-400" />;
      case 'high_five':
        return <Hand size={20} className="text-primary" />;
      case 'comment':
        return <MessageCircle size={20} className="text-purple-400" />;
      case 'challenge_invite':
        return <Trophy size={20} className="text-yellow-400" />;
      case 'pr':
        return <Zap size={20} className="text-yellow-400" />;
      case 'streak':
        return <Flame size={20} className="text-orange-400" />;
      default:
        return <Bell size={20} className="text-dark-400" />;
    }
  };

  const getIconBg = (type: SocialNotificationType) => {
    switch (type) {
      case 'friend_request':
        return 'bg-blue-500/20';
      case 'friend_accepted':
        return 'bg-green-500/20';
      case 'high_five':
        return 'bg-primary/20';
      case 'comment':
        return 'bg-purple-500/20';
      case 'challenge_invite':
        return 'bg-yellow-500/20';
      case 'pr':
        return 'bg-yellow-500/20';
      case 'streak':
        return 'bg-orange-500/20';
      default:
        return 'bg-dark-100';
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(date).toLocaleDateString();
  };

  const handleMarkAsRead = (id: string) => {
    markAsRead(id);
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  const handleDeleteNotification = (id: string) => {
    deleteNotification(id);
    setNotificationToDelete(null);
  };

  const confirmDelete = (notification: SocialNotification) => {
    setNotificationToDelete(notification);
  };

  const handleNotificationClick = (notification: SocialNotification) => {
    handleMarkAsRead(notification.id);

    // Navigate based on notification type
    if (notification.type === 'friend_request' || notification.type === 'friend_accepted') {
      navigate('/social');
    } else if (notification.type === 'challenge_invite' && notification.challengeId) {
      navigate('/social');
    } else if (notification.type === 'pr') {
      navigate('/social');
    } else if (notification.type === 'high_five' || notification.type === 'comment') {
      navigate('/social');
    } else if (notification.type === 'streak') {
      navigate('/social');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10"
        style={{
          background: 'rgba(28, 28, 30, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="btn-icon-ghost">
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-white">Notifications</h1>
              {unreadCount > 0 && (
                <p className="text-xs text-dark-500">{unreadCount} unread</p>
              )}
            </div>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="text-sm text-primary font-medium"
            >
              Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Spacer for fixed header */}
      <div className="h-16" />

      {/* Notifications List */}
      <div className="px-4 py-4">
        {notifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell size={48} className="mx-auto text-dark-300 mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No notifications yet</h3>
            <p className="text-dark-500 text-sm">
              When friends interact with your posts or send you requests, you'll see them here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`card flex items-start gap-3 relative ${
                  !notification.read ? 'bg-dark-100' : ''
                }`}
              >
                {/* Unread indicator */}
                {!notification.read && (
                  <div className="absolute top-4 left-2 w-2 h-2 rounded-full bg-primary" />
                )}

                {/* Avatar or Icon */}
                {notification.fromUserAvatar ? (
                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 ml-2">
                    <img
                      src={notification.fromUserAvatar}
                      alt={notification.fromUserName || ''}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className={`w-10 h-10 rounded-lg ${getIconBg(
                      notification.type
                    )} flex items-center justify-center flex-shrink-0 ml-2`}
                  >
                    {getIcon(notification.type)}
                  </div>
                )}

                {/* Content */}
                <button
                  onClick={() => handleNotificationClick(notification)}
                  className="flex-1 text-left min-w-0"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-white text-sm">
                      {getNotificationTitle(notification.type)}
                    </p>
                    <span className="text-xs text-dark-500 flex-shrink-0">
                      {formatTime(notification.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-dark-400 mt-1 line-clamp-2">
                    {notification.message}
                  </p>

                  {/* Action buttons for actionable notifications */}
                  {notification.actionable && notification.type === 'friend_request' && (
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate('/social');
                        }}
                        className="text-xs bg-primary/25 text-white border border-primary/30 px-3 py-1.5 rounded-lg font-medium"
                      >
                        View Request
                      </button>
                    </div>
                  )}
                  {notification.actionable && notification.type === 'challenge_invite' && (
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate('/social');
                        }}
                        className="text-xs bg-primary/25 text-white border border-primary/30 px-3 py-1.5 rounded-lg font-medium"
                      >
                        View Challenge
                      </button>
                    </div>
                  )}
                </button>

                {/* Actions */}
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => handleMarkAsRead(notification.id)}
                    className="p-1.5 text-dark-500 hover:text-white transition-colors"
                    title={notification.read ? 'Mark unread' : 'Mark read'}
                  >
                    {notification.read ? (
                      <Circle size={16} />
                    ) : (
                      <CheckCircle size={16} />
                    )}
                  </button>
                  <button
                    onClick={() => confirmDelete(notification)}
                    className="p-1.5 text-dark-500 hover:text-error transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete notification confirmation modal */}
      {notificationToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setNotificationToDelete(null)}
          />
          <div
            className="relative w-full max-w-sm rounded-2xl p-6 border border-white/10"
            style={{
              background: 'rgba(28, 28, 30, 0.95)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-error/20 flex items-center justify-center mb-4">
                <AlertTriangle size={32} className="text-error" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Delete Notification?</h3>
              <p className="text-sm text-dark-400 mb-6">
                Are you sure you want to delete this notification?
              </p>
              <div className="w-full p-3 bg-dark-100 rounded-xl mb-6">
                <p className="text-sm font-medium text-white">{getNotificationTitle(notificationToDelete.type)}</p>
                <p className="text-xs text-dark-400 mt-1 line-clamp-2">{notificationToDelete.message}</p>
              </div>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setNotificationToDelete(null)}
                  className="flex-1 py-3 px-4 rounded-xl bg-dark-100 text-white font-medium hover:bg-dark-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteNotification(notificationToDelete.id)}
                  className="flex-1 py-3 px-4 rounded-xl bg-error text-white font-medium hover:bg-error/80 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getNotificationTitle(type: SocialNotificationType): string {
  switch (type) {
    case 'friend_request':
      return 'Friend Request';
    case 'friend_accepted':
      return 'Friend Accepted';
    case 'high_five':
      return 'High Five!';
    case 'comment':
      return 'New Comment';
    case 'challenge_invite':
      return 'Challenge Invite';
    case 'pr':
      return 'New PR!';
    case 'streak':
      return 'Streak Milestone';
    default:
      return 'Notification';
  }
}
