import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import Repeat from 'lucide-react-native/icons/repeat';
import ScanText from 'lucide-react-native/icons/scan-text';
import Scissors from 'lucide-react-native/icons/scissors';

import { brand } from '../brand';
import { DATABASE_NAME, prepareDatabase, TABLES } from '../data/database';
import { KitProvider } from '../kit/KitProvider';
import { WelcomeGate } from '../kit/screens/WelcomeGate';
import { DataProvider, useData } from '../store';

const PAGES = [
  { icon: Repeat, title: 'See what you really pay', text: 'Small charges add up. Here is the sum for a month and for a whole year.' },
  { icon: ScanText, title: 'Find forgotten ones', text: 'Paste lines of your bank statement. The app finds what comes back, and the text stays on your phone.' },
  { icon: Scissors, title: 'Cancel in time', text: 'Get the steps, and the day before which you must cancel.' },
];

export default function RootLayout() {
  return (
    <KitProvider brand={brand}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={prepareDatabase}>
        <DataProvider>
          <Pages />
        </DataProvider>
      </SQLiteProvider>
    </KitProvider>
  );
}

function Pages() {
  const { data, change } = useData();
  // "Start" may only remove invented examples, never the data of someone who comes from version 1.
  return (
    <WelcomeGate pages={PAGES} tables={data.hasExamples ? TABLES : []} change={change}>
      <Stack screenOptions={{ headerShown: false }} />
    </WelcomeGate>
  );
}
