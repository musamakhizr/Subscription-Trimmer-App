/** Invented data for a look around. The days count back from today, so no screen is empty. */
export const EXAMPLES = `
  INSERT INTO subscriptions (name, price, cycle, category, charged_on, last_used, cancelled_on) VALUES
    ('News magazine', 600, 'month', 'reading', date('now', 'localtime', '-140 days'), NULL, date('now', 'localtime', '-130 days'));
  INSERT INTO examples VALUES (1);
`;
