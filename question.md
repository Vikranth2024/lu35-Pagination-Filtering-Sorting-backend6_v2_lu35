# Pagination, Filtering & Sorting: Turn a "Return Everything" Endpoint Into a Real One

## Story & Problem Statement
Threadbase's home feed is served by one function, `listPosts(query)`, over an in-memory store of posts. Right now it does the naive thing: it **returns the entire store** — unpaginated, unfiltered, unsorted. With six seeded rows in development it looks fine. With a million rows in production it is an outage: the database reads every row, the server serializes hundreds of megabytes, and the client times out.

Your job is to turn `listPosts` into a real list endpoint that scales, stays consistent while data changes, and never lets a client filter or sort by a field you did not allow.

`query` is the object an Express controller hands you from `req.query`, for example `{ page, limit, cursor, mode, sort, order, author, tag }`.

---

## What You Need to Build
All work happens in **`index.js`**, inside `listPosts(query)`. Do not change the store, the whitelists, or the cursor helpers — they are provided. Implement the four FIX markers, in order.

### 1. Cap the page size
`const limit = Math.min(parseInt(query.limit, 10) || 20, 100);` — the `limit` is client input, so a request for `?limit=1000000` must be clamped server-side. Never return more than 100.

### 2. Whitelist the sort (field + direction)
- The sort field defaults to `'createdAt'`. If `query.sort` is present and **not** in `SORTABLE`, throw an `Error` whose `.statusCode` is `400` — a raw sort field spliced into `ORDER BY` is an injection hole.
- Map the direction: `query.order === 'asc' ? 1 : -1` (default **descending**, newest first).
- Sort the results by the chosen field, using `id` as a tiebreaker so the order is **deterministic** (cursor pagination depends on it).

### 3. Whitelist the filters
Start from `POSTS.slice()`. For each key in `ALLOWED_FILTERS` (`author`, `tag`) that is present in `query`, narrow the set — `tag` matches with `tags.includes(...)`, others with strict equality. **Ignore any key not on the list**, so a stray `?isAdmin=true` does nothing.

### 4. Paginate — offset OR cursor
- **Cursor mode** (`query.mode === 'cursor'` **or** a `cursor` is present): find the cursor item by id, take the items **after** it, fetch `limit + 1` to compute `hasMore`, and return
  `{ data, meta: { hasMore, nextCursor } }` (use `encodeCursor(lastId)`).
- **Offset mode** (default): `page = Math.max(1, query.page || 1)`, `offset = (page - 1) * limit`, and return
  `{ data, meta: { total, page, limit, pages } }`.

---

## Rules of the Game
- **Cap the limit** — never trust the client-supplied page size.
- **Whitelist, don't blacklist** — build filters and sorts from the allowed sets only; ignore or reject everything else.
- A bad sort field must **throw with `statusCode = 400`**, never reach the query.
- Cursor pagination **anchors to an item's id**, so it must stay stable when rows are inserted or deleted.
- Return the right **metadata** for each strategy (`total`/`page`/`pages` for offset, `hasMore`/`nextCursor` for cursor).

---

## How to Run & Test
```bash
npm install
npm test      # runs the Jasmine spec against your index.js
npm start     # optional: serves GET /feed on http://localhost:3000
```
Try the endpoint once it runs:
```bash
curl "http://localhost:3000/feed?page=2&limit=2"
curl "http://localhost:3000/feed?tag=backend&sort=score&order=desc"
curl "http://localhost:3000/feed?mode=cursor&limit=2"
curl "http://localhost:3000/feed?sort=password"   # 400 — not whitelisted
```

The tests (`spec/pagination.Spec.js`) verify:
1. **Offset** pagination returns the correct page via skip and take.
2. **Cursor** pagination returns stable results across an insert (no duplicate, no skip).
3. **Filtering** by an allowed query param narrows the results (and unknown params are ignored).
4. **Sorting** respects the field and direction whitelist.
5. A **non-whitelisted sort field** is rejected with `statusCode 400`.
6. The **limit is capped** at 100.
7. **Metadata** is correct for each strategy.

---

## Submission
Implement `listPosts` in `index.js`, then push your work and submit as instructed. Your submission is **auto-evaluated** by running the test suite above against your code — all seven checks must pass.
