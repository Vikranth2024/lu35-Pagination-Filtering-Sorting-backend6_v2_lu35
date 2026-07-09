/**
 * Pagination, Filtering & Sorting over an in-memory store — REFERENCE SOLUTION.
 *
 * listPosts(query) turns a naive list endpoint into a real one: offset + cursor
 * pagination, whitelisted filtering, and whitelisted sorting. `query` mirrors
 * what an Express controller passes from req.query.
 */

// ── in-memory store ─────────────────────────────────────────────────────────
function seed() {
  return [
    { id: 1, author: 'maya', tags: ['backend'],       score: 10, createdAt: 1 },
    { id: 2, author: 'raj',  tags: ['frontend'],      score: 50, createdAt: 2 },
    { id: 3, author: 'maya', tags: ['backend', 'db'], score: 30, createdAt: 3 },
    { id: 4, author: 'sam',  tags: ['backend'],       score: 20, createdAt: 4 },
    { id: 5, author: 'raj',  tags: ['db'],            score: 40, createdAt: 5 },
    { id: 6, author: 'maya', tags: ['frontend'],      score:  5, createdAt: 6 },
  ];
}
let POSTS = seed();
function resetStore() { POSTS = seed(); }
function addPost(p) { POSTS.push(p); }

// ── whitelists ──────────────────────────────────────────────────────────────
const ALLOWED_FILTERS = ['author', 'tag'];
const SORTABLE = new Set(['createdAt', 'score', 'id']);

// ── opaque cursor helpers ───────────────────────────────────────────────────
function encodeCursor(id) {
  return Buffer.from(String(id)).toString('base64');
}
function decodeCursor(token) {
  return Number(Buffer.from(String(token), 'base64').toString('utf8'));
}

// ── the graded function ─────────────────────────────────────────────────────
function listPosts(query = {}) {
  // 1. cap the page size (never trust the client)
  const limit = Math.min(parseInt(query.limit, 10) || 20, 100);

  // 2. whitelist the sort field + direction; reject anything else
  const sort = query.sort || 'createdAt';
  if (!SORTABLE.has(sort)) {
    const err = new Error(`invalid sort field: ${sort}`);
    err.statusCode = 400;
    throw err;
  }
  const dir = query.order === 'asc' ? 1 : -1; // default: descending (newest first)

  // 3. whitelist the filters; build the set from allowed keys only
  let items = POSTS.slice();
  for (const key of ALLOWED_FILTERS) {
    if (query[key] != null) {
      if (key === 'tag') items = items.filter((p) => p.tags.includes(query[key]));
      else items = items.filter((p) => p[key] === query[key]);
    }
  }

  // stable, total ordering (id breaks ties → cursor pagination stays deterministic)
  items.sort((a, b) => {
    if (a[sort] < b[sort]) return -1 * dir;
    if (a[sort] > b[sort]) return 1 * dir;
    return (a.id - b.id) * dir;
  });

  // 4. paginate — cursor mode if requested, otherwise offset
  if (query.mode === 'cursor' || query.cursor != null) {
    let rest = items;
    if (query.cursor != null) {
      const afterId = decodeCursor(query.cursor);
      const idx = items.findIndex((p) => p.id === afterId); // anchor to identity
      rest = idx >= 0 ? items.slice(idx + 1) : items;
    }
    const slice = rest.slice(0, limit + 1);      // fetch limit + 1 to detect hasMore
    const hasMore = slice.length > limit;
    const data = slice.slice(0, limit);
    const nextCursor = data.length ? encodeCursor(data[data.length - 1].id) : null;
    return { data, meta: { hasMore, nextCursor } };
  }

  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const offset = (page - 1) * limit;
  const data = items.slice(offset, offset + limit);
  return {
    data,
    meta: { total: items.length, page, limit, pages: Math.ceil(items.length / limit) },
  };
}

module.exports = {
  listPosts,
  resetStore,
  addPost,
  encodeCursor,
  decodeCursor,
  ALLOWED_FILTERS,
  SORTABLE,
};
