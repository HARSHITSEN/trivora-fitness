export type MembershipStatus = 'active' | 'expiringSoon' | 'expired' | 'frozen' | 'pending';

export type Membership = {
  id: string;
  planName: string;
  gymName: string;
  branchName: string;
  status: MembershipStatus;
  startDate: string; // ISO date
  endDate: string; // ISO date
  memberNumber: string;
};

export type MembershipPlan = {
  id: string;
  name: string;
  durationDays: number;
  priceMinor: number;
  currency: string;
  perks: string[];
  isPopular?: boolean;
};

export type FreezeRequest = {
  id: string;
  startDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
};

export type MembershipOverview = {
  current: Membership | null;
  history: Membership[];
  freezeRequests: FreezeRequest[];
  /** Server-side rules shown in the freeze form. */
  freezePolicy: { minDays: number; maxDays: number; remainingDaysThisYear: number };
};

export type RenewalResult = {
  invoiceId: string;
  invoiceNumber: string;
  amountMinor: number;
  currency: string;
  status: 'awaitingPayment';
};
