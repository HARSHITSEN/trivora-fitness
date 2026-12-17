/** Versioned REST endpoints of the Trivora ASP.NET Core API. */
export const endpoints = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    verifyOtp: '/auth/otp/verify',
    resendOtp: '/auth/otp/resend',
    forgotPassword: '/auth/password/forgot',
    resetPassword: '/auth/password/reset',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  gyms: {
    resolveInvitation: '/gyms/invitations/resolve',
    search: '/gyms',
    detail: (gymId: string) => `/gyms/${encodeURIComponent(gymId)}`,
    join: '/members/me/gym-memberships',
  },
} as const;
