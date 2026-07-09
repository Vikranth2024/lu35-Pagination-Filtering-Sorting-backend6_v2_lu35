const api = require('../index');
const { listPosts, resetStore, addPost } = api;

function ids(result) {
  return result.data.map((p) => p.id);
}

describe('Pagination, Filtering & Sorting (Threadbase feed)', () => {
  beforeEach(() => resetStore());

  // Test 1 — Offset pagination returns the correct page via skip and take.
  it('offset pagination pages correctly with skip & take (default newest-first)', () => {
    // default sort is createdAt desc → [6,5,4,3,2,1]
    expect(ids(listPosts({ page: 1, limit: 2 }))).toEqual([6, 5]);
    expect(ids(listPosts({ page: 2, limit: 2 }))).toEqual([4, 3]);
    expect(ids(listPosts({ page: 3, limit: 2 }))).toEqual([2, 1]);
  });

  // Test 2 — Cursor pagination returns stable results across an insert.
  it('cursor pagination stays stable when a new post is inserted', () => {
    const p1 = listPosts({ mode: 'cursor', limit: 2 });
    expect(ids(p1)).toEqual([6, 5]);
    expect(typeof p1.meta.nextCursor).toBe('string');

    addPost({ id: 7, author: 'zoe', tags: ['backend'], score: 99, createdAt: 7 });

    const p2 = listPosts({ mode: 'cursor', limit: 2, cursor: p1.meta.nextCursor });
    // anchored to id 5 → the items after it, unaffected by the insert of id 7
    expect(ids(p2)).toEqual([4, 3]);
    expect(ids(p2)).not.toContain(6);
    expect(ids(p2)).not.toContain(5);
    expect(ids(p2)).not.toContain(7);
  });

  // Test 3 — Filtering by an allowed query param narrows the results.
  it('filters by an allowed field (author / tag) and ignores unknown params', () => {
    const byAuthor = listPosts({ author: 'maya' });
    expect(ids(byAuthor).sort()).toEqual([1, 3, 6]);
    expect(byAuthor.data.every((p) => p.author === 'maya')).toBe(true);

    const byTag = listPosts({ tag: 'backend' });
    expect(ids(byTag).sort()).toEqual([1, 3, 4]);

    // a non-whitelisted filter is ignored → still the full set
    expect(listPosts({ isAdmin: 'true' }).data.length).toBe(6);
  });

  // Test 4 — Sorting respects the field and direction whitelist.
  it('sorts by a whitelisted field in the requested direction', () => {
    // scores: id2=50, id5=40, id3=30, id4=20, id1=10, id6=5
    expect(ids(listPosts({ sort: 'score', order: 'desc' }))[0]).toBe(2);
    expect(ids(listPosts({ sort: 'score', order: 'asc' }))[0]).toBe(6);
  });

  // Test 5 — A non-whitelisted sort field is rejected.
  it('rejects a non-whitelisted sort field with statusCode 400', () => {
    let thrown = null;
    try {
      listPosts({ sort: 'password' });
    } catch (e) {
      thrown = e;
    }
    expect(thrown).not.toBeNull();
    expect(thrown.statusCode).toBe(400);
  });

  // Test 6 — The limit is capped server-side.
  it('caps the limit at 100 regardless of the client value', () => {
    expect(listPosts({ page: 1, limit: 1000000 }).meta.limit).toBe(100);
    expect(listPosts({ page: 1, limit: 3 }).data.length).toBe(3);
  });

  // Test 7 — Offset metadata shape.
  it('returns offset metadata: total, page, limit, pages', () => {
    const off = listPosts({ page: 1, limit: 2 });
    expect(off.meta.total).toBe(6);
    expect(off.meta.pages).toBe(3);
    expect(off.meta.page).toBe(1);
    expect(off.meta.limit).toBe(2);
  });

  // Test 8 — hasMore is false on the last cursor page.
  it('sets hasMore to false when there are no more items after the page', () => {
    const all = listPosts({ mode: 'cursor', limit: 100 }); // more than the store holds
    expect(all.data.length).toBe(6);
    expect(all.meta.hasMore).toBe(false);
  });

  // Test 9 — Filtering composes with pagination: metadata describes the FILTERED set.
  it('paginates the filtered set and reports the filtered total, not the whole table', () => {
    // maya has 3 posts; page 1 of 2 at limit 2
    const r = listPosts({ author: 'maya', page: 1, limit: 2 });
    expect(r.data.length).toBe(2);
    expect(r.meta.total).toBe(3);   // filtered total, not 6
    expect(r.meta.pages).toBe(2);
    expect(r.data.every((p) => p.author === 'maya')).toBe(true);
  });

  // Test 10 — The cursor is an opaque token that decodes back to the last item id.
  it('returns an opaque nextCursor (not the raw id) that decodes to the last item id', () => {
    const p1 = listPosts({ mode: 'cursor', limit: 2 }); // → ids [6,5]
    const lastId = p1.data[p1.data.length - 1].id;       // 5
    expect(p1.meta.nextCursor).not.toBe(String(lastId)); // opaque, not "5"
    expect(api.decodeCursor(p1.meta.nextCursor)).toBe(lastId);
  });
});
