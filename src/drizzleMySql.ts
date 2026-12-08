import { sqlNumber, sqlString, sqlBoolean } from './mappedSql';
import { coalesce, coalesceNumber, coalesceString, coalesceBoolean } from './coalesce';
import mysql from 'mysql2/promise';
import type { PoolOptions } from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import { mysql2Codecs } from 'drizzle-orm/mysql2/codecs';
import { count, defineRelations, getTableColumns, is, isTable, SQL, sql, Subquery } from 'drizzle-orm';
import { alias, type MySqlTable } from 'drizzle-orm/mysql-core';
import { AsyncLocalStorage } from 'node:async_hooks';
import * as native from 'drizzle-orm';
import { sum, sumDistinct, avg, avgDistinct, sumNumber, sumBoolean, sumString, sumDistinctNumber, sumDistinctBoolean, sumDistinctString, avgNumber, avgBoolean, avgString, avgDistinctNumber, avgDistinctBoolean, avgDistinctString, min, max } from './aggregates';
import { createAlias, type MySqlAliases } from './alias';
import { createConditions, type MySqlSchemaConditions } from './conditions';
import { TableColumns } from './columns';
import type { MySqlColumnName } from './@types';
import {
  MySqlQuery,
  type SelectCountFrom,
  type SelectFrom,
  type SelectInput,
  type ResolveSelectInput,
  type SubquerySelectInput,
  type ResolveSubquerySelectInput,
} from './MySqlQuery';

export type DrizzleMySqlOptions<TSchema extends Record<string, MySqlTable>> = {
  schema: TSchema;
  getTimestamp?: () => unknown;
} & (({ url: string } & Omit<PoolOptions, 'uri'>) | (PoolOptions & { uri?: never; url?: never }));

export interface MySqlTransactionHandle {
  /** 롤백 완료를 await한 뒤 후속 쿼리를 실행한다. */
  rollback(): Promise<void>;
}

type MySqlConnection<TSchema extends Record<string, MySqlTable>> = ReturnType<typeof createConnection<TSchema>>;

type SelectTable<TSchema, TSource> = TSource extends MySqlTable
  ? TSource
  : TSource extends keyof TSchema
    ? Extract<TSchema[TSource], MySqlTable>
    : never;

type CountSource<TSchema, TSource> = TSource extends Subquery ? TSource : SelectTable<TSchema, TSource>;

interface MySqlDatabaseHelpers<TSchema extends Record<string, MySqlTable>> extends MySqlNativeHelpers {
  s: TSchema;
  a: MySqlAliases<TSchema>;
  col: typeof TableColumns;
  coalesce: typeof coalesce;
  coalesceNumber: typeof coalesceNumber;
  coalesceString: typeof coalesceString;
  coalesceBoolean: typeof coalesceBoolean;
  avgNumber: typeof avgNumber;
  avgBoolean: typeof avgBoolean;
  avgString: typeof avgString;
  avgDistinctNumber: typeof avgDistinctNumber;
  avgDistinctBoolean: typeof avgDistinctBoolean;
  avgDistinctString: typeof avgDistinctString;
  sumNumber: typeof sumNumber;
  sumBoolean: typeof sumBoolean;
  sumString: typeof sumString;
  sumDistinctNumber: typeof sumDistinctNumber;
  sumDistinctBoolean: typeof sumDistinctBoolean;
  sumDistinctString: typeof sumDistinctString;

  alias: typeof alias;
  sql: typeof sql;
  sqlNumber: typeof sqlNumber;
  sqlString: typeof sqlString;
  sqlBoolean: typeof sqlBoolean;
  current: MySqlConnection<TSchema>['current'];
  trans: MySqlConnection<TSchema>['trans'];
  paginate: MySqlConnection<TSchema>['paginate'];
  close: MySqlConnection<TSchema>['close'];
  select<
    TSource extends (keyof TSchema & string) | MySqlTable,
    const TArgs extends readonly [fields?: SelectInput<SelectTable<TSchema, TSource>>],
  >(
    table: TSource,
    ...args: TArgs
  ): SelectFrom<SelectTable<TSchema, TSource>, ResolveSelectInput<SelectTable<TSchema, TSource>, TArgs[0]>>;
  select<TSource extends Subquery, const TArgs extends readonly [fields?: SubquerySelectInput<TSource>]>(
    source: TSource,
    ...args: TArgs
  ): SelectFrom<TSource, ResolveSubquerySelectInput<TSource, TArgs[0]>>;
  selectCount<TSource extends (keyof TSchema & string) | MySqlTable | Subquery, const TArgs extends [name?: string]>(
    table: TSource,
    ...args: TArgs
  ): SelectCountFrom<CountSource<TSchema, TSource>, TArgs[0]>;
  selectDistinct<
    TSource extends (keyof TSchema & string) | MySqlTable,
    const TArgs extends readonly [fields?: SelectInput<SelectTable<TSchema, TSource>>],
  >(
    table: TSource,
    ...args: TArgs
  ): SelectFrom<SelectTable<TSchema, TSource>, ResolveSelectInput<SelectTable<TSchema, TSource>, TArgs[0]>>;
  selectDistinct<TSource extends Subquery, const TArgs extends readonly [fields?: SubquerySelectInput<TSource>]>(
    source: TSource,
    ...args: TArgs
  ): SelectFrom<TSource, ResolveSubquerySelectInput<TSource, TArgs[0]>>;
  query<TTable extends MySqlTable>(table: TTable): MySqlQuery<TTable>;
}

type OrderByColumn = Parameters<typeof native.asc>[0];
type AliasOrderByHelper = {
  <TTable extends MySqlTable>(table: TTable, name: MySqlColumnName<TTable>): SQL;
  <TTable extends MySqlTable>(
    table: TTable,
    first: MySqlColumnName<TTable>,
    second: MySqlColumnName<TTable>,
    ...rest: MySqlColumnName<TTable>[]
  ): SQL[];
};
type MultiColumnOrderHelper = {
  (column: OrderByColumn): SQL;
  (first: OrderByColumn, second: OrderByColumn, ...rest: OrderByColumn[]): SQL[];
} & AliasOrderByHelper;

type MySqlNativeHelpers = Omit<
  Pick<
    typeof native,
    | 'count'
    | 'countDistinct'
    | 'not'
    | 'exists'
    | 'notExists'
    | 'arrayContains'
    | 'arrayContained'
    | 'arrayOverlaps'
  >,
  'asc' | 'desc'
> & {
  sum: typeof sum;
  sumDistinct: typeof sumDistinct;
  min: typeof min;
  max: typeof max;
  avg: typeof avg;
  avgDistinct: typeof avgDistinct;
  asc: MultiColumnOrderHelper;
  desc: MultiColumnOrderHelper;
};

const createOrderByHelper = (direction: (column: OrderByColumn) => SQL): MultiColumnOrderHelper => {
  const implementation = (...args: [OrderByColumn | MySqlTable, ...(OrderByColumn | string)[]]) => {
    let columns: OrderByColumn[];
    if (isTable(args[0])) {
      const [table, ...names] = args;
      const tableColumns = getTableColumns(table);
      columns = (names as string[]).map((name) => {
        const column = tableColumns[name];
        if (!column) throw new Error(`orderBy: unknown column "${name}".`);
        return column;
      });
    } else {
      columns = args as OrderByColumn[];
    }
    const orders = columns.map(direction);
    return orders.length === 1 ? orders[0] : orders;
  };
  return implementation as MultiColumnOrderHelper;
};

const asc = createOrderByHelper(native.asc);
const desc = createOrderByHelper(native.desc);

export type DrizzleMySql<TSchema extends Record<string, MySqlTable>> = MySqlDatabaseHelpers<TSchema> &
  MySqlSchemaConditions<TSchema>;

function createConnection<TSchema extends Record<string, MySqlTable>>(options: DrizzleMySqlOptions<TSchema>) {
  const { url, schema, getTimestamp: configuredTimestamp, ...connectionOptions } = options;
  const pool = mysql.createPool(url ? { ...connectionOptions, uri: url } : connectionOptions);
  const timezone = connectionOptions.timezone ?? (url ? new URL(url).searchParams.get('timezone') : null);
  const codecs = timezone === 'local'
    ? { ...mysql2Codecs, datetime: { normalize: (value: string) => new Date(value.replace(' ', 'T')) }, timestamp: { normalize: (value: string) => new Date(value.replace(' ', 'T')) } }
    : mysql2Codecs;
  const raw = drizzle({ client: pool, relations: defineRelations(schema), codecs });
  const transactionDatabase = (client: mysql.PoolConnection) => drizzle({ client, relations: defineRelations(schema), codecs });
  type TransactionContext = { database: ReturnType<typeof transactionDatabase>; active: boolean };
  const context = new AsyncLocalStorage<TransactionContext>();
  const timestampGenerator = configuredTimestamp ?? (() => new Date());
  const normalizeTimestamp = (now: unknown) => {
    if (timezone !== 'local' || !(now instanceof Date)) return now;
    // Drizzle encodes Date values as UTC before mysql2 can apply its timezone option.
    const pad = (value: number, length = 2) => String(value).padStart(length, '0');
    const local = `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${pad(now.getMilliseconds(), 3)}`;
    return sql`${local}`;
  };
  const getTimestamp = () => normalizeTimestamp(timestampGenerator());
  const current = Object.assign(() => {
    const tx = context.getStore();
    if (tx && !tx.active) throw new Error('Transaction has already ended.');
    return tx?.database ?? raw;
  }, { getTimestamp, normalizeTimestamp });
  const trans = async <T>(callback: (trx: MySqlTransactionHandle) => Promise<T>): Promise<T> => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const frame = { database: transactionDatabase(connection), active: true };
      let rollbackPromise: Promise<void> | undefined;
      const handle: MySqlTransactionHandle = {
        rollback: () => {
          if (rollbackPromise) return rollbackPromise;
          if (!frame.active) return Promise.resolve();
          frame.active = false;
          rollbackPromise = connection.rollback();
          return rollbackPromise;
        },
      };
      try {
        const result = await context.run(frame, () => callback(handle));
        if (rollbackPromise) await rollbackPromise;
        if (frame.active) {
          await connection.commit();
          frame.active = false;
        }
        return result;
      } catch (error) {
        await handle.rollback().catch(() => {});
        throw error;
      } finally {
        frame.active = false;
      }
    } finally {
      connection.release();
    }
  };
  type PageableSelect<TResult extends unknown[]> = {
    limit(limit: number): { offset(offset: number): PromiseLike<TResult> };
    as(alias: string): Subquery;
  };
  type PageResult<TResult extends unknown[]> = {
    data: Awaited<TResult>;
    paging: { current_page: number; per_page: number; last_page: number; total: number; from: number; to: number };
  };
  // Fluent select methods use a generic `this`; infer rows from the builder's own `then`.
  async function paginate<TResult extends unknown[]>(
    builder: PromiseLike<TResult> & PageableSelect<NoInfer<TResult>>,
    page: number,
    limit: number
  ): Promise<PageResult<TResult>>;
  async function paginate<TResult extends unknown[]>(
    builder: PageableSelect<TResult>,
    page: number,
    limit: number
  ): Promise<PageResult<TResult>>;
  async function paginate<TResult extends unknown[]>(builder: PageableSelect<TResult>, page: number, limit: number) {
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1) {
      throw new RangeError('page and limit must be positive integers');
    }
    const offset = (page - 1) * limit;
    const [[countRow], data] = await Promise.all([
      current().select({ total: count() }).from(builder.as('a')),
      builder.limit(limit).offset(offset),
    ]);
    const total = countRow?.total ?? 0;
    return {
      data,
      paging: {
        current_page: page,
        per_page: limit,
        last_page: Math.ceil(total / limit),
        total,
        from: offset,
        to: offset + data.length,
      },
    };
  }
  return {
    current,
    trans,
    paginate,
    close: () => pool.end(),
  };
}

export function drizzleMySql<TSchema extends Record<string, MySqlTable>>(
  options: DrizzleMySqlOptions<TSchema>
): DrizzleMySql<TSchema> {
  const connection = createConnection(options);
  function resolveSelectSource<TSource extends MySqlTable | Subquery>(
    tableOrName: string | TSource,
    operation: 'select' | 'selectDistinct' | 'selectCount'
  ) {
    const table = typeof tableOrName === 'string' ? options.schema[tableOrName] : tableOrName;
    if (!table) throw new Error(`${operation}: unknown table "${tableOrName}".`);
    return table;
  }
  function selectSource(tableOrName: string | MySqlTable | Subquery, fields: unknown, distinct: boolean): unknown {
    const table = resolveSelectSource(tableOrName, distinct ? 'selectDistinct' : 'select');
    const query = new MySqlQuery(table as MySqlTable, connection.current);
    if (is(table, Subquery)) {
      return distinct ? query.selectDistinct(table, fields as SubquerySelectInput<Subquery>) : query.select(table, fields as SubquerySelectInput<Subquery>);
    }
    return distinct ? query.selectDistinct(fields as never) : query.select(fields as never);
  }
  function select(table: string | MySqlTable | Subquery, fields?: unknown): unknown {
    return selectSource(table, fields, false);
  }
  function selectDistinct(table: string | MySqlTable | Subquery, fields?: unknown): unknown {
    return selectSource(table, fields, true);
  }
  function selectCount(tableOrName: string | MySqlTable | Subquery, name?: string) {
    const table = resolveSelectSource(tableOrName, 'selectCount');
    if (is(table, Subquery)) return select(table, { [name ?? 'cnt']: count() });
    return new MySqlQuery(table, connection.current).selectCount(name);
  }
  return {
    selectCount: selectCount as MySqlDatabaseHelpers<TSchema>['selectCount'],
    select: select as MySqlDatabaseHelpers<TSchema>['select'],
    selectDistinct: selectDistinct as MySqlDatabaseHelpers<TSchema>['selectDistinct'],
    asc,
    desc,
    count: native.count,
    countDistinct: native.countDistinct,
    avg,
    avgDistinct,
    sum,
    sumDistinct,
    max,
    min,
    not: native.not,
    exists: native.exists,
    notExists: native.notExists,
    arrayContains: native.arrayContains,
    arrayContained: native.arrayContained,
    arrayOverlaps: native.arrayOverlaps,
    s: options.schema,
    a: createAlias(options.schema),
    ...createConditions(options.schema),
    col: TableColumns,
    coalesce,
    coalesceNumber,
    coalesceString,
    coalesceBoolean,
    avgNumber,
    avgBoolean,
    avgString,
    avgDistinctNumber,
    avgDistinctBoolean,
    avgDistinctString,
    sumNumber,
    sumBoolean,
    sumString,
    sumDistinctNumber,
    sumDistinctBoolean,
    sumDistinctString,

    alias,
    sql,
    sqlNumber,
    sqlString,
    sqlBoolean,
    ...connection,
    query: <TTable extends MySqlTable>(table: TTable): MySqlQuery<TTable> => new MySqlQuery(table, connection.current),
  };
}
