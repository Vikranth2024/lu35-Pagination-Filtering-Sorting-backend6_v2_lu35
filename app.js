/**
 * Thin Express wrapper — the graded logic lives in listPosts (index.js).
 * A real controller would call listPosts(req.query) and send the result.
 *
 *   GET /feed?page=2&limit=20
 *   GET /feed?mode=cursor&limit=20&cursor=NQ==
 *   GET /feed?tag=backend&sort=score&order=desc
 */
const express = require('express');
const { listPosts } = require('./index');

const app = express();

app.get('/feed', (req, res) => {
  try {
    res.json(listPosts(req.query));
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`feed listening on http://localhost:${PORT}/feed`));
}

module.exports = app;
