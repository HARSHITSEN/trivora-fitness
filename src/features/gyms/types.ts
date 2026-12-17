export type Branch = {
  id: string;
  name: string;
  address: string;
  city: string;
  openingHours: string;
};

export type GymSummary = {
  id: string;
  name: string;
  city: string;
  branchCount: number;
  logoUrl?: string | null;
};

export type GymDetail = GymSummary & {
  tagline?: string | null;
  amenities: string[];
  branches: Branch[];
};

export type InvitationPreview = {
  code: string;
  gym: GymDetail;
  /** When the invitation is for a specific branch, the member cannot change it. */
  branchId?: string | null;
};

export type JoinGymRequest = {
  gymId: string;
  branchId: string;
  invitationCode?: string;
};

export type JoinGymResponse = {
  status: 'active' | 'pendingApproval';
  user: import('@/core/auth').AuthUser;
};
