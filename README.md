# Servo

A web app that helps workshops that make parts for chemical solvent plants keep track of customers, orders and the next replacement due. It works on computers and phones.

**Built so far:** sign-up, login and logout, plus dashboard, customers, orders and "due this month" pages. All companies and people in the sample data are invented.
**Next:** adding and editing customers and orders.

See [PROGRESS.md](PROGRESS.md) for what was done each day, and [Issues](https://github.com/Navaneeth1324/servo-app/issues) for the daily tasks.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or newer (the LTS version is fine). Open a terminal in this folder:

```
npm install
npm run db:setup
npm run dev
```

Open http://localhost:3000. Create an account, or use the demo login that `npm run db:setup` prints to see the sample data. To choose your own demo password, put `DEMO_PASSWORD=...` in a file called `.env` and run `npm run db:setup` again. Press Ctrl+C in the terminal to stop.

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
| `sessions` | One row per logged-in browser |
| `login_failures` | Recent wrong passwords, to slow down guessing |

Every workshop record has a `shop_id`. Queries always filter by it, and the database refuses to link records from two different shops.

## Where things are

| Folder | What's inside |
|---|---|
| `src/app` | The pages |
| `src/components` | Shared pieces such as the menu and order cards |
| `src/db` | Table design, connection and sample data |
| `src/lib` | Login, database queries and date helpers |
| `drizzle` | The SQL that creates the tables |
| `tests` | Automatic checks. Run with `npm test` |

## How login works

- Passwords are stored as scrypt hashes with a random salt, never as text.
- Logging in puts a random secret in an HTTP-only cookie. The database keeps only its SHA-256 hash.
- Every private page asks `getCurrentShop()` who is logged in and loads only that workshop's data.
- Ten wrong passwords pause that email for 15 minutes.

## Before real customers use it

There is no password reset or email check yet. The sample data and demo login are never added when `DATABASE_URL` is set.
