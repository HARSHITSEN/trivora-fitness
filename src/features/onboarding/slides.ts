import type { ArtworkVariant } from '@/components/brand/BrandArtwork';

export type OnboardingSlide = {
  key: string;
  artwork: ArtworkVariant;
  title: string;
  body: string;
};

export const onboardingSlides: OnboardingSlide[] = [
  {
    key: 'journey',
    artwork: 'journey',
    title: 'Your Fitness Journey Starts Here.',
    body: 'Personal plans from your trainer, a clear view of your goals and everything you need to show up ready.',
  },
  {
    key: 'track',
    artwork: 'track',
    title: 'Track Every Rep. Celebrate Every Milestone.',
    body: 'Log sets as you train, watch your consistency build week after week and see the progress you’ve earned.',
  },
  {
    key: 'gym',
    artwork: 'gym',
    title: 'Your Gym Experience, Simplified.',
    body: 'Check in with your digital pass, manage your membership and stay updated by your gym, all in one place.',
  },
];
