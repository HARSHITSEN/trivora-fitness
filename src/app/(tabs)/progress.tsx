import { ChartLine } from 'lucide-react-native';

import { ComingSoonPanel } from '@/components/feedback';
import { TabScreen } from '@/components/layouts/TabScreen';

export default function ProgressTab() {
  return (
    <TabScreen eyebrow="Analytics" title="Progress">
      <ComingSoonPanel
        icon={ChartLine}
        title="Your progress"
        description="Charts built only from measurements you and your trainer record."
        highlights={['Weight and body measurements', 'Workout consistency', 'Personal achievements']}
      />
    </TabScreen>
  );
}
