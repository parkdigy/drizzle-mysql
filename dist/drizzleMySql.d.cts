import { sqlNumber, sqlString, sqlBoolean } from './mappedSql.cjs';
import { coalesce, coalesceNumber, coalesceString, coalesceBoolean } from './coalesce.cjs';
import mysql from 'mysql2/promise';
import type { PoolOptions } from 'mysql2/promise';
import { SQL, sql, Subquery } from 'drizzle-orm';
import { alias, type MySqlTable } from 'drizzle-orm/mysql-core';
import * as native from 'drizzle-orm';
import { sum, sumDistinct, avg, avgDistinct, sumNumber, sumBoolean, sumString, sumDistinctNumber, sumDistinctBoolean, sumDistinctString, avgNumber, avgBoolean, avgString, avgDistinctNumber, avgDistinctBoolean, avgDistinctString, min, max } from './aggregates.cjs';
import { type MySqlAliases } from './alias.cjs';
import { type MySqlSchemaConditions } from './conditions.cjs';
import { TableColumns } from './columns.cjs';
import type { MySqlColumnName } from './@types/index.cjs';
import { MySqlQuery, type SelectCountFrom, type SelectFrom, type SelectInput, type ResolveSelectInput, type SubquerySelectInput, type ResolveSubquerySelectInput } from './MySqlQuery.cjs';
export type DrizzleMySqlOptions<TSchema extends Record<string, MySqlTable>> = {
    schema: TSchema;
    getTimestamp?: () => unknown;
} & (({
    url: string;
} & Omit<PoolOptions, 'uri'>) | (PoolOptions & {
    uri?: never;
    url?: never;
}));
export interface MySqlTransactionHandle {
    /** 롤백 완료를 await한 뒤 후속 쿼리를 실행한다. */
    rollback(): Promise<void>;
}
type MySqlConnection<TSchema extends Record<string, MySqlTable>> = ReturnType<typeof createConnection<TSchema>>;
type SelectTable<TSchema, TSource> = TSource extends MySqlTable ? TSource : TSource extends keyof TSchema ? Extract<TSchema[TSource], MySqlTable> : never;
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
    select<TSource extends (keyof TSchema & string) | MySqlTable, const TArgs extends readonly [fields?: SelectInput<SelectTable<TSchema, TSource>>]>(table: TSource, ...args: TArgs): SelectFrom<SelectTable<TSchema, TSource>, ResolveSelectInput<SelectTable<TSchema, TSource>, TArgs[0]>>;
    select<TSource extends Subquery, const TArgs extends readonly [fields?: SubquerySelectInput<TSource>]>(source: TSource, ...args: TArgs): SelectFrom<TSource, ResolveSubquerySelectInput<TSource, TArgs[0]>>;
    selectCount<TSource extends (keyof TSchema & string) | MySqlTable | Subquery, const TArgs extends [name?: string]>(table: TSource, ...args: TArgs): SelectCountFrom<CountSource<TSchema, TSource>, TArgs[0]>;
    selectDistinct<TSource extends (keyof TSchema & string) | MySqlTable, const TArgs extends readonly [fields?: SelectInput<SelectTable<TSchema, TSource>>]>(table: TSource, ...args: TArgs): SelectFrom<SelectTable<TSchema, TSource>, ResolveSelectInput<SelectTable<TSchema, TSource>, TArgs[0]>>;
    selectDistinct<TSource extends Subquery, const TArgs extends readonly [fields?: SubquerySelectInput<TSource>]>(source: TSource, ...args: TArgs): SelectFrom<TSource, ResolveSubquerySelectInput<TSource, TArgs[0]>>;
    query<TTable extends MySqlTable>(table: TTable): MySqlQuery<TTable>;
}
type OrderByColumn = Parameters<typeof native.asc>[0];
type AliasOrderByHelper = {
    <TTable extends MySqlTable>(table: TTable, name: MySqlColumnName<TTable>): SQL;
    <TTable extends MySqlTable>(table: TTable, first: MySqlColumnName<TTable>, second: MySqlColumnName<TTable>, ...rest: MySqlColumnName<TTable>[]): SQL[];
};
type MultiColumnOrderHelper = {
    (column: OrderByColumn): SQL;
    (first: OrderByColumn, second: OrderByColumn, ...rest: OrderByColumn[]): SQL[];
} & AliasOrderByHelper;
type MySqlNativeHelpers = Omit<Pick<typeof native, 'count' | 'countDistinct' | 'not' | 'exists' | 'notExists' | 'arrayContains' | 'arrayContained' | 'arrayOverlaps'>, 'asc' | 'desc'> & {
    sum: typeof sum;
    sumDistinct: typeof sumDistinct;
    min: typeof min;
    max: typeof max;
    avg: typeof avg;
    avgDistinct: typeof avgDistinct;
    asc: MultiColumnOrderHelper;
    desc: MultiColumnOrderHelper;
};
export type DrizzleMySql<TSchema extends Record<string, MySqlTable>> = MySqlDatabaseHelpers<TSchema> & MySqlSchemaConditions<TSchema>;
declare function createConnection<TSchema extends Record<string, MySqlTable>>(options: DrizzleMySqlOptions<TSchema>): {
    current: (() => (import("drizzle-orm/mysql2").MySql2Database<native.ExtractTablesWithRelations<{}, native.ExtractTablesFromSchema<TSchema>>> & {
        $client: mysql.Pool;
    }) | (import("drizzle-orm/mysql2").MySql2Database<native.ExtractTablesWithRelations<{}, native.ExtractTablesFromSchema<TSchema>>> & {
        $client: mysql.PoolConnection;
    })) & {
        getTimestamp: () => unknown;
        normalizeTimestamp: (now: unknown) => unknown;
    };
    trans: <T>(callback: (trx: MySqlTransactionHandle) => Promise<T>) => Promise<T>;
    paginate: {
        <TResult extends unknown[]>(builder: PromiseLike<TResult> & {
            limit(limit: number): {
                offset(offset: number): PromiseLike<NoInfer<TResult>>;
            };
            as(alias: string): Subquery;
        }, page: number, limit: number): Promise<{
            data: Awaited<TResult>;
            paging: {
                current_page: number;
                per_page: number;
                last_page: number;
                total: number;
                from: number;
                to: number;
            };
        }>;
        <TResult extends unknown[]>(builder: {
            limit(limit: number): {
                offset(offset: number): PromiseLike<TResult>;
            };
            as(alias: string): Subquery;
        }, page: number, limit: number): Promise<{
            data: Awaited<TResult>;
            paging: {
                current_page: number;
                per_page: number;
                last_page: number;
                total: number;
                from: number;
                to: number;
            };
        }>;
    };
    close: () => Promise<void>;
};
export declare function drizzleMySql<TSchema extends Record<string, MySqlTable>>(options: DrizzleMySqlOptions<TSchema>): DrizzleMySql<TSchema>;
export {};
