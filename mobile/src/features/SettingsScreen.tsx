import { TABLES } from '../data/database';
import { Screen } from '../kit/components/Screen';
import { AboutCard, AppearanceCard, DataCard } from '../kit/screens/SettingsParts';
import { useData } from '../store';

export function SettingsScreen() {
  const { change } = useData();
  return (
    <Screen title="Settings">
      <AppearanceCard />
      <DataCard tables={TABLES} change={change} />
      <AboutCard
        privacy="Your subscriptions are saved only on this phone. The app has no account, no advertising and no tracking. The lines of your bank statement are read on the phone and not saved."
        help={[
          { question: 'Does the app cancel for me?', answer: 'No. It shows the steps and the last day. You cancel with the company, and then tap “I cancelled it”.' },
          { question: 'When is something “not used”?', answer: 'After 30 days without a tap on “I used it today”. A phone does not let an app see how often you open other apps.' },
          { question: 'Which steps are checked?', answer: 'Netflix, Spotify, YouTube Premium, Google Play and Apple. Their help pages were read on the day that stands below the steps. All others get general advice.' },
          { question: 'How does it find charges in a statement?', answer: 'It looks for the same shop with a similar amount every week, month or year. Two payments are enough when the amount is the same.' },
          { question: 'How are the savings counted?', answer: 'Every charge that would have come since the day of cancelling counts with the old price.' },
          { question: 'How do I move to a new phone?', answer: 'Save a backup here, send the file to the new phone, and restore it there.' },
        ]}
      />
    </Screen>
  );
}
