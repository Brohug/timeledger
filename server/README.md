# TimeLedger

TimeLedger is a backend API for time tracking and invoice reporting. It supports users, clients, projects, tasks, time entries, invoice summaries, and CSV export.

## Tech Stack

- Node.js
- Express
- MySQL 8
- JWT
- bcrypt
- Zod
- json2csv

## Features

- Register and login
- JWT-protected routes
- Clients CRUD
- Projects CRUD
- Tasks CRUD
- Time Entries CRUD
- Invoice summary reporting
- CSV export
- Cascade delete relationships in MySQL

## Project Structure

```text
server/
  src/
    config/
    middleware/
    routes/
    schemas/
    app.js
    server.js
  .env
  .gitignore
  package.json
  README.md