# Subscription Trimmer

Find the subscriptions you pay for, see which you do not use, and cancel them in time.

<img src="docs/screenshots/overview.png" width="200" alt="The cost of a month and what is not used"> <img src="docs/screenshots/list.png" width="200" alt="All subscriptions"> <img src="docs/screenshots/subscription.png" width="200" alt="One subscription with the steps to cancel"> <img src="docs/screenshots/find.png" width="200" alt="Searching a bank statement">

<img src="docs/screenshots/calendar.png" width="200" alt="Days with a charge"> <img src="docs/screenshots/saved.png" width="200" alt="Savings of a cancelled subscription"> <img src="docs/screenshots/form.png" width="200" alt="Adding a subscription"> <img src="docs/screenshots/overview-dark.png" width="200" alt="The overview in the dark theme">

## How it works

```mermaid
flowchart TD
  paste["Paste lines of a bank statement"] --> back{"Same shop and rhythm, similar amount?"}
  back -->|"No"| out["Left out"]
  back -->|"Yes"| found["Shown as a charge that comes back"]
  typed["Type a subscription in"] --> running{"Already in the list?"}
  found -->|"Add with one tap"| running
  running -->|"Yes"| refused["Refused with a message"]
  running -->|"No"| store[("List is saved on the phone")]
  store --> sums["Cost of a month and a year, calendar and chart"]
  store --> used{"Used in the last 30 days?"}
  used -->|"No"| save["Marked, with the money it costs in a year"]
  save --> steps["Steps to cancel and the last day"]
  steps --> cancelled["I cancelled it"]
  cancelled --> saved["Savings until today"]
```

What was not used for more than 30 days is shown first, and the app never cancels anything by itself.

## What it does

- Show the cost in a month and in a year, and what it is for.
- Mark what was not used for 30 days, and show what it costs in a year.
- Find charges that come back in copied lines of a bank statement, and add them with one tap.
- Show the next charges in a calendar, and what each of the next months will cost.
- Give the steps to cancel, and the day before which it must be done.
- Count the savings since the day of cancelling.
- Undo for cancelling, removing and “I used it today”.
- Never list a running subscription twice.
- Save a backup and restore it. Light and dark theme.

**Server:** none, because a bank statement is private. It is read on the phone and not even saved there.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```
cd mobile
npm install
npm start
```

Then press `w` for the browser, or scan the QR code with Expo Go on your phone. The phone and the computer must be in the same Wi-Fi.

## Check it

```
cd mobile
npm run check
```

This runs the type check and the unit tests.

## Built with

React Native and Expo SDK 58, TypeScript, Expo Router, Reanimated, Gesture Handler, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why
- [Privacy](docs/PRIVACY.md): what is saved, and where
- [Changes](CHANGELOG.md): what is new in each version

## Limits

- “Used” is what the person says. The phone does not let an app see how often other apps are opened.
- The steps of the five services were read on 27 December 2026. Companies change their pages.
- A line such as “Gym 82,950.00” without spaces can mean 82,950 or 950. The app takes the larger one.
- The data is only on the phone. Save a backup in the settings now and then.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
