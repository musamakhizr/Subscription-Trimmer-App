import { cancelGuide } from '../cancelGuides';

test.each([
  ['Netflix.com', 'Netflix'],
  ['SPOTIFY premium', 'Spotify'],
  ['Youtube Premium', 'YouTube Premium'],
  ['Google Play games', 'Google Play'],
  ['iCloud', 'Apple'],
])('%s has its own steps', (name, service) => {
  const guide = cancelGuide(name);
  expect(guide.service).toBe(service);
  expect(guide.link).toMatch(/^https:\/\//);
});

test.each(['City Gym', 'Pineapple Club', 'Canva'])('%s gets general advice and no link', (name) => {
  const guide = cancelGuide(name);
  expect(guide.service).toBeNull();
  expect(guide.link).toBeNull();
  expect(guide.steps.length).toBeGreaterThan(2);
});
