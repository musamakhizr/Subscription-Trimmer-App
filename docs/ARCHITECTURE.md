# Subscription Trimmer: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  src/app/           the pages and tabs (Expo Router), one short file for each address
  src/brand.ts       name and colours of the app
  src/store.ts       the data for all screens, and one queue for changes
  src/domain/        reading a statement, finding the rhythm, the yearly cost and the guides: plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/kit/           colours, motion and components, the same in all my apps
```

The parts depend on each other in one direction:

```
features  ->  data  ->  domain
```

`domain` knows nothing about screens, storage or React. So the sums can be tested in milliseconds, and the look can change without touching a rule.

## Decisions

### The statement is pasted, not fetched

A bank connection needs a licence, a server and a lot of trust. Copied lines give the same answer and stay on the phone.

### Two payments need the same amount

The first version called two petrol bills a month apart a subscription. A test found it. Now two payments must be equal, and only from three on may the amount change.

### Only verified steps are shown as steps of a company

Each guide was written from the help page of the service, and the card shows the day on which it was read. Unknown names get general advice, never a guessed link.

### Savings are counted, not guessed

The app knows the days on which a cancelled subscription would have been charged. It counts only the ones that have passed. The sum of a whole year is shown separately.

### A category is guessed from few words

Only names that leave little doubt are sorted, such as “gym” or “Netflix”. Everything else is “Other” until the person chooses.

### The database keeps a name from running twice

An index allows one running row for each name. So adding, changing and starting again all have the same rule, and none of the screens has to check it.

### “Start” deletes examples, never a list

Only a new installation gets invented examples, and the database remembers that. Someone who comes from version 1 sees the welcome pages too, and keeps everything.

### The day of the first charge is kept

The next one is always counted from there. Counting from the last one would turn the 31st into the 28th for ever.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK, UNIQUE and foreign keys, so wrong data cannot get in. The store runs one change after another. If one fails, a message says so and the screen shows what is really saved.

### One kit for all screens

`src/kit` has the colours, motion, buttons, sheets, charts, the welcome pages and the settings. It is developed in a project of its own and copied into the app, so this repository works alone. Nothing in the kit knows this app: colours come from `src/brand.ts`. Every pair of text and background colour is tested for a contrast of 4.5 to 1, in the light and the dark theme.

### Motion explains, it does not decorate

A sheet follows the finger, a new row fades in, a bar grows to its value. Movement runs on the UI thread with Reanimated and takes about a quarter of a second. When the phone asks for less motion, there is less motion.

### A backup is a plain file

The settings can save all tables as one JSON file and bring them back. The file names the app and the version of the database. A file of another app or of a newer version is refused before anything is changed, and restoring is one transaction: everything or nothing.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
