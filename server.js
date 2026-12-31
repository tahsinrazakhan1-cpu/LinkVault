// 1. IMPORTS & ENVIRONMENT SETUP
import 'dotenv/config'; // Loads variables from .env (PORT, DATABASE_URL) into process.env
import express from 'express'; // Web framework for routing and HTTP handling
import path from 'path'; // Safely builds file paths across Windows/Linux
import { fileURLToPath } from 'url'; // Needed in ES Modules to recreate __dirname
import { pool, testConnection } from './models/pool.js'; // PostgreSQL connection pool
import linksRouter from './routes/links.js'; // Modular CRUD routes (add, toggle, delete)

// 2. PATH & APP INITIALIZATION
const __filename = fileURLToPath(import.meta.url); // Full path to server.js
const __dirname = path.dirname(__filename); // Folder containing server.js
const app = express(); // Create the Express application
const PORT = process.env.PORT || 3000; // Use .env PORT, or default to 3000

// 3. VIEW ENGINE & MIDDLEWARE
app.set('view engine', 'ejs'); // Tell Express to render .ejs templates
app.set('views', path.join(__dirname, 'views')); // Locate the views/ folder
app.use(express.urlencoded({ extended: true })); // Parse HTML <form> submissions into req.body
app.use(express.json()); // Parse JSON request bodies
app.use(express.static(path.join(__dirname, 'public'))); // Serve CSS/JS files from public/

// 4. ROUTES
// Mount POST /links, /links/:id/toggle, and /links/:id/delete AFTER body-parsing middleware
app.use('/', linksRouter);

// Home route: reads all bookmarks from PostgreSQL and renders views/index.ejs
app.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM links ORDER BY created_at DESC');
    res.render('index', { links: result.rows });
  } catch (err) {
    console.error('Error loading links:', err.message);
    res.status(500).send('Database query failed. Check .env and PostgreSQL.');
  }
});

// 5. SERVER STARTUP (LOCAL VS. VERCEL)
async function startServer() {
  await testConnection(); // Verify PostgreSQL is reachable before accepting traffic
  app.listen(PORT, () => {
    console.log(`LinkVault server running at http://localhost:${PORT}`);
  });
}

// Run startServer() ONLY on your local machine (Vercel sets process.env.VERCEL = '1')
if (!process.env.VERCEL) {
  startServer();
}

// Export the Express app so Vercel can run it as a serverless function
export default app;