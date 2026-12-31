# LinkVault

A full-stack bookmark and reading-list manager built with **Node.js (ES Modules)**, **Express**, **EJS**, and **PostgreSQL**. Save links with categories, track read/unread status, and delete bookmarks with full database persistence.

## Tech Stack
- **Backend:** Node.js (ES Modules), Express
- **Templating:** EJS (`views/index.ejs`)
- **Database:** PostgreSQL (`pg` Pool with parameterized queries)
- **Styling:** Vanilla CSS (`public/style.css`)
- **Environment:** `dotenv`

## Project Structure
```text
LinkVault/
├── models/
│   └── pool.js          # PostgreSQL connection pool & startup health check
├── public/
│   ├── script.js        # Client-side JavaScript
│   └── style.css        # UI styling
├── routes/
│   └── links.js         # CRUD routes (create, toggle read, delete)
├── views/
│   └── index.ejs        # Main EJS template
├── .env                 # Local environment variables (gitignored)
├── .gitignore
├── package.json
└── server.js            # Express entry point
