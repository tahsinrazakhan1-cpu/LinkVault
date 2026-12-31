// Load environment variables from .env into process.env before anything else runs.
import 'dotenv/config';

// Import Express to create the web server and handle HTTP routes.
import express from 'express';

// Import path helpers so Windows/Mac/Linux file paths work reliably.
import path from 'path';

// Import fileURLToPath so ES modules (which don't have __dirname) can find the current folder.
import { fileURLToPath } from 'url';

// Import your PostgreSQL pool and connection helper (ES modules require the .js extension).
import { pool, testConnection } from './models/pool.js';

// Import the CRUD router containing POST /links, toggle, and delete handlers.
import linksRouter from './routes/links.js';

// Convert this file's module URL into a normal filesystem path.
const __filename = fileURLToPath(import.meta.url);

// Extract the directory path of server.js (your LinkVault root folder).
const __dirname = path.dirname(__filename);

// Create the Express application instance.
const app = express();

// Read PORT from .env, or fall back to 3000 if not set.
const PORT = process.env.PORT || 3000;

// Tell Express to use EJS as the template engine for rendering .ejs pages.
app.set('view engine', 'ejs');

// Point Express to the views folder (make sure index.ejs is inside views/, not only partials/).
app.set('views', path.join(__dirname, 'views'));

// Parse URL-encoded HTML form data (e.g., <form method="POST">) into req.body.
app.use(express.urlencoded({ extended: true }));

// Parse incoming JSON request bodies (useful if you later add fetch/API calls).
app.use(express.json());

// Serve static files (style.css, script.js, images) from the public/ folder.
app.use(express.static(path.join(__dirname, 'public')));

// Mount the modular bookmark CRUD routes after middleware so req.body is already parsed.
app.use('/', linksRouter);

// Home route: fetches saved links from PostgreSQL and renders views/index.ejs.
app.get('/', async (req, res) => {
  try {
    // Query the links table ordered newest-first using parameterized SQL.
    const result = await pool.query('SELECT * FROM links ORDER BY created_at DESC');

    // Render views/index.ejs and pass the rows array as `links`.
    res.render('index', { links: result.rows });
  } catch (err) {
    // Log the real error in PowerShell for debugging.
    console.error('Error loading links:', err.message);

    // Return a 500 Internal Server Error response to the browser.
    res.status(500).send('Database query failed. Check .env and PostgreSQL.');
  }
});

// Start the server only after verifying PostgreSQL is reachable.
async function startServer() {
  // Test the database connection using models/pool.js.
  await testConnection();

  // Bind the HTTP server to the chosen port.
  app.listen(PORT, () => {
    console.log(`LinkVault server running at http://localhost:${PORT}`);
  });
}

// Execute startup.
startServer();