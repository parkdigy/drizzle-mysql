import { drizzleMySql, int, mysqlTable, varchar } from '../src';

const users = mysqlTable('users', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
  nickname: varchar('nickname', { length: 50 }),
});
const db = drizzleMySql({ url: '', schema: { users }, getTimestamp: () => new Date() });
const u = db.a.users('u');

afterAll(() => db.close());

test('여러 테이블의 별칭을 한 번에 만들고 별칭 이름으로 구조 분해한다', () => {
  const posts = mysqlTable('posts', { userId: int('user_id'), title: varchar('title', { length: 100 }) });
  const logs = mysqlTable('logs', { ownerId: int('owner_id') });
  const localDb = drizzleMySql({ url: '', schema: { users, posts, logs } });
  const { u, p, l, l2 } = localDb.a({ users: 'u', posts: 'p', logs: ['l', 'l2'] });
  const query = localDb.select(u, { id: u.id, title: p.title })
    .innerJoin(p, localDb.eq(u.id, p.userId))
    .innerJoin(l, localDb.eq(u.id, l.ownerId))
    .where(localDb.eq(u.id, 7));
  expect(query.toSQL()).toEqual({
    sql: 'select `u`.`id`, `p`.`title` from `users` `u` inner join `posts` `p` on `u`.`id` = `p`.`user_id` inner join `logs` `l` on `u`.`id` = `l`.`owner_id` where `u`.`id` = ?',
    params: [7],
  });
  expect(localDb.select(localDb.a.users(), ['id']).toSQL().sql).toBe('select `id` from `users` `u`');
  expect(localDb.select(localDb.a.users('author'), ['id']).toSQL().sql).toBe('select `id` from `users` `author`');
  expect(localDb.select(l2, ['ownerId']).toSQL().sql).toBe('select `owner_id` from `logs` `l2`');
  expect(localDb.a({})).toEqual({});
  expect(() => localDb.a({ users: 'u', posts: 'u' })).toThrow('a: duplicate alias "u".');
  expect(() => localDb.a({ missing: 'm' } as never)).toThrow('a: unknown table "missing".');
  expect(() => localDb.a({ users: 1 } as never)).toThrow('a: expected a string alias for table "users".');
  if (false) {
    const userAlias: 'u' = u.id._.tableName;
    const postAlias: 'p' = p.title._.tableName;
    const logAlias: 'l' = l.ownerId._.tableName;
    const secondLogAlias: 'l2' = l2.ownerId._.tableName;
    void [userAlias, postAlias, logAlias, secondLogAlias];
    const invalidTables = { users: 'u', missing: 'm' };
    // @ts-expect-error 연결에 등록되지 않은 테이블은 지정할 수 없다.
    localDb.a(invalidTables);
    // @ts-expect-error 별칭은 문자열이어야 한다.
    localDb.a({ users: undefined });
    // @ts-expect-error 다른 테이블의 컬럼은 별칭 테이블에 포함되지 않는다.
    void u.title;
  }
  void localDb.close();
});

test('selectCount는 서브쿼리와 UNION 결과를 집계한다', () => {
  const source = db.query(users).select(['id']).where(q => q.gt({ id: 2 })).as('b');
  const result = db.selectCount(source, 'total').where(q => q.lt({ id: 7 }));
  expect(result.toSQL()).toEqual({ sql: 'select count(*) as `total` from (select `id` from `users` where `users`.`id` > ?) `b` where `b`.`id` < ?', params: [2, 7] });
  expect(db.selectCount(source).toSQL().params).toEqual([2]);
  const other = db.select(users, ['id']).where(q => q.lt({ id: 4 }));
  const combined = db.select(users, ['id']).where(q => q.gt({ id: 8 })).union(other).as('combined');
  const nested = db.select(combined, ['id']).as('nested');
  expect(db.selectCount(nested).toSQL().params).toEqual([8, 4]);
  if (false) {
    const row: { total: number } = {} as Awaited<typeof result>[number];
    // @ts-expect-error 결과 키는 지정한 이름만 사용한다
    ({} as Awaited<typeof result>[number]).cnt;
    // @ts-expect-error 서브쿼리가 선택하지 않은 컬럼은 조건에 쓸 수 없다
    db.selectCount(source).where(q => q.eq({ missing: 1 }));
    void row;
  }
});

test('selectCount는 테이블과 별칭에서 조건을 적용한 행 개수 쿼리를 만든다', () => {
  const query = db.query(users);
  const byTable = query.selectCount().where((q) => q.gt({ id: 1 }));
  const byAlias = db.selectCount(u).where((q) => {
    const table: typeof u = q.t;
    expect(table).toBe(u);
    return q.gt({ id: 1 });
  });
  expect(query.selectCount(undefined).toSQL()).toEqual(query.selectCount().toSQL());
  expect(db.selectCount(u, undefined).toSQL()).toEqual(db.selectCount(u).toSQL());
  expect(query.selectCount().toSQL()).toEqual({ sql: 'select count(*) as `cnt` from `users`', params: [] });
  expect(byTable.toSQL()).toEqual({
    sql: 'select count(*) as `cnt` from `users` where `users`.`id` > ?',
    params: [1],
  });
  expect(byAlias.toSQL()).toEqual({
    sql: 'select count(*) as `cnt` from `users` `u` where `u`.`id` > ?',
    params: [1],
  });
  expect(db.selectCount('users').where((q) => q.gt({ id: 1 })).toSQL()).toEqual(byTable.toSQL());
  if (false) {
    const row: { cnt: number } = {} as Awaited<typeof byAlias>[number];
    // @ts-expect-error 집계 컬럼의 결과는 숫자다
    const invalid: Awaited<typeof byTable>[number] = { cnt: '1' };
    // @ts-expect-error 등록되지 않은 테이블 이름은 허용하지 않는다
    db.selectCount('missing');
    // @ts-expect-error 별칭 테이블에 없는 컬럼은 허용하지 않는다
    db.selectCount(u).where((q) => q.gt({ missing: 1 }));
    void [row, invalid];
  }
  expect(() => db.selectCount('missing' as 'users')).toThrow('selectCount: unknown table "missing".');
});

test('selectCount는 지정한 이름을 SQL 별칭과 결과 키로 사용한다', () => {
  const named = db.query(users).selectCount('count_val');
  const aliased = db.selectCount(u, 'count_val').where((q) => q.gt({ id: 1 }));
  expect(named.toSQL()).toEqual({ sql: 'select count(*) as `count_val` from `users`', params: [] });
  expect(aliased.toSQL()).toEqual({
    sql: 'select count(*) as `count_val` from `users` `u` where `u`.`id` > ?',
    params: [1],
  });
  expect(db.selectCount('users', 'count_val').toSQL()).toEqual(named.toSQL());
  const source = named.as('totals');
  expect(db.select(source, ['count_val']).toSQL().sql).toBe(
    'select `count_val` from (select count(*) as `count_val` from `users`) `totals`'
  );

  if (false) {
    const byTable: { count_val: number } = {} as Awaited<typeof named>[number];
    const byAlias: { count_val: number } = {} as Awaited<typeof aliased>[number];
    // @ts-expect-error 이름을 지정하면 결과에 기본 키 cnt는 포함되지 않는다
    ({} as Awaited<typeof aliased>[number]).cnt;
    const optionalName = Math.random() > 0.5 ? 'count_val' as const : undefined;
    const optional = db.selectCount(u, optionalName);
    type OptionalRow = Awaited<typeof optional>[number];
    const defaultRow: OptionalRow = { cnt: 1 };
    const namedRow: OptionalRow = { count_val: 1 };
    // @ts-expect-error 선택 가능한 두 별칭 외의 키는 허용하지 않는다
    const invalid: OptionalRow = { total: 1 };
    void [byTable, byAlias, defaultRow, namedRow, invalid];
  }
});

test('서브쿼리 표현식을 다른 결과 키로 선택하면 새 별칭과 디코더를 유지한다', () => {
  const source = db
    .select(u, { id: u.id, sales_amount: db.sqlNumber`sum(${u.id})` })
    .groupBy(u.id)
    .as('l');
  const query = db.select(source, {
    id: source.id,
    sales_amount_reward: source.sales_amount,
    sales_amount_no_reward: db.sqlNumber(0),
  });
  expect(query.toSQL().sql).toContain('`l`.`sales_amount` as `sales_amount_reward`');
  expect(query.toSQL().params).toEqual([0]);
  const selected = (query as unknown as {
    getSelectedFields(): { sales_amount_reward: { sql: { decoder: { mapFromDriverValue(value: string): number } } } };
  }).getSelectedFields();
  expect(selected.sales_amount_reward.sql.decoder.mapFromDriverValue('23')).toBe(23);

  const nested = query.as('next');
  expect(db.select(nested, { amount: nested.sales_amount_reward }).toSQL().sql).toContain(
    '`next`.`sales_amount_reward` as `amount`'
  );
  expect(db.select(source, { sales_amount: source.sales_amount }).toSQL().sql).not.toContain('as `sales_amount` as');
});

test('상관 서브쿼리에서 바깥 SELECT의 테이블 별칭을 유지한다', () => {
  const expression = db.sqlString`select name from users where id = ${u.id} and name = ${'Ada'} limit 1`;
  const result = db.select(u, [db.col(u, 'id', 'name'), { val: expression }]);
  expect(result.toSQL()).toEqual({
    sql: 'select `id`, `name`, (select name from users where id = `u`.`id` and name = ? limit 1) as `val` from `users` `u`',
    params: ['Ada'],
  });
  expect(db.select(u, { val: expression.as('val') }).toSQL().sql).toContain(
    '(select name from users where id = `u`.`id` and name = ? limit 1) as `val`'
  );
  const wrapped = db.sql`(select name from users where id = ${u.id})`;
  expect(db.select(u, { val: wrapped }).toSQL().sql).toBe(
    'select (select name from users where id = `u`.`id`) as `val` from `users` `u`'
  );
  const inline = db.sql`select name from users where id = ${u.id} and name = ${"O'Brien"} limit 1`.inlineParams();
  const decoder = jest.fn(String);
  const decoded = db.select(u, { val: inline.mapWith(decoder).as('val') });
  expect(decoded.toSQL()).toEqual({
    sql: "select (select name from users where id = `u`.`id` and name = 'O''Brien' limit 1) as `val` from `users` `u`",
    params: [],
  });
  const selected = (decoded as unknown as {
    getSelectedFields(): { val: { sql: { decoder: { mapFromDriverValue(value: unknown): unknown } } } };
  }).getSelectedFields();
  expect(selected.val.sql.decoder.mapFromDriverValue(42)).toBe('42');
  expect(decoder).toHaveBeenCalledWith(42);
});

test('연결 select는 테이블명과 alias에서 기존 선택 및 빌더 동작을 유지한다', () => {
  expect(db.select('users').toSQL()).toEqual(db.query(users).select().toSQL());
  expect(db.select(u).toSQL()).toEqual(db.query(users).select(u).toSQL());
  expect(db.select('users', ['id', 'name as label']).toSQL()).toEqual(
    db.query(users).select(['id', 'name as label']).toSQL()
  );

  const mapped = db.select(u, { label: 'name' }).where((q) => q.eq({ id: 1 })).orderBy((q) => q.desc('id'));
  expect(mapped.toSQL()).toEqual(
    db.query(users).select(u, { label: 'name' }).where((q) => q.eq({ id: 1 })).orderBy((q) => q.desc('id')).toSQL()
  );

  const callback = db.select(u, (q) => [q.col('id'), { label: q.t.name }] as const);
  expect(callback.toSQL()).toEqual(
    db.query(users).select(u, (q) => [q.col('id'), { label: q.t.name }] as const).toSQL()
  );
  expect(db.select('users', []).toSQL()).toEqual(db.query(users).select([]).toSQL());

  type Row = Awaited<typeof callback>[number];
  const row: Row = { id: 1, label: 'Ada' };
  if (false) {
    // @ts-expect-error 등록되지 않은 테이블명
    db.select('missing');
    // @ts-expect-error 존재하지 않는 컬럼
    db.select('users', ['missing']);
    // @ts-expect-error alias의 존재하지 않는 컬럼
    db.select(u, { label: 'missing' });
    // @ts-expect-error 선택 결과의 id는 숫자 타입을 유지한다
    const invalid: Row = { id: 'wrong', label: 'Ada' };
    void invalid;
  }
  void row;
});

test('혼합 선택에서 컬럼 객체의 데이터 타입과 null 허용을 유지한다', () => {
  const direct = db.select(u, db.col(u));
  const named = db.select('users', db.col(users, 'id'));
  const mixed = db.select(u, { id: u.id, label: 'name', total: db.sqlNumber(1) });

  if (false) {
    const directRow: { id: number; name: string; nickname: string | null } = {} as Awaited<typeof direct>[number];
    const namedRow: { id: number } = {} as Awaited<typeof named>[number];
    const mixedRow: { id: number; label: string; total: number } = {} as Awaited<typeof mixed>[number];
    // @ts-expect-error 컬럼 객체의 원래 데이터 타입을 유지한다
    const invalid: Awaited<typeof mixed>[number] = { id: 'wrong', label: 'Ada', total: 1 };
    void [directRow, namedRow, mixedRow, invalid];
  }
});

test('선택 배열 항목으로 혼합 선택 객체와 서브쿼리를 선택한다', () => {
  const oneRowBuilder = db.select('users', ['id']).where((q) => q.lt({ id: 1 })).limit(1);
  const selected = db.query(users).select([{ id: oneRowBuilder }]);
  const distinct = db.query(users).selectDistinct([{ id: oneRowBuilder }]);
  type Row = Awaited<typeof selected>[number];
  const row: Row = { id: 1 };

  expect(selected.toSQL().sql).toContain(
    'select (select `id` from `users` where `users`.`id` < ? limit ?) as `id` from `users`',
  );
  expect(selected.toSQL().params).toEqual([1, 1]);
  expect(distinct.toSQL().sql).toContain('select distinct (select `id`');
  if (false) {
    // @ts-expect-error query builder 선택 필드는 결과 데이터 타입을 유지한다.
    const invalid: Row = { id: 'wrong' };
    void invalid;
  }
  void row;
});

test('alias 선택 배열에서 문자열 컬럼과 query builder 선택 객체를 함께 사용한다', () => {
  const alias = db.a.users('ac2');
  const appInfoBuilder = db.query(users)
    .select({ app_info: db.sql<string>`'info'` })
    .where((q) => q.and({ eq: { id: alias.id } }));
  const selected = db.query(users).select(alias, ['id', 'name', { app_info: appInfoBuilder }]);
  const sql = selected.toSQL();

  expect(sql.sql).toContain(
    'select `id`, `name`, (select \'info\' as `app_info` from `users` where `users`.`id` = `ac2`.`id`) as `app_info`',
  );
  expect(sql.sql).toContain('from `users` `ac2`');
  expect(sql.params).toEqual([]);
});

test('groupBy·having·join·페이지·set operator 체인에서 후속 메서드 타입을 유지한다', () => {
  const td1 = db.a.users('td1');
  const td2 = db.a.users('td2');
  const crossJoin = db.query(users)
    .select(td1, ['id'])
    .crossJoin(td2)
    .orderBy((q) => q.desc('id'))
    .groupBy((selection) => [selection.id]);
  const having = db.query(users)
    .select(['id'])
    .having((selection) => db.eq(selection.id, 1))
    .orderBy((q) => q.desc('id'))
    .groupBy((selection) => [selection.id]);
  const paging = db.query(users)
    .select(['id'])
    .orderBy((q) => q.desc('id'))
    .offset(2)
    .limit(10)
    .groupBy((selection) => [selection.id]);
  const dynamic = db.query(users)
    .select(['id'])
    .$dynamic()
    .orderBy((q) => q.desc('id'))
    .groupBy((selection) => [selection.id]);
  const unions = [
    db.query(users).select(['id']).union(db.query(users).select(['id'])).orderBy((q) => q.desc('id')),
    db.query(users).select(['id']).unionAll(db.query(users).select(['id'])).orderBy((q) => q.desc('id')),
    db.query(users).select(['id']).intersect(db.query(users).select(['id'])).orderBy((q) => q.desc('id')),
    db.query(users).select(['id']).except(db.query(users).select(['id'])).orderBy((q) => q.desc('id')),
  ];

  expect(crossJoin.toSQL().sql).toContain('cross join `users` `td2`');
  expect(having.toSQL().sql).toContain('having');
  expect(paging.toSQL().sql).toContain('limit ? offset ?');
  expect(dynamic.toSQL().sql).toContain('group by');
  expect(unions.every((query) => query.toSQL().sql.includes('order by `id` desc'))).toBe(true);
});

test('등록되지 않은 테이블명과 컬럼은 명확한 오류를 반환한다', () => {
  expect(() => db.select('missing' as 'users')).toThrow('select: unknown table "missing".');
  expect(() => db.select('users', { label: 'missing' } as unknown as { label: 'name' })).toThrow(
    'select: unknown column "missing".'
  );
});

test('서브쿼리를 select의 기준으로 사용하고 선택한 컬럼만 노출한다', () => {
  const aa = db.select('users', ['id', 'name']).where((q) => q.eq({ id: 1 })).as('aa');
  const result = db.select(aa, (q) => q.col('id', 'name'));
  const idOnly = db.select(aa, ['id']);
  const mapped = db.select(aa, { label: 'name' });
  const all = db.select(aa);
  const queryBased = db.query(users).select(aa, ['id']);

  expect(result.toSQL().sql).toContain('from (select');
  expect(result.toSQL().params).toEqual([1]);
  expect(result.where((q) => q.eq({ id: 2 })).orderBy((q) => q.desc('id')).toSQL().params).toEqual([1, 2]);
  expect(db.select(aa, db.col(aa, 'id')).toSQL().params).toEqual([1]);
  expect(queryBased.toSQL()).toEqual(idOnly.toSQL());
  expect(db.select(aa).where((q) => q.isNull('name')).toSQL().sql).toContain('`aa`.`name` is null');

  if (false) {
    const row: { id: number; name: string } = {} as Awaited<typeof result>[number];
    const idRow: { id: number } = {} as Awaited<typeof idOnly>[number];
    const labelRow: { label: string } = {} as Awaited<typeof mapped>[number];
    const allRow: { id: number; name: string } = {} as Awaited<typeof all>[number];
    // @ts-expect-error 서브쿼리 조건도 컬럼의 데이터 타입을 검사한다
    db.select(aa).where((q) => q.eq({ id: 'wrong' }));
    const limited = db.select('users', ['id']).as('limited');
    // @ts-expect-error 내부에서 선택하지 않은 컬럼은 참조할 수 없다
    db.select(limited, (q) => q.col('id', 'name'));
    // @ts-expect-error 선택하지 않은 컬럼은 노출하지 않는다
    ({} as Awaited<typeof idOnly>[number]).name;
    // @ts-expect-error 숫자 타입을 유지한다
    const wrong: Awaited<typeof idOnly>[number] = { id: 'wrong' };
    void [row, idRow, labelRow, allRow, wrong];
  }
});

test('UNION 서브쿼리의 컬럼을 그룹 튜플에서 선택한다', () => {
  const query = db.query(users);
  const builder1 = query.select(['id', 'name']).where((q) => q.lt({ id: 5 }));
  const builder2 = query.select(['id', 'name']).where((q) => q.gt({ id: 10 }));
  const b = builder1.union(builder2).as('b');
  const result = db.select(b, db.col([b, 'id']));
  expect(result.toSQL()).toEqual(db.select(b, db.col(b, 'id')).toSQL());
  expect(result.toSQL().sql).toMatch(/^select `id` from \(.* union .*\) `b`$/);
  expect(result.toSQL().params).toEqual([5, 10]);
  expect(db.col([b])).toEqual(db.col(b));
  expect(db.col([b, 'id'], [u, 'name'])).toEqual({ ...db.col(b, 'id'), ...db.col(u, 'name') });
  if (false) {
    const row: { id: number } = {} as Awaited<typeof result>[number];
    const mixed: { id: typeof b.id; name: typeof u.name } = db.col([b, 'id'], [u, 'name']);
    // @ts-expect-error 선택하지 않은 컬럼은 결과에 포함되지 않는다
    ({} as Awaited<typeof result>[number]).name;
    // @ts-expect-error 서브쿼리에 없는 컬럼명은 허용하지 않는다
    db.col([b, 'missing']);
    // @ts-expect-error 다른 그룹의 컬럼명을 서브쿼리에서 사용할 수 없다
    db.col([u, 'name'], [query.select(['id']).as('id_only'), 'name']);
    void [row, mixed];
  }
});

test('SQL 표현식 필드의 자동 별칭과 데이터 타입을 서브쿼리 조건에도 유지한다', () => {
  const aa = db
    .query(users)
    .select((q) => ({ id: q.t.id, test: db.sql<number>`0`, label: db.sql<string>`'label'` }))
    .where((q) => q.eq({ id: 1 }))
    .as('aa');
  const selected = db.select(aa, db.col(aa, 'id', 'test'));
  const result = selected.where((q) => q.eq({ test: 0 }));
  const arrayAlias = db.query(users).select((q) => [q.col('id'), { test: db.sql<number>`0` }] as const).as('array_alias');
  const explicitAlias = db.select('users', { test: db.sql<number>`0`.as('test') }).as('explicit_alias');
  const directAlias = db.select('users', { test: db.sql<number>`0` }).as('direct_alias');

  expect(result.toSQL().sql).toContain('`aa`.`test` = ?');
  expect(result.toSQL().params).toEqual([1, 0]);
  expect(db.select(arrayAlias).where((q) => q.inArray({ test: [0, 1] })).toSQL().params).toEqual([0, 1]);
  expect(db.select(explicitAlias).where((q) => q.eq({ test: 0 })).toSQL().params).toEqual([0]);
  expect(db.select(directAlias).where((q) => q.between({ test: [0, 1] })).toSQL().params).toEqual([0, 1]);
  if (false) {
    const row: { id: number; test: number } = {} as Awaited<typeof selected>[number];
    db.select(aa).where((q) => q.like({ label: 'a%' }));
    // @ts-expect-error 숫자 SQL 필드의 문자열 조건은 허용하지 않는다
    db.select(aa).where((q) => q.eq({ test: 'wrong' }));
    // @ts-expect-error 숫자 SQL 필드의 문자열 결과는 허용하지 않는다
    const wrong: Awaited<typeof selected>[number] = { id: 1, test: 'wrong' };
    void [row, wrong];
  }
});


test('서브쿼리의 컬럼과 스칼라 조회를 선택 배열에서 함께 사용할 수 있다', () => {
  const query = db.query(users);
  const b = query.select((q) => q.col('id', 'name')).as('b');
  const scalar = query.select(query.col('id')).limit(1);
  const mixed = db.select(b, [db.col(b, 'id'), { aa: scalar }]);
  const expected = {
    sql: 'select `id`, (select `id` from `users` limit ?) as `aa` from (select `id`, `name` from `users`) `b`',
    params: [1],
  };
  expect(mixed.toSQL()).toEqual(expected);
  expect(query.select(b, (q) => [q.col('id'), { aa: scalar }]).toSQL()).toEqual(expected);
  expect(db.selectDistinct(b, ['id', { aa: scalar }]).toSQL()).toEqual({
    ...expected,
    sql: expected.sql.replace('select ', 'select distinct '),
  });
  const aliased = mixed.as('mixed');
  expect(db.select(aliased, ['aa']).toSQL().sql).toBe('select `aa` from (' + expected.sql + ') `mixed`');

  if (false) {
    type Row = Awaited<typeof mixed>[number];
    const row: Row = { id: 1, aa: null };
    const result: { id: number; aa: number | null } = {} as Row;
    // @ts-expect-error 스칼라 조회 결과는 문자열이 될 수 없다
    const invalid: Row = { id: 1, aa: 'wrong' };
    void [row, result, invalid];
  }
});


test.each([false, true])('다중 JOIN에서 래퍼를 중복 적용하지 않는다 (distinct=%s)', (distinct) => {
  const query = distinct ? db.query(users).selectDistinct(u, ['id']) : db.select(u, ['id']);
  let joinCallbackCalls = 0;
  for (let index = 0; index < 24; index += 1) {
    const joined = db.a.users(`joined_${index}`);
    if (index % 2 === 0) {
      query.leftJoin(joined, db.eq(joined.id, u.id));
    } else {
      query.innerJoin(joined, (q) => {
        joinCallbackCalls += 1;
        return q.eq({ id: q.t.id });
      });
    }
  }
  let whereCallbackCalls = 0;
  let orderCallbackCalls = 0;
  const result = query
    .where((q) => {
      whereCallbackCalls += 1;
      return q.eq({ id: 7 });
    })
    .orderBy((q) => {
      orderCallbackCalls += 1;
      return q.desc('id');
    })
    .limit(3)
    .toSQL();

  expect(result.sql.match(/(?:left|inner) join/g)).toHaveLength(24);
  expect(result.sql).toContain('`joined_23`.`id` = `u`.`id`');
  expect(result.sql).toContain('where `u`.`id` = ?');
  expect(result.sql).toContain('order by `u`.`id` desc');
  expect(result.params).toEqual([7, 3]);
  expect(joinCallbackCalls).toBe(12);
  expect(whereCallbackCalls).toBe(1);
  expect(orderCallbackCalls).toBe(1);
});


test('컬럼명과 결과명이 같으면 불필요한 별칭을 붙이지 않는다', () => {
  expect(db.query(users).select(u, db.col(u, 'id', 'name')).toSQL().sql).toBe('select `id`, `name` from `users` `u`');
  expect(db.select(u, { id: 'id', label: 'name' }).toSQL().sql).toBe('select `id`, `name` as `label` from `users` `u`');
  expect(db.select(u, { renamed: u.id }).toSQL().sql).toBe('select `id` as `renamed` from `users` `u`');
  const joined = db.query(users).select(u, db.col(u, 'id')).leftJoin(users, db.eq(u.id, users.id)).toSQL();
  expect(joined.sql).toMatch(/select `u`\.`id` from/i);
});


test('연결 selectDistinct는 테이블, 별칭과 서브쿼리에서 중복 제거 조회를 만든다', () => {
  const byName = db.selectDistinct('users', ['id', 'name']);
  expect(byName.toSQL().sql).toMatch(/^select distinct /i);
  expect(byName.toSQL()).toEqual(db.query(users).selectDistinct(['id', 'name']).toSQL());
  const byAlias = db.selectDistinct(u, (q) => q.col('name'));
  expect(byAlias.toSQL()).toEqual(db.query(u).selectDistinct((q) => q.col('name')).toSQL());
  const subquery = db.select(users, ['id', 'name']).as('sq');
  expect(db.selectDistinct(subquery, ['name']).toSQL().sql).toMatch(/^select distinct .* from \(select /i);
  expect(() => db.selectDistinct('missing' as 'users')).toThrow('selectDistinct: unknown table "missing".');
  if (false) {
    const row: Awaited<typeof byAlias>[number] = { name: 'Ada' };
    // @ts-expect-error 선택하지 않은 id는 결과에 없다.
    const invalid: Awaited<typeof byAlias>[number] = { id: 1, name: 'Ada' };
    void [row, invalid];
  }
});

test('selectCount scalar subquery infers a number only while aggregate row is guaranteed', () => {
  const base = db.select(u, ['id']).as('base');
  const count = db.selectCount(u).innerJoin(users, db.eq(users.id, u.id)).where(db.gt(u.id, 1));
  const grouped = db.selectCount(u).groupBy(u.id);
  const limitZero = db.selectCount(u).limit(0);
  const having = db.selectCount(u).having(db.sql`1 = 0`);
  const offset = db.selectCount(u).offset(1);
  const ordinary = db.select(u, { val: db.sqlNumber`count(*)` });
  const result = db.select(base, { total: count, grouped, limitZero, having, offset, ordinary });
  if (false) {
    type Row = Awaited<typeof result>[number];
    const n: number = ({} as Row).total;
    // @ts-expect-error grouped count can return no rows
    const bad: number = ({} as Row).grouped;
    // @ts-expect-error LIMIT 0 can return no rows
    const badLimit: number = ({} as Row).limitZero;
    // @ts-expect-error HAVING may eliminate the aggregate row
    const badHaving: number = ({} as Row).having;
    // @ts-expect-error OFFSET may eliminate the aggregate row
    const badOffset: number = ({} as Row).offset;
    // @ts-expect-error generic SELECT builders are conservatively nullable
    const badOrdinary: number = ({} as Row).ordinary;
    const chained = db.select(base, {
      filteredGroup: db.selectCount(u).groupBy(u.id).where(db.gt(u.id, 1)),
      joinedGroup: db.selectCount(u).groupBy(u.id).innerJoin(users, db.eq(users.id, u.id)),
      dynamicGroup: db.selectCount(u).groupBy(u.id).$dynamic(),
      limitedGroup: db.selectCount(u).groupBy(u.id).limit(1),
    });
    type ChainedRow = Awaited<typeof chained>[number];
    const filteredGroup: ChainedRow['filteredGroup'] = null;
    const joinedGroup: ChainedRow['joinedGroup'] = null;
    const dynamicGroup: ChainedRow['dynamicGroup'] = null;
    const limitedGroup: ChainedRow['limitedGroup'] = null;
    void [n, bad, badLimit, badHaving, badOffset, badOrdinary, filteredGroup, joinedGroup, dynamicGroup, limitedGroup];
  }
  expect(result.toSQL().sql).toContain('count(*)');
});
