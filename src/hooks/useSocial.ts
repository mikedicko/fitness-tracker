import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import {
  Friend,
  FeedItem,
  Challenge,
  SocialNotification,
  UserProfile,
  FriendStatus,
  ChallengeStatus,
  WorkoutSession,
  WorkoutFeedData,
} from '../types';

// ========== FRIENDS HOOK ==========

export function useFriends() {
  const friends = useLiveQuery(() => db.friends.toArray());

  const acceptedFriends = useMemo(() => {
    if (!friends) return [];
    return friends.filter(f => f.status === 'accepted');
  }, [friends]);

  const pendingReceived = useMemo(() => {
    if (!friends) return [];
    return friends.filter(f => f.status === 'pending_received');
  }, [friends]);

  const pendingSent = useMemo(() => {
    if (!friends) return [];
    return friends.filter(f => f.status === 'pending_sent');
  }, [friends]);

  const acceptFriendRequest = async (friendId: string) => {
    const friend = await db.friends.get(friendId);
    if (friend && friend.status === 'pending_received') {
      await db.friends.update(friendId, {
        status: 'accepted' as FriendStatus,
        friendsSince: new Date(),
      });
    }
  };

  const declineFriendRequest = async (friendId: string) => {
    await db.friends.delete(friendId);
  };

  const removeFriend = async (friendId: string) => {
    await db.friends.delete(friendId);
  };

  const blockFriend = async (friendId: string) => {
    await db.friends.update(friendId, {
      status: 'blocked' as FriendStatus,
    });
  };

  const sendFriendRequest = async (friend: Omit<Friend, 'id' | 'status' | 'requestedAt'>) => {
    const newFriend: Friend = {
      ...friend,
      id: crypto.randomUUID(),
      status: 'pending_sent',
      requestedAt: new Date(),
    };
    await db.friends.add(newFriend);
    return newFriend.id;
  };

  const getFriendByOdiaId = (odiaId: string) => {
    return friends?.find(f => f.odiaId === odiaId);
  };

  return {
    friends: friends || [],
    acceptedFriends,
    pendingReceived,
    pendingSent,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    blockFriend,
    sendFriendRequest,
    getFriendByOdiaId,
    loading: friends === undefined,
  };
}

// ========== FEED HOOK ==========

export function useFeed() {
  const feedItems = useLiveQuery(() =>
    db.feedItems.orderBy('timestamp').reverse().toArray()
  );

  const toggleHighFive = async (feedItemId: string, userId: string = 'current-user') => {
    const item = await db.feedItems.get(feedItemId);
    if (!item) return;

    const hasHighFived = item.highFives.includes(userId);
    const updatedHighFives = hasHighFived
      ? item.highFives.filter(id => id !== userId)
      : [...item.highFives, userId];

    await db.feedItems.update(feedItemId, { highFives: updatedHighFives });
  };

  const toggleReaction = async (feedItemId: string, userId: string = 'current-user') => {
    const item = await db.feedItems.get(feedItemId);
    if (!item) return;

    const hasReacted = item.reactions.some(r => r.odiaId === userId);
    const updatedReactions = hasReacted
      ? item.reactions.filter(r => r.odiaId !== userId)
      : [...item.reactions, { odiaId: userId, type: 'fire' as const }];

    await db.feedItems.update(feedItemId, { reactions: updatedReactions });
  };

  const addComment = async (
    feedItemId: string,
    text: string,
    userId: string = 'current-user',
    userName: string = 'You'
  ) => {
    const item = await db.feedItems.get(feedItemId);
    if (!item) return;

    const newComment = {
      id: crypto.randomUUID(),
      odiaId: userId,
      displayName: userName,
      text,
      timestamp: new Date(),
    };

    await db.feedItems.update(feedItemId, {
      comments: [...item.comments, newComment],
    });
  };

  const deleteComment = async (feedItemId: string, commentId: string) => {
    const item = await db.feedItems.get(feedItemId);
    if (!item) return;

    await db.feedItems.update(feedItemId, {
      comments: item.comments.filter(c => c.id !== commentId),
    });
  };

  const createWorkoutFeedItem = async (
    session: WorkoutSession,
    caption?: string,
    photoUrl?: string
  ): Promise<FeedItem | null> => {
    const settings = await db.userSettings.get('default');
    if (!settings) return null;

    // Find the top exercise (highest volume)
    const getTopExercise = (): { name: string; sets: string; weight: string } => {
      if (!session.exercises.length) {
        return { name: 'Unknown', sets: '0', weight: '0 lbs' };
      }

      let topExercise = session.exercises[0];
      let topVolume = 0;

      for (const exercise of session.exercises) {
        const exerciseVolume = exercise.sets.reduce((sum, set) => {
          if (set.completed && set.actualWeight && set.actualReps) {
            return sum + set.actualWeight * set.actualReps;
          }
          return sum;
        }, 0);
        if (exerciseVolume > topVolume) {
          topVolume = exerciseVolume;
          topExercise = exercise;
        }
      }

      const completedSets = topExercise.sets.filter(s => s.completed);
      const maxWeight = Math.max(...completedSets.map(s => s.actualWeight || 0));

      return {
        name: topExercise.exercise?.name || 'Unknown',
        sets: `${completedSets.length} sets`,
        weight: `${maxWeight} ${settings.weightUnit}`,
      };
    };

    const feedData: WorkoutFeedData = {
      workoutName: session.name,
      duration: Math.floor((session.duration || 0) / 60),
      totalVolume: session.totalVolume,
      exerciseCount: session.exercises.length,
      topExercise: getTopExercise(),
      prCount: session.personalRecords?.length || 0,
      caption,
      photoUrl,
    };

    const feedItem: FeedItem = {
      id: crypto.randomUUID(),
      odiaId: 'current-user',
      username: settings.username || 'user',
      displayName: settings.displayName || 'You',
      avatarUrl: settings.profilePicture,
      type: 'workout',
      timestamp: new Date(),
      data: feedData,
      reactions: [],
      highFives: [],
      comments: [],
    };

    await db.feedItems.add(feedItem);
    return feedItem;
  };

  return {
    feedItems: feedItems || [],
    toggleHighFive,
    toggleReaction,
    addComment,
    deleteComment,
    createWorkoutFeedItem,
    loading: feedItems === undefined,
  };
}

// ========== CHALLENGES HOOK ==========

export function useChallenges() {
  const challenges = useLiveQuery(() => db.challenges.toArray());

  const activeChallenges = useMemo(() => {
    if (!challenges) return [];
    return challenges.filter(c => c.status === 'active');
  }, [challenges]);

  const upcomingChallenges = useMemo(() => {
    if (!challenges) return [];
    return challenges.filter(c => c.status === 'upcoming');
  }, [challenges]);

  const completedChallenges = useMemo(() => {
    if (!challenges) return [];
    return challenges.filter(c => c.status === 'completed');
  }, [challenges]);

  const myChallenges = useMemo(() => {
    if (!challenges) return [];
    return challenges.filter(c =>
      c.participants.some(p => p.odiaId === 'current-user')
    );
  }, [challenges]);

  const joinChallenge = async (challengeId: string, displayName: string = 'You') => {
    const challenge = await db.challenges.get(challengeId);
    if (!challenge) return;

    const alreadyJoined = challenge.participants.some(p => p.odiaId === 'current-user');
    if (alreadyJoined) return;

    const newParticipant = {
      odiaId: 'current-user',
      odiaName: displayName,
      progress: 0,
      joinedAt: new Date(),
    };

    await db.challenges.update(challengeId, {
      participants: [...challenge.participants, newParticipant],
    });
  };

  const leaveChallenge = async (challengeId: string) => {
    const challenge = await db.challenges.get(challengeId);
    if (!challenge) return;

    await db.challenges.update(challengeId, {
      participants: challenge.participants.filter(p => p.odiaId !== 'current-user'),
    });
  };

  const createChallenge = async (challenge: Omit<Challenge, 'id' | 'participants' | 'status'>) => {
    const newChallenge: Challenge = {
      ...challenge,
      id: crypto.randomUUID(),
      status: new Date(challenge.startDate) > new Date() ? 'upcoming' : 'active',
      participants: [
        {
          odiaId: 'current-user',
          odiaName: 'You',
          progress: 0,
          joinedAt: new Date(),
        },
      ],
    };
    await db.challenges.add(newChallenge);
    return newChallenge.id;
  };

  const updateProgress = async (challengeId: string, progress: number) => {
    const challenge = await db.challenges.get(challengeId);
    if (!challenge) return;

    const updatedParticipants = challenge.participants.map(p => {
      if (p.odiaId === 'current-user') {
        return { ...p, progress };
      }
      return p;
    });

    // Recalculate positions
    const sortedParticipants = [...updatedParticipants].sort((a, b) => b.progress - a.progress);
    sortedParticipants.forEach((p, index) => {
      p.position = index + 1;
    });

    await db.challenges.update(challengeId, { participants: sortedParticipants });
  };

  const getChallengeById = async (challengeId: string) => {
    return db.challenges.get(challengeId);
  };

  return {
    challenges: challenges || [],
    activeChallenges,
    upcomingChallenges,
    completedChallenges,
    myChallenges,
    joinChallenge,
    leaveChallenge,
    createChallenge,
    updateProgress,
    getChallengeById,
    loading: challenges === undefined,
  };
}

// ========== NOTIFICATIONS HOOK ==========

export function useSocialNotifications() {
  const notifications = useLiveQuery(() =>
    db.socialNotifications.orderBy('timestamp').reverse().toArray()
  );

  const unreadCount = useMemo(() => {
    if (!notifications) return 0;
    return notifications.filter(n => !n.read).length;
  }, [notifications]);

  const markAsRead = async (notificationId: string) => {
    await db.socialNotifications.update(notificationId, { read: true });
  };

  const markAllAsRead = async () => {
    const unread = await db.socialNotifications.filter(n => !n.read).toArray();
    await Promise.all(
      unread.map(n => db.socialNotifications.update(n.id, { read: true }))
    );
  };

  const deleteNotification = async (notificationId: string) => {
    await db.socialNotifications.delete(notificationId);
  };

  const clearAll = async () => {
    await db.socialNotifications.clear();
  };

  const addNotification = async (notification: Omit<SocialNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: SocialNotification = {
      ...notification,
      id: crypto.randomUUID(),
      timestamp: new Date(),
      read: false,
    };
    await db.socialNotifications.add(newNotification);
    return newNotification.id;
  };

  return {
    notifications: notifications || [],
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    addNotification,
    loading: notifications === undefined,
  };
}

// ========== USER PROFILE HOOK ==========

export function useUserProfile() {
  const profile = useLiveQuery(() => db.userProfile.get('current-user'));

  const updateProfile = async (updates: Partial<UserProfile>) => {
    const current = await db.userProfile.get('current-user');
    if (current) {
      await db.userProfile.put({ ...current, ...updates });
    }
  };

  const updatePrivacy = async (updates: Partial<UserProfile['privacy']>) => {
    const current = await db.userProfile.get('current-user');
    if (current) {
      await db.userProfile.put({
        ...current,
        privacy: { ...current.privacy, ...updates },
      });
    }
  };

  return {
    profile,
    updateProfile,
    updatePrivacy,
    loading: profile === undefined,
  };
}

// ========== FRIENDS PRs HOOK ==========

export function useFriendsPRs() {
  const feedItems = useLiveQuery(() =>
    db.feedItems.where('type').equals('pr').reverse().toArray()
  );

  const prsByExercise = useMemo(() => {
    if (!feedItems) return new Map<string, FeedItem[]>();

    const map = new Map<string, FeedItem[]>();
    feedItems.forEach(item => {
      if (item.type === 'pr') {
        const data = item.data as { exerciseName: string };
        const exerciseName = data.exerciseName;
        if (!map.has(exerciseName)) {
          map.set(exerciseName, []);
        }
        map.get(exerciseName)!.push(item);
      }
    });

    return map;
  }, [feedItems]);

  return {
    prFeedItems: feedItems || [],
    prsByExercise,
    loading: feedItems === undefined,
  };
}
