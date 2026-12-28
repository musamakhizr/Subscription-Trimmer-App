export type CancelGuide = {
  /** Set only for services whose own help page was read. */
  service: string | null;
  steps: string[];
  after: string;
  link: string | null;
};

/** The day on which the help pages of these services were read. */
export const GUIDES_CHECKED_ON = '2026-12-27';

type KnownGuide = CancelGuide & { service: string; matches: RegExp };

const KNOWN: KnownGuide[] = [
  {
    service: 'Netflix',
    matches: /\bnetflix\b/i,
    steps: ['Open the membership page and sign in.', 'Tap Cancel.', 'Tap Finish Cancellation. A confirmation comes by email.'],
    after: 'You can watch until the paid time ends. Deleting the app does not cancel.',
    link: 'https://www.netflix.com/cancelplan',
  },
  {
    service: 'Spotify',
    matches: /\bspotify\b/i,
    steps: ['Open Manage your plan and sign in.', 'Tap Cancel subscription.'],
    after: 'Premium stays until the next billing date. Then the account becomes a free one. A free trial can end at once.',
    link: 'https://www.spotify.com/account/subscription/manage/',
  },
  {
    service: 'YouTube Premium',
    matches: /\byou ?tube\b/i,
    steps: ['Open Paid memberships and sign in.', 'Tap the membership, then Continue.', 'Pick a reason and tap Next.', 'Tap Yes, cancel.'],
    after: 'It works until the end of the paid period. If Apple or Google Play bills you, cancel it there.',
    link: 'https://www.youtube.com/paid_memberships',
  },
  {
    service: 'Google Play',
    matches: /\bgoogle ?play\b/i,
    steps: ['Open Subscriptions in Google Play.', 'Pick the subscription.', 'Tap Cancel subscription and follow the steps.'],
    after: 'You keep what is already paid. Deleting the app does not cancel.',
    link: 'https://play.google.com/store/account/subscriptions',
  },
  {
    service: 'Apple',
    matches: /\b(apple|icloud|itunes)\b/i,
    steps: ['On the iPhone open Settings and tap your name.', 'Tap Subscriptions.', 'Pick the subscription.', 'Tap Cancel Subscription.'],
    after: 'Look on the same page how long you can still use it.',
    link: 'https://account.apple.com/account/manage/section/subscriptions',
  },
];

const GENERAL: CancelGuide = {
  service: null,
  steps: [
    'Find out who bills you: the company itself, Google Play or Apple. The receipt shows it.',
    'Sign in there and look for Account, Plan or Subscription.',
    'Cancel, and keep the confirmation.',
    'No way to cancel online? Write to the company and ask for a written answer.',
  ],
  after: 'Check your bank statement next month. If the charge comes again, talk to your bank.',
  link: null,
};

export function cancelGuide(name: string): CancelGuide {
  return KNOWN.find((guide) => guide.matches.test(name)) ?? GENERAL;
}
