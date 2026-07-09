/**
 * Pagination, Filtering & Sorting over an in-memory store.
 *
 * The store below is your "database" for this exercise — a plain array that
 * lives in memory. DO NOT MOVE IT OUT OF THIS FILE.
 *
 * `listPosts(query)` currently returns the ENTIRE store, unpaginated,
 * unfiltered, unsorted — the "return everything" time bomb. In development with
 * six rows it looks fine; with a million rows it is an outage.
 *
 * `query` is the object an Express controller would hand you from `req.query`,
 * for example { page, limit, cursor, mode, sort, order, author, tag }.
 *
 * You will implement listPosts in FOUR steps, in order:
 *   1. CAP the page size          — limit = min(query.limit || 20, 100)
 *   2. WHITELIST the sort         — only SORTABLE fields; else throw 400.
 *   3. WHITELIST the filters      — build the set from ALLOWED_FILTERS keys only.
 *   4. PAGINATE                   — cursor mode → { hasMore, nextCursor };
 *                                   offset mode → { total, page, limit, pages }.
 */

// ── THE STORE ── (in-memory; resets every run). DO NOT MODIFY.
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

// ── WHITELISTS ── DO NOT MODIFY.
const ALLOWED_FILTERS = ['author', 'tag'];
const SORTABLE = new Set(['createdAt', 'score', 'id']);

// ── OPAQUE CURSOR HELPERS ── DO NOT MODIFY.
function encodeCursor(id) {
  return Buffer.from(String(id)).toString('base64');
}
function decodeCursor(token) {
  return Number(Buffer.from(String(token), 'base64').toString('utf8'));
}

/**
 * The function you implement.
 * @param {object} query - e.g. { page, limit, cursor, mode, sort, order, author, tag }
 * @returns {{ data: object[], meta: object }}
 */
function listPosts(query = {}) {
  // TODO 1: cap the page size.
  //         const limit = Math.min(parseInt(query.limit, 10) || 20, 100);

  // TODO 2: whitelist the sort field + direction.
  //         const sort = query.sort || 'createdAt';
  //         if (query.sort is set and NOT in SORTABLE) → throw an Error whose
  //         .statusCode is 400.
  //         const dir = query.order === 'asc' ? 1 : -1;   // default descending

  // TODO 3: whitelist the filters.
  //         Start from POSTS.slice(); for each key in ALLOWED_FILTERS present in
  //         query, narrow the set (tag → tags.includes, else strict equality).
  //         Ignore any key not on the list. Then SORT by the chosen field + dir,
  //         with id as a tiebreaker (so the order is deterministic).

  // TODO 4: paginate.
  //   - cursor mode (query.mode === 'cursor' OR query.cursor != null):
  //       find the cursor item by id, take the items AFTER it, fetch limit + 1
  //       to compute hasMore, and return
  //       { data, meta: { hasMore, nextCursor: encodeCursor(lastId) } }.
  //   - offset mode: page = Math.max(1, query.page || 1); offset = (page-1)*limit;
  //       return { data, meta: { total, page, limit, pages } }.

  // Placeholder "return everything" — replace this with the real implementation.
  return { data: POSTS.slice(), meta: {} };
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
