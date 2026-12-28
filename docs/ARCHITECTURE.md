# Subscription Trimmer: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  App.tsx            fonts, database and first screen
  src/domain/        reading a statement, finding the rhythm, the yearly cost and the guides: plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/ui/            buttons, fields and cards in the look of the app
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

### The day of the first charge is kept

The next one is always counted from there. Counting from the last one would turn the 31st into the 28th for ever.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK, UNIQUE and foreign keys, so wrong data cannot get in. `useWriteQueue` runs one write after another and keeps a failure for the screen to show.

### The look is part of the app

The files in `src/ui` are small and belong to this app alone. A shared library would tie projects together that have nothing else in common.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
