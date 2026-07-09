# Node.js Express: Pagination, Filtering & Sorting

## Problem Statement

You are building the feed endpoint for **Threadbase**, a developer discussion platform. Right now `listPosts(query)` returns the **entire store** — unpaginated, unfiltered, unsorted. With six seeded posts this looks fine. With a million posts it is an outage.

Your task is to turn `listPosts` into a real list endpoint that supports **offset and cursor pagination**, **whitelisted filtering**, and **whitelisted sorting** — all driven safely from a query object that mirrors `req.query`.

---

## Files to Edit

* `index.js`: **This is the only file you need to modify.** It contains the in-memory store, the whitelists, cursor helpers, and the `listPosts` function with TODO markers.

---

## Tasks

1. **Cap the page size**
   * `const limit = Math.min(parseInt(query.limit, 10) || 20, 100);`
   * A client asking for `?limit=1000000` must be clamped to 100 server-side.

2. **Whitelist the sort field + direction**
   * Default sort: `'createdAt'`.
   * If `query.sort` is set and **not** in `SORTABLE`, throw an `Error` whose `.statusCode` is `400`.
   * Map direction: `query.order === 'asc' ? 1 : -1` (default **descending**, newest first).
   * Sort the results by the chosen field, using `id` as a tiebreaker so the order is deterministic.

3. **Whitelist the filters**
   * Start from `POSTS.slice()`.
   * For each key in `ALLOWED_FILTERS` present in `query`, narrow the set:
     - `tag` → `p.tags.includes(query.tag)`
     - others → strict equality: `p[key] === query[key]`
   * **Ignore** any key not on the list (e.g. `?isAdmin=true` does nothing).

4. **Paginate — offset OR cursor**
   * **Cursor mode** (when `query.mode === 'cursor'` or `query.cursor` is present):
     - Find the cursor item by id; take items **after** it.
     - Fetch `limit + 1` to compute `hasMore`.
     - Return `{ data, meta: { hasMore, nextCursor } }` using `encodeCursor(lastId)`.
   * **Offset mode** (default):
     - `page = Math.max(1, parseInt(query.page, 10) || 1)`
     - `offset = (page - 1) * limit`
     - Return `{ data, meta: { total, page, limit, pages } }`.

---

## Input Example

```javascript
// Offset mode
listPosts({ page: 2, limit: 2 })
// → { data: [post4, post3], meta: { total: 6, page: 2, limit: 2, pages: 3 } }

// Cursor mode
listPosts({ mode: 'cursor', limit: 2 })
// → { data: [post6, post5], meta: { hasMore: true, nextCursor: 'NQ==' } }

// Filtered + sorted
listPosts({ author: 'maya', sort: 'score', order: 'desc' })
// → only maya's posts, sorted by score descending

// Bad sort field
listPosts({ sort: 'password' })
// → throws Error with statusCode 400
```

## Expected Output Example

```javascript
// Offset
{ data: [{id:4,...},{id:3,...}], meta: { total: 6, page: 2, limit: 2, pages: 3 } }

// Cursor
{ data: [{id:6,...},{id:5,...}], meta: { hasMore: true, nextCursor: 'NQ==' } }

// Cursor, last page
{ data: [{id:2,...},{id:1,...}], meta: { hasMore: false, nextCursor: 'MQ==' } }
```

---

## Test Cases and Marks Distribution

*(10 tests × 1 mark = 10 marks)*

1. **Offset paging:** page 1/2/3 at limit 2 returns the correct slice each time.
2. **Cursor stability:** load page 1, insert a new post, load page 2 via cursor — no duplicate, no skip.
3. **Filter whitelist:** `author` and `tag` narrow results; unknown params (`isAdmin`) are ignored.
4. **Sort whitelist:** sorting by `score` in both `asc` and `desc` works correctly.
5. **Bad sort → 400:** a non-whitelisted sort field throws with `statusCode 400`.
6. **Limit cap:** `?limit=1000000` is clamped to 100.
7. **Offset metadata:** response includes `total`, `page`, `limit`, `pages`.
8. **hasMore false:** on the last cursor page, `hasMore` is `false`.
9. **Filter + paginate compose:** the filtered total is reported (e.g. maya's 3, not all 6).
10. **Opaque cursor:** `nextCursor` is base64 (not the raw id) and decodes to the last item's id.

> These map to five LU behaviours: **offset paging correct** · **cursor stable across inserts** · **filters whitelisted** · **sort whitelisted + rejection** · **metadata returned correctly**.

---

## Success Tips

* **Cap the limit first.** Everything else depends on a sane page size.
* **The sort whitelist protects you.** Never splice a raw `sort` param into a query — it's an injection hole for identifiers.
* **Cursor anchors to identity, not position.** `WHERE id > cursor`, not `OFFSET N`. That's why inserts don't break it.
* **Fetch `limit + 1` for `hasMore`.** If you asked for 20 and got 21, there's a next page — slice off the extra before returning.
* **Use `id` as a tiebreaker when sorting.** Without it, ties in `createdAt` or `score` make the order non-deterministic, and cursor pagination breaks.
* **Filter first, then paginate.** The metadata (`total`, `pages`, `nextCursor`) must describe the **filtered** set, not the whole table.

---

## How to Test Your Solution

1. Open the terminal.
2. Run `npm test`.
3. Read the output. All 10 tests fail initially — use the feedback to complete `index.js`.
