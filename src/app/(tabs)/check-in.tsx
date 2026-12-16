import { ScanQrCode } from 'lucide-react-native';

import { ComingSoonPanel } from '@/components/feedback';
import { TabScreen } from '@/components/layouts/TabScreen';

export default function CheckInTab() {
  return (
    <TabScreen eyebrow="Attendance" title="Check-in">
      <ComingSoonPanel
        icon={ScanQrCode}
        title="Digital gym pass"
        description="Check in with a QR pass that your gym verifies server-side."
        highlights={['QR membership pass', 'Scan the gym’s entry code', 'Monthly attendance']}
      />
    </TabScreen>
  );
}
