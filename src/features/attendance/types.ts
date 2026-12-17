export type MemberPass = {
  /** Short-lived, server-signed token encoded in the member's QR pass. */
  token: string;
  expiresAt: string;
  memberName: string;
  memberNumber: string;
  gymName: string;
  branchName: string;
  membershipValidUntil: string | null;
  membershipStatus: 'active' | 'expiringSoon' | 'expired' | 'frozen' | 'pending';
};

export type Visit = {
  id: string;
  checkedInAt: string;
  checkedOutAt?: string | null;
  branchName: string;
};

export type AttendanceSummary = {
  month: string; // YYYY-MM
  visits: Visit[];
  stats: { visitsThisMonth: number; visitsLastMonth: number; averagePerWeek: number; currentStreakDays: number };
};

export type CheckInResult = {
  visit: Visit;
  message: string;
};
