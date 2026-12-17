import { router } from 'expo-router';
import { Search, SearchX } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { EmptyState, ErrorState } from '@/components/feedback';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Skeleton, TextField } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

import { GymListItem } from '../components/GymListItem';
import { useGymSearch } from '../hooks';

export function GymSearchScreen() {
  const { spacing } = useTheme();
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query, 350);
  const search = useGymSearch(debounced);
  const tooShort = debounced.trim().length < 2;

  let body;
  if (tooShort) {
    body = <EmptyState icon={Search} title="Search for your gym" message="Type at least two letters of the gym's name, city or branch." />;
  } else if (search.isPending) {
    body = (
      <View style={{ gap: spacing.sm }} accessibilityLabel="Loading gyms">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} height={80} radius={20} />
        ))}
      </View>
    );
  } else if (search.isError) {
    body = <ErrorState error={search.error} onRetry={() => search.refetch()} />;
  } else if (search.data.length === 0) {
    body = (
      <EmptyState
        icon={SearchX}
        title="No gyms found"
        message={`Nothing matches “${debounced.trim()}”. Check the spelling, or ask your gym for an invitation code.`}
      />
    );
  } else {
    body = (
      <View style={{ gap: spacing.sm, opacity: search.isPlaceholderData ? 0.6 : 1 }}>
        {search.data.map((gym) => (
          <GymListItem key={gym.id} gym={gym} onPress={() => router.push({ pathname: '/gym-setup/[gymId]', params: { gymId: gym.id } })} />
        ))}
      </View>
    );
  }

  return (
    <AuthLayout eyebrow="Find your gym" title="Search gyms" subtitle="Requests made without an invitation are approved by the gym.">
      <TextField
        label="Gym, city or branch"
        placeholder="e.g. Pulse, Mumbai"
        leadingIcon={Search}
        value={query}
        onChangeText={setQuery}
        autoFocus
        autoCorrect={false}
        returnKeyType="search"
        testID="gym-search-input"
      />
      {body}
    </AuthLayout>
  );
}
