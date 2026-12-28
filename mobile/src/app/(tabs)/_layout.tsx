import House from 'lucide-react-native/icons/house';
import Repeat from 'lucide-react-native/icons/repeat';

import { AppTabs } from '../../kit/components/AppTabs';
import { CalendarDays, Settings } from '../../kit/icons';

export default function TabsLayout() {
  return (
    <AppTabs
      tabs={[
        { name: 'index', href: '/', label: 'Overview', icon: House },
        { name: 'list', href: '/list', label: 'All', icon: Repeat },
        { name: 'calendar', href: '/calendar', label: 'Calendar', icon: CalendarDays },
        { name: 'settings', href: '/settings', label: 'Settings', icon: Settings },
      ]}
    />
  );
}
