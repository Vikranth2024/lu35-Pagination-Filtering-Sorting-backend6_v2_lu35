// Run against the starter by default; against the reference with SOLUTION=1.
const target = process.env.SOLUTION ? '../solution' : '../index';
const api = require(target);
const { listPosts, resetStore, addPost } = api;

function ids(result) {
  return result.data.map((p) => p.id);
}

describe('Pagination, Filtering & Sorting (Threadbase feed)', () => {
  beforeEach(() => resetStore());

  // T1 — Offset pagination returns the correct page via skip and take.
  it('offset pagination pages correctly with skip & take (default newest-first)', () => {
    // default sort is createdAt desc → [6,5,4,3,2,1]
    expect(ids(listPosts({ page: 1, limit: 2 }))).toEqual([6, 5]);
    expect(ids(listPosts({ page: 2, limit: 2 }))).toEqual([4, 3]);
    expect(ids(listPosts({ page: 3, limit: 2 }))).toEqual([2, 1]);
  });

  // T2 — Cursor pagination returns stable results across an insert.
  it('cursor pagination stays stable when a new post is inserted', () => {
    const p1 = listPosts({ mode: 'cursor', limit: 2 });
    expect(ids(p1)).toEqual([6, 5]);
    expect(typeof p1.meta.nextCursor).toBe('string');

    // a brand-new post arrives between page fetches
    addPost({ id: 7, author: 'zoe', tags: ['backend'], score: 99, createdAt: 7 });

    const p2 = listPosts({ mode: 'cursor', limit: 2, cursor: p1.meta.nextCursor });
    // anchored to id 5 → the items after it, unaffected by the insert of id 7
    expect(ids(p2)).toEqual([4, 3]);
    // no duplicate of anything already seen on page 1, and the new post is not pulled in
    expect(ids(p2)).not.toContain(6);
    expect(ids(p2)).not.toContain(5);
    expect(ids(p2)).not.toContain(7);
  });

  // T3 — Filtering by an allowed query param narrows the results.
  it('filters by an allowed field (author / tag) and ignores unknown params', () => {
    const byAuthor = listPosts({ author: 'maya' });
    expect(ids(byAuthor).sort()).toEqual([1, 3, 6]);
    expect(byAuthor.data.every((p) => p.author === 'maya')).toBe(true);

    const byTag = listPosts({ tag: 'backend' });
    expect(ids(byTag).sort()).toEqual([1, 3, 4]);

    // a non-whitelisted filter is ignored → still the full set
    expect(listPosts({ isAdmin: 'true' }).data.length).toBe(6);
  });

  // T4 — Sorting respects the field and direction whitelist.
  it('sorts by a whitelisted field in the requested direction', () => {
    // scores: id2=50, id5=40, id3=30, id4=20, id1=10, id6=5
    expect(ids(listPosts({ sort: 'score', order: 'desc' }))[0]).toBe(2);
    expect(ids(listPosts({ sort: 'score', order: 'asc' }))[0]).toBe(6);
  });

  // T5 — A non-whitelisted sort field is rejected.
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

  // T6 — The limit is capped server-side.
  it('caps the limit at 100 regardless of the client value', () => {
    expect(listPosts({ page: 1, limit: 1000000 }).meta.limit).toBe(100);
    expect(listPosts({ page: 1, limit: 3 }).data.length).toBe(3);
  });

  // T7 — Metadata shape differs by strategy.
  it('returns offset metadata (total/page/pages) and cursor metadata (hasMore/nextCursor)', () => {
    const off = listPosts({ page: 1, limit: 2 });
    expect(off.meta.total).toBe(6);
    expect(off.meta.pages).toBe(3);
    expect(off.meta.page).toBe(1);

    const cur = listPosts({ mode: 'cursor', limit: 2 });
    expect(cur.meta.hasMore).toBe(true);
    expect(typeof cur.meta.nextCursor).toBe('string');
  });
});
