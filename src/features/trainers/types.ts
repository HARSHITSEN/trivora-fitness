export type Trainer = {
  id: string;
  name: string;
  headline: string;
  specialties: string[];
  experienceYears: number;
  bio: string;
  avatarUrl: string | null;
  sessionMinutes: number;
  /** Null when sessions are included in the member's plan. */
  sessionPriceMinor: number | null;
  currency: string;
};

export type Slot = { startsAt: string; available: boolean };

export type AppointmentStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled';

export type Appointment = {
  id: string;
  trainerId: string;
  trainerName: string;
  title: string;
  startsAt: string;
  durationMinutes: number;
  location: string;
  status: AppointmentStatus;
  note: string | null;
  /** Server decides whether it can still be cancelled (e.g. 12 hours' notice). */
  cancellable: boolean;
};

export type NewAppointment = { trainerId: string; startsAt: string; note: string };
