# Servo

A web app that helps workshops that make parts for chemical solvent plants keep track of customers, orders and the next replacement due. It works on computers and phones.

**Built so far (week 1):** dashboard, customers, orders and "due this month" pages. All companies and people in the sample data are invented.
**Next:** login, then adding and editing customers and orders.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or newer (the LTS version is fine). Open a terminal in this folder:

```
npm install
npm run db:setup
npm run dev
```

Open http://localhost:3000. Press Ctrl+C in the terminal to stop.

You don't need to install PostgreSQL. A small built-in version keeps its data in the `.data` folder. To start again with fresh sample data, stop the app, delete `.data` and run `npm run db:setup`.

## Open it on your phone

1. Connect the phone and computer to the same Wi-Fi.
2. Run `npm run dev`. It prints a "Network" address, such as `http://192.168.1.5:3000`.
3. Type that address in your phone's browser.

If it doesn't load, allow Node.js through your computer's firewall for private networks. College Wi-Fi often blocks this, so try your phone's hotspot.

## Tables

| Table | What it stores |
|---|---|
| `shops` | Each parts workshop using Servo |
| `users` | The owner and machinists of a shop |
| `customers` | The plant, its contact person, phone and area |
| `parts` | A part made for a customer: name, material and when it will need replacing |
| `orders` | One order for a part: quantity, status, delivery date, price, machinist |

Every table except `shops` has a `shop_id`. Queries always filter by it, and the database refuses to link records from two different shops.

## Where things are

| Folder | What's inside |
|---|---|
| `src/app` | The pages |
| `src/components` | Shared pieces such as the menu and order cards |
| `src/db` | Table design, connection and sample data |
| `src/lib` | Database queries and date helpers |
| `drizzle` | The SQL that creates the tables |
| `tests` | Automatic checks. Run with `npm test` |

## Before real customers use it

There is no login yet, so anyone who can open the site sees the sample shop. Add login (`src/lib/shop.ts` marks the spot) before storing real people's details or putting it online.
