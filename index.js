/**
 * Pagination, Filtering & Sorting — Threadbase feed (STARTER).
 *
 * ⚠️  `listPosts` currently returns the ENTIRE store, unpaginated, unfiltered,
 * unsorted — the "return everything" time bomb. In development with six rows it
 * looks fine; with a million rows it is an outage.
 *
 * Your job: turn `listPosts(query)` into a real list endpoint. `query` is the
 * object an Express controller would hand you from `req.query`, e.g.
 * { page, limit, cursor, mode, sort, order, author, tag }.
 *
 * Implement FOUR things, in this order:
 *
 *   1. CAP the page size          — limit = min(query.limit || 20, 100)
 *   2. WHITELIST the sort         — only SORTABLE fields; else throw 400.
 *                                   Map order to asc/desc; default descending.
 *   3. WHITELIST the filters      — build the filtered set from ALLOWED_FILTERS
 *                                   keys only; ignore everything else.
 *   4. PAGINATE                   — cursor mode (query.mode==='cursor' or a
 *                                   cursor is present) returns { hasMore, nextCursor };
 *                                   otherwise offset mode returns { total, page, limit, pages }.
 *
 * ── WHAT THE TESTS CHECK ──────────────────────────────────────────────────
 *   T1  Offset pagination returns the correct page via skip and take.
 *   T2  Cursor pagination returns stable results across an insert (no dup/skip).
 *   T3  Filtering by an allowed query param narrows the results.
 *   T4  Sorting respects the field and direction whitelist.
 *   T5  A non-whitelisted sort field is rejected (throws, statusCode 400).
 *   T6  The limit is capped server-side at 100.
 *   T7  Metadata: offset returns total/page/pages; cursor returns hasMore/nextCursor.
 *
 * Fix the FIX markers below. Edit ONLY the sections marked FIX.
 */

// ── in-memory store (do not change) ─────────────────────────────────────────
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

// ── whitelists (do not change) ──────────────────────────────────────────────
const ALLOWED_FILTERS = ['author', 'tag'];
const SORTABLE = new Set(['createdAt', 'score', 'id']);

// ── opaque cursor helpers (do not change) ───────────────────────────────────
function encodeCursor(id) {
  return Buffer.from(String(id)).toString('base64');
}
function decodeCursor(token) {
  return Number(Buffer.from(String(token), 'base64').toString('utf8'));
}

// ── the function you implement ──────────────────────────────────────────────
function listPosts(query = {}) {
  // FIX 1: cap the page size. limit = Math.min(parseInt(query.limit) || 20, 100).

  // FIX 2: whitelist the sort field. If query.sort is set and NOT in SORTABLE,
  //        throw an Error whose .statusCode is 400. Otherwise default to
  //        'createdAt'. Map query.order to a direction (asc → 1, else -1).

  // FIX 3: whitelist the filters. Start from POSTS.slice(); for each key in
  //        ALLOWED_FILTERS present in query, narrow the set (tag → tags.includes,
  //        others → strict equality). Ignore any key not on the list.

  //        Then SORT the filtered set by the chosen field + direction, using id
  //        as a tiebreaker so the order is deterministic.

  // FIX 4: paginate.
  //        - cursor mode (query.mode === 'cursor' OR query.cursor != null):
  //            find the cursor item by id, take the items AFTER it, fetch
  //            limit + 1 to compute hasMore, return { data, meta:{ hasMore, nextCursor } }.
  //        - offset mode: page = max(1, query.page||1); offset = (page-1)*limit;
  //            return { data, meta:{ total, page, limit, pages } }.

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
