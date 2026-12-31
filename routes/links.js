// Import Router from Express so we can keep bookmark routes modular.
import { Router } from 'express';

// Import the PostgreSQL connection pool from models/pool.js.
import { pool } from '../models/pool.js';

// Create a router instance to mount in server.js.
const router = Router();

// CREATE: Handle HTML form submission from POST /links to insert a new bookmark.
router.post('/links', async (req, res) => {
  try {
    // Pull form fields sent by express.urlencoded() middleware.
    let { title, url, category } = req.body;

    // Trim extra whitespace so accidental spaces don't break validation.
    title = (title || '').trim();
    url = (url || '').trim();
    category = (category || 'general').trim() || 'general';

    // Reject empty title or URL before touching the database.
    if (!title || !url) {
      return res.status(400).send('Title and URL are required.');
    }

    // Auto-prepend https:// if the user typed a domain like "example.com".
    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }

    // Use $1, $2, $3 parameterized placeholders to prevent SQL injection.
    await pool.query(
      'INSERT INTO links (title, url, category) VALUES ($1, $2, $3)',
      [title, url, category]
    );

    // Redirect back to the home page (PRG pattern: Post/Redirect/Get avoids duplicate inserts on refresh).
    res.redirect('/');
  } catch (err) {
    console.error('Error creating link:', err.message);
    res.status(500).send('Could not save bookmark.');
  }
});

// UPDATE (Toggle Read): Flip is_read between true and false for a specific link ID.
router.post('/links/:id/toggle', async (req, res) => {
  try {
    // Convert :id route param to an integer so Postgres receives a valid ID.
    const id = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).send('Invalid link ID.');
    }

    // NOT is_read toggles the boolean directly in one atomic SQL query.
    await pool.query(
      'UPDATE links SET is_read = NOT is_read WHERE id = $1',
      [id]
    );

    res.redirect('/');
  } catch (err) {
    console.error('Error toggling link:', err.message);
    res.status(500).send('Could not update bookmark.');
  }
});

// DELETE: Remove a bookmark row by ID.
// Note: HTML <form> only supports GET/POST natively, so POST /links/:id/delete is standard without method-override.
router.post('/links/:id/delete', async (req, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).send('Invalid link ID.');
    }

    await pool.query('DELETE FROM links WHERE id = $1', [id]);

    res.redirect('/');
  } catch (err) {
    console.error('Error deleting link:', err.message);
    res.status(500).send('Could not delete bookmark.');
  }
});

// Export as default ES module so server.js can mount it.
export default router;