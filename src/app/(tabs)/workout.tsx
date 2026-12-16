import { Dumbbell } from 'lucide-react-native';

import { ComingSoonPanel } from '@/components/feedback';
import { TabScreen } from '@/components/layouts/TabScreen';

export default function WorkoutTab() {
  return (
    <TabScreen eyebrow="Training" title="Workout">
      <ComingSoonPanel
        icon={Dumbbell}
        title="Workout plans"
        description="Plans assigned by your trainer, with a focused workout player and rest timer."
        highlights={['Today’s plan and weekly schedule', 'Exercise library with thumbnails', 'Workout history']}
      />
    </TabScreen>
  );
}
