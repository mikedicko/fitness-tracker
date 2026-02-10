import { useMemo, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Club, ClubMember } from '../types';

// Current user ID (would come from auth in real app)
const CURRENT_USER_ID = 'current-user';

export function useClubs() {
  const clubs = useLiveQuery(() => db.clubs.toArray()) || [];

  // Get clubs the user is a member of
  const myClubs = useMemo(() => {
    return clubs.filter(club =>
      club.members.some(m => m.odiaId === CURRENT_USER_ID)
    );
  }, [clubs]);

  // Get clubs the user can discover (public clubs they're not in)
  const discoverableClubs = useMemo(() => {
    return clubs.filter(club =>
      club.privacy === 'public' &&
      !club.members.some(m => m.odiaId === CURRENT_USER_ID)
    );
  }, [clubs]);

  const joinClub = useCallback(async (clubId: string) => {
    const club = await db.clubs.get(clubId);
    if (!club) return;

    const newMember: ClubMember = {
      odiaId: CURRENT_USER_ID,
      username: 'you',
      displayName: 'You',
      role: 'member',
      joinedAt: new Date(),
      stats: {
        workoutsThisWeek: 0,
        totalVolume: 0,
        currentStreak: 0,
      },
    };

    await db.clubs.update(clubId, {
      members: [...club.members, newMember],
      memberCount: club.memberCount + 1,
    });
  }, []);

  const leaveClub = useCallback(async (clubId: string) => {
    const club = await db.clubs.get(clubId);
    if (!club) return;

    await db.clubs.update(clubId, {
      members: club.members.filter(m => m.odiaId !== CURRENT_USER_ID),
      memberCount: Math.max(0, club.memberCount - 1),
    });
  }, []);

  const createClub = useCallback(async (clubData: Partial<Club>) => {
    const newClub: Club = {
      id: crypto.randomUUID(),
      name: clubData.name || 'New Club',
      description: clubData.description,
      coverImageUrl: clubData.coverImageUrl,
      iconUrl: clubData.iconUrl,
      privacy: clubData.privacy || 'public',
      createdBy: CURRENT_USER_ID,
      createdAt: new Date(),
      memberCount: 1,
      members: [{
        odiaId: CURRENT_USER_ID,
        username: 'you',
        displayName: 'You',
        role: 'owner',
        joinedAt: new Date(),
        stats: {
          workoutsThisWeek: 0,
          totalVolume: 0,
          currentStreak: 0,
        },
      }],
      weeklyLeaderboard: [],
      tags: clubData.tags || [],
      stats: {
        totalWorkoutsThisWeek: 0,
        totalVolumeThisWeek: 0,
        averageStreak: 0,
      },
    };

    await db.clubs.add(newClub);
    return newClub;
  }, []);

  const getClubById = useCallback(async (clubId: string) => {
    return db.clubs.get(clubId);
  }, []);

  return {
    clubs,
    myClubs,
    discoverableClubs,
    joinClub,
    leaveClub,
    createClub,
    getClubById,
    loading: clubs === undefined,
  };
}

export function useClub(clubId: string | undefined) {
  const club = useLiveQuery(
    () => clubId ? db.clubs.get(clubId) : undefined,
    [clubId]
  );

  const isMember = useMemo(() => {
    if (!club) return false;
    return club.members.some(m => m.odiaId === CURRENT_USER_ID);
  }, [club]);

  const isOwner = useMemo(() => {
    if (!club) return false;
    return club.members.some(m => m.odiaId === CURRENT_USER_ID && m.role === 'owner');
  }, [club]);

  const isAdmin = useMemo(() => {
    if (!club) return false;
    return club.members.some(m => m.odiaId === CURRENT_USER_ID && (m.role === 'owner' || m.role === 'admin'));
  }, [club]);

  return {
    club,
    isMember,
    isOwner,
    isAdmin,
    loading: club === undefined,
  };
}
