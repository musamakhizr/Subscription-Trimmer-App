# Subscription Trimmer: requirements

Version 2.0, 28 December 2026

## 1. Purpose

**Problem.** Small monthly charges are easy to start and easy to forget. Nobody sees the yearly sum, and cancelling is hidden deep in some menu.

**Users.** Everyone with streaming, apps, a gym or other charges that come back.

**Goal.** See the yearly cost, find what is not used, and know the steps and the last day to cancel.

## 2. User stories

- As a customer I paste lines of my bank statement and see what comes back every month.
- As a saver I see how much the unused ones cost in a year.
- As a busy person I get the steps to cancel, and the day before which I must do it.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Find charges that come back in copied lines of a bank statement. | The example has nine payments, and two of them come back. Shopping and petrol are not in the result. | Unit test and browser check |
| FR-2 | Read common forms of lines. | Four ways to write a date, columns with comma, tab, semicolon, line or spaces, “1,100.00”, Rs and PKR, and a balance at the end. | Unit test |
| FR-3 | Add a found charge with one tap. | It is in the list with price, rhythm and the next day, and leaves the result. | Browser check |
| FR-4 | Show the cost in a month and in a year. | Weekly and yearly prices are converted. | Unit test and browser check |
| FR-5 | Mark what was not used for 30 days, and show what it costs in a year. | They stand first and say “Not used”. “I used it today” removes the mark, and Undo brings it back. | Unit test and browser check |
| FR-6 | Show the next charge. | The 31st becomes the last day of a short month and comes back afterwards. | Unit test and browser check |
| FR-7 | Give the steps to cancel. | Netflix, Spotify, YouTube Premium, Google Play and Apple have their own steps and link. All others get general advice and no link. | Unit test and browser check |
| FR-8 | Mark as cancelled, with Undo, and keep a list with the savings. | The sum goes down at once. “Start again” brings it back. | Browser check |
| FR-9 | Never list a running subscription twice. | “netflix” is refused when “Netflix” is there, also when a name is changed. | Browser check |
| FR-10 | Show what the money is for. | Each category has its cost in a month. A category is guessed from the name and can be changed. | Unit test and browser check |
| FR-11 | Show the charges of a year in a calendar, and the sum of the next 30 days. | A day without a charge says so. | Unit test and browser check |
| FR-12 | Show what each of the next six months will cost. | The month of a yearly charge stands out. | Unit test |
| FR-13 | Count what was saved since cancelling. | Rs 600 a month, cancelled 130 days ago, has saved four charges: Rs 2,400. | Unit test and browser check |
| FR-14 | Change or remove a subscription, and search the list. | Undo brings a removed one back. | Browser check |
| FR-15 | Welcome a new person, who starts empty or with examples. | Every empty page says what to do. “Start” never deletes the list of someone who used version 1. | Browser check for a new installation, script with an old database |
| FR-16 | Save, delete and restore all data. | After deleting and restoring, the sums are the same. A backup of another app is refused. | Unit test and browser check |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- A rhythm is a gap of 6 to 8 days (week, at least 3 payments), 26 to 35 days (month) or 355 to 375 days (year).
- Two payments must have the same amount. From three on, the highest may be 1.5 times the lowest, because prices go up.
- A charge that is missing at the end of the statement has stopped and is left out.
- Money that came in (credit, refund, salary, deposit) is not a cost.
- The app cancels nothing by itself. It shows the way.

## 5. Data

| Table | Content |
|---|---|
| subscriptions | id, name (one running row for each name), price, cycle, category, charged_on, last_used, cancelled_on |
| examples | one row after a new installation, while the examples may still be there |

The welcome pages offer six invented examples to look around. “Start” removes them. Whoever comes from version 1 keeps everything and gets no new examples.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. Only the pages of the services need it. |
| Data | The data stays on the phone. The app sends nothing anywhere by itself. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a message says so. |
| Backup | All data can be saved as a file, deleted, and restored. A wrong file changes nothing. |
| Light and dark | Follows the phone, or the choice in the settings. Text has a contrast of at least 4.5 to 1 in both. |
| Motion | Short, and less of it when the phone asks for less motion. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. Amounts in rupees. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 2

- A connection to a bank
- Reading PDF files
- Notices before a charge
- Cancelling for the person

## 8. Known limits

- “Used” is what the person says. The phone does not let an app see how often other apps are opened.
- The steps of the five services were read on 27 December 2026. Companies change their pages.
- A line such as “Gym 82,950.00” without spaces can mean 82,950 or 950. The app takes the larger one.
- Savings use the last known price. A later price change is not in them.
- The backup is a file that the person saves. Nothing is copied to a server automatically.
