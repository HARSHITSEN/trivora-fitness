import type { Membership } from '@/features/membership/types';

export type TodayWorkout = {
  id: string;
  title: string;
  category: string;
  exerciseCount: number;
  estimatedMinutes: number;
  trainerName: string | null;
};

export type Achievement = { id: string; title: string; description: string; earnedAt: string };

export type Announcement = { id: string; title: string; body: string; publishedAt: string; pinned?: boolean };

export type UpcomingSession = { id: string; trainerName: string; title: string; startsAt: string; location: string };

export type Dashboard = {
  membership: Membership | null;
  todayWorkout: TodayWorkout | null;
  activity: {
    /** Monday-first, 7 entries for the current week. */
    weekDays: { date: string; visited: boolean }[];
    monthlyVisits: number;
    streakDays: number;
    /** Only present when the member has a connected tracker or logs it; never estimated. */
    activeCaloriesThisWeek: number | null;
  };
  upcomingSession: UpcomingSession | null;
  achievements: Achievement[];
  announcements: Announcement[];
  unreadNotifications: number;
};
