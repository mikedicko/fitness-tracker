import { useMemo, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Friend, FriendStats } from '../types';
import { discoverableUsers } from '../db/seed';

export interface DiscoverableUser {
  id: string;
  odiaId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  stats: FriendStats;
  isFollowing: boolean;
  isPending: boolean;
}

export function useUserDiscovery() {
  // Get current friends/connections from the database
  const friends = useLiveQuery(() => db.friends.toArray());

  // Combine friends with discoverable users
  const allUsers = useMemo((): DiscoverableUser[] => {
    if (!friends) return [];

    // Create a set of all friend odiaIds for quick lookup
    const friendIds = new Set(friends.map((f) => f.odiaId));

    // Map friends to DiscoverableUser format
    const friendUsers: DiscoverableUser[] = friends.map((f) => ({
      id: f.id,
      odiaId: f.odiaId,
      username: f.username,
      displayName: f.displayName,
      avatarUrl: f.avatarUrl,
      bio: f.bio,
      stats: f.stats,
      isFollowing: f.status === 'accepted',
      isPending: f.status === 'pending_sent' || f.status === 'pending_received',
    }));

    // Add discoverable users that aren't already friends
    const newUsers: DiscoverableUser[] = discoverableUsers
      .filter((u) => !friendIds.has(u.odiaId))
      .map((u) => ({
        id: u.id,
        odiaId: u.odiaId,
        username: u.username,
        displayName: u.displayName,
        avatarUrl: u.avatarUrl,
        bio: u.bio,
        stats: u.stats,
        isFollowing: false,
        isPending: false,
      }));

    return [...friendUsers, ...newUsers];
  }, [friends]);

  // Search users by query
  const searchUsers = useCallback(
    (query: string): DiscoverableUser[] => {
      if (!query.trim()) return [];

      const q = query.toLowerCase().trim();
      return allUsers.filter(
        (user) =>
          user.username.toLowerCase().includes(q) ||
          user.displayName.toLowerCase().includes(q) ||
          (user.bio && user.bio.toLowerCase().includes(q))
      );
    },
    [allUsers]
  );

  // Get suggested users (not yet following)
  const getSuggestedUsers = useCallback(
    (limit: number = 10): DiscoverableUser[] => {
      return allUsers
        .filter((user) => !user.isFollowing && !user.isPending)
        .sort((a, b) => b.stats.totalWorkouts - a.stats.totalWorkouts)
        .slice(0, limit);
    },
    [allUsers]
  );

  // Follow a user
  const followUser = useCallback(async (odiaId: string): Promise<void> => {
    // Check if already in friends table
    const existing = await db.friends.where('odiaId').equals(odiaId).first();

    if (existing) {
      // Update status to pending_sent
      await db.friends.update(existing.id, {
        status: 'pending_sent',
        requestedAt: new Date(),
      });
    } else {
      // Find the user in discoverable users
      const user = discoverableUsers.find((u) => u.odiaId === odiaId);
      if (user) {
        // Add to friends table with pending status
        await db.friends.add({
          ...user,
          id: crypto.randomUUID(),
          status: 'pending_sent',
          requestedAt: new Date(),
        });
      }
    }
  }, []);

  // Unfollow a user
  const unfollowUser = useCallback(async (odiaId: string): Promise<void> => {
    const friend = await db.friends.where('odiaId').equals(odiaId).first();
    if (friend) {
      await db.friends.delete(friend.id);
    }
  }, []);

  return {
    allUsers,
    searchUsers,
    getSuggestedUsers,
    followUser,
    unfollowUser,
    loading: friends === undefined,
  };
}
