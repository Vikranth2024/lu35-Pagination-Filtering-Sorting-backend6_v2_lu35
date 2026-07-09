# feed-pagination - Pagination, Filtering & Sorting (Starter)

A list endpoint over an in-memory store of posts. Right now `listPosts(query)` in
`index.js` returns the **whole store** - your job is to make it a real paginated,
filterable, sortable endpoint.

## Quick Start
```bash
npm install
npm test     # Jasmine spec runs against your index.js
npm start    # optional: GET /feed on http://localhost:3000
```

## Your Task (see question.md for the full brief)
Implement `listPosts(query)` in `index.js`, in this order:
1. **Cap** the limit at 100 (`Math.min(query.limit || 20, 100)`).
2. **Whitelist the sort**: only `SORTABLE` fields; else throw with `statusCode 400`. Map `order` to asc/desc (default desc); sort with `id` as a tiebreaker.
3. **Whitelist the filters**: build the set from `ALLOWED_FILTERS` keys only; ignore the rest.
4. **Paginate**: cursor mode -> `{ hasMore, nextCursor }`; offset mode -> `{ total, page, limit, pages }`.

## Rules
- Never trust the client `limit` - always cap it server-side.
- Build filters and sorts from whitelists; a bad sort field throws a `400`.
- Cursor pagination anchors to an item's id, so it stays stable across inserts.
- Return the right metadata for each strategy.

## What's Provided (don't change)
- The seeded in-memory store and `resetStore` / `addPost` helpers.
- The `ALLOWED_FILTERS` and `SORTABLE` whitelists.
- The opaque `encodeCursor` / `decodeCursor` helpers.
- `app.js` - a thin Express wrapper that calls your `listPosts`.
