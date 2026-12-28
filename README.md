# Subscription Trimmer

Find the subscriptions you pay for, see which you do not use, and cancel them in time.

<img src="docs/screenshots/list.png" width="240" alt="The list"> <img src="docs/screenshots/cancel.png" width="240" alt="How to cancel"> <img src="docs/screenshots/find.png" width="240" alt="Find charges in a statement">

## What it does

- Find charges that come back in copied lines of a bank statement.
- Read common forms of lines.
- Add a found charge with one tap.
- Show the cost in a month and in a year.
- Mark what was not used for 30 days, and show what it costs in a year.
- Show the next charge.
- Give the steps to cancel.
- Mark as cancelled, with Undo, and keep a list with the savings.
- Never list a running subscription twice.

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

React Native and Expo SDK 58, TypeScript, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why

## Limits

- “Used” is what the person says. The phone does not let an app see how often other apps are opened.
- The steps of the five services were read on 27 December 2026. Companies change their pages.
- A line such as “Gym 82,950.00” without spaces can mean 82,950 or 950. The app takes the larger one.
- If the phone is lost, the data is lost too. There is no backup yet.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
