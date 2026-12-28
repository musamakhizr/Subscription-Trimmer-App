export const CATEGORY_NAMES = {
  video: 'Video',
  music: 'Music',
  sport: 'Sport',
  apps: 'Apps',
  internet: 'Internet',
  reading: 'Reading',
  other: 'Other',
} as const;

export type Category = keyof typeof CATEGORY_NAMES;

export const CATEGORIES = Object.keys(CATEGORY_NAMES) as Category[];

/** Only words that leave little doubt. The person can always choose another one. */
const WORDS: [Category, RegExp][] = [
  ['video', /netflix|you ?tube|video|disney|\btv\b/i],
  ['music', /spotify|music/i],
  ['sport', /\bgym\b|fitness|sport/i],
  ['reading', /news|magazine|\bbooks?\b|kindle/i],
  ['internet', /internet|broadband|\bweb\b|hosting|domain/i],
  ['apps', /\bapps?\b|cloud|photo|google|apple|office/i],
];

export function guessCategory(name: string): Category {
  return WORDS.find(([, words]) => words.test(name))?.[0] ?? 'other';
}
