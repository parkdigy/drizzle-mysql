import { type AggregateDecoder } from './aggregates.cjs';
import { coalesce, type CoalesceOutput, type CoalesceDecoder } from './coalesce.cjs';
import { SQL, Subquery, max as drizzleMax, min as drizzleMin, type GetDecoderResult, type Placeholder, type SQLWrapper } from 'drizzle-orm';
import { MySqlTable, MySqlColumn, type MySqlAsyncSelectBase, type MySqlJoin } from 'drizzle-orm/mysql-core';
import type { MySqlViewBase } from 'drizzle-orm/mysql-core/view-base';
import type { SelectedFields } from 'drizzle-orm/operations';
import type { GetSelectTableName } from 'drizzle-orm/query-builders/select.types';
import type { AnyMySqlSelectQueryBuilder, MySqlSelectKind, GetMySqlSetOperators, MySqlSetOperatorWithResult, SetOperatorRightSelect } from 'drizzle-orm/mysql-core/query-builders/select.types';
import type { MySqlColumnSelectionName, MySqlSelectedNamedColumnUnion, MySqlSelectedNamedColumns, MySqlSelectedTableColumns, MySqlAliasTable } from './columns.cjs';
import { type TableMutationPolicy } from './mysqlTable.cjs';
import type { MySqlAddData, MySqlEditData, MySqlCompareValues, MySqlColumnName, MySqlArrayCompareValues, MySqlRangeCompareValues, MySqlPatternCompareValues, MySqlNullConditionInput, MySqlAndConditions, MySqlOrConditions } from './@types/index.cjs';
import type { MySql2Database } from 'drizzle-orm/mysql2';
import type { TypedQueryBuilder } from 'drizzle-orm/query-builders/query-builder';
/********************************************************************************************************************
 * MySqlQuery
 * ******************************************************************************************************************/
export declare class MySqlQuery<TTable extends MySqlTable, AD extends MySqlAddData<TTable> = MySqlAddData<TTable>, ED extends MySqlEditData<TTable> = MySqlEditData<TTable>, AR = AddResult<TTable>> {
    private readonly current;
    private readonly getTimestamp?;
    readonly t: TTable;
    /********************************************************************************************************************
     * constructor
     * ******************************************************************************************************************/
    constructor(table: TTable, current: (() => MySql2Database) & {
        getTimestamp?: () => unknown;
        normalizeTimestamp?: (value: unknown) => unknown;
    }, getTimestamp?: (() => unknown) | undefined);
    /********************************************************************************************************************
     * alias
     * ******************************************************************************************************************/
    alias<TAlias extends string>(name: TAlias): MySqlAliasTable<TTable, TAlias>;
    coalesce<N extends MySqlColumnName<TTable>, TSecond extends Parameters<typeof coalesce>[1], TDecoder extends CoalesceDecoder | undefined = undefined>(name: N, fallback: TSecond, decoder?: TDecoder): SQL<CoalesceOutput<TTable['_']['columns'][N], TSecond, TDecoder>>;
    coalesce<TFirst extends SQLWrapper, TSecond extends Parameters<typeof coalesce>[1], TDecoder extends CoalesceDecoder | undefined = undefined>(expression: TFirst, fallback: TSecond, decoder?: TDecoder): SQL<CoalesceOutput<TFirst, TSecond, TDecoder>>;
    coalesce<TResult>(first: MySqlColumnName<TTable> | SQLWrapper, fallback: Parameters<typeof coalesce>[1], decoder?: CoalesceDecoder): SQL<TResult>;
    coalesceNumber<TFirst extends MySqlColumnName<TTable> | SQLWrapper, TSecond extends Parameters<typeof coalesce>[1]>(first: TFirst, fallback: TSecond): SQL<CoalesceOutput<TFirst extends MySqlColumnName<TTable> ? TTable['_']['columns'][TFirst] : TFirst, TSecond, NumberConstructor>>;
    coalesceNumber<TResult>(first: MySqlColumnName<TTable> | SQLWrapper, fallback: Parameters<typeof coalesce>[1]): SQL<TResult>;
    coalesceString<TFirst extends MySqlColumnName<TTable> | SQLWrapper, TSecond extends Parameters<typeof coalesce>[1]>(first: TFirst, fallback: TSecond): SQL<CoalesceOutput<TFirst extends MySqlColumnName<TTable> ? TTable['_']['columns'][TFirst] : TFirst, TSecond, StringConstructor>>;
    coalesceString<TResult>(first: MySqlColumnName<TTable> | SQLWrapper, fallback: Parameters<typeof coalesce>[1]): SQL<TResult>;
    coalesceBoolean<TFirst extends MySqlColumnName<TTable> | SQLWrapper, TSecond extends Parameters<typeof coalesce>[1]>(first: TFirst, fallback: TSecond): SQL<CoalesceOutput<TFirst extends MySqlColumnName<TTable> ? TTable['_']['columns'][TFirst] : TFirst, TSecond, BooleanConstructor>>;
    coalesceBoolean<TResult>(first: MySqlColumnName<TTable> | SQLWrapper, fallback: Parameters<typeof coalesce>[1]): SQL<TResult>;
    sum<TDecoder extends AggregateDecoder>(columnOrName: MySqlColumnName<TTable> | SQLWrapper, decoder: TDecoder): SQL<GetDecoderResult<TDecoder> | null>;
    sum<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper, decoder: AggregateDecoder): SQL<TResult>;
    sumDistinct<TDecoder extends AggregateDecoder>(columnOrName: MySqlColumnName<TTable> | SQLWrapper, decoder: TDecoder): SQL<GetDecoderResult<TDecoder> | null>;
    sumDistinct<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper, decoder: AggregateDecoder): SQL<TResult>;
    sumNumber(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<number | null>;
    sumNumber<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    sumBoolean(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<boolean | null>;
    sumBoolean<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    sumString(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<string | null>;
    sumString<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    sumDistinctNumber(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<number | null>;
    sumDistinctNumber<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    sumDistinctBoolean(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<boolean | null>;
    sumDistinctBoolean<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    sumDistinctString(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<string | null>;
    sumDistinctString<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    avgNumber(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<number | null>;
    avgNumber<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    avgBoolean(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<boolean | null>;
    avgBoolean<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    avgString(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<string | null>;
    avgString<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    avgDistinctNumber(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<number | null>;
    avgDistinctNumber<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    avgDistinctBoolean(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<boolean | null>;
    avgDistinctBoolean<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    avgDistinctString(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<string | null>;
    avgDistinctString<TResult>(columnOrName: MySqlColumnName<TTable> | SQLWrapper): SQL<TResult>;
    private readonly drizzle;
    /********************************************************************************************************************
     * (PROTECTED) getTx
     * ******************************************************************************************************************/
    protected getTx(): MySql2Database<import("drizzle-orm").EmptyRelations>;
    /********************************************************************************************************************
     * columns
     * ******************************************************************************************************************/
    columns(): MySqlSelectedTableColumns<TTable>;
    columns<N extends MySqlColumnSelectionName<TTable>>(...names: N[]): MySqlSelectedNamedColumnUnion<TTable, N>;
    /********************************************************************************************************************
     * min / max
     * ******************************************************************************************************************/
    min<N extends keyof TTable['_']['columns'] & string>(name: N): ReturnType<typeof drizzleMin<TTable['_']['columns'][N]>>;
    min<C extends MySqlColumn>(column: C): ReturnType<typeof drizzleMin<C>>;
    min<TResult>(columnOrName: MySqlColumnName<TTable> | MySqlColumn): SQL<TResult>;
    max<N extends keyof TTable['_']['columns'] & string>(name: N): ReturnType<typeof drizzleMax<TTable['_']['columns'][N]>>;
    max<C extends MySqlColumn>(column: C): ReturnType<typeof drizzleMax<C>>;
    max<TResult>(columnOrName: MySqlColumnName<TTable> | MySqlColumn): SQL<TResult>;
    private resolveAggregateColumn;
    private resolveOrderColumn;
    private resolveConditionColumn;
    /********************************************************************************************************************
     * asc
     * ******************************************************************************************************************/
    asc<N extends MySqlColumnName<TTable>>(name: N): SQL;
    asc<N extends MySqlColumnName<TTable>>(first: N, second: N, ...names: N[]): SQL[];
    asc<TAlias extends string, N extends MySqlColumnName<MySqlAliasTable<TTable, TAlias>>>(table: MySqlAliasTable<TTable, TAlias>, name: N): SQL;
    asc<TAlias extends string, N extends MySqlColumnName<MySqlAliasTable<TTable, TAlias>>>(table: MySqlAliasTable<TTable, TAlias>, first: N, second: N, ...names: N[]): SQL[];
    /********************************************************************************************************************
     * desc
     * ******************************************************************************************************************/
    desc<N extends MySqlColumnName<TTable>>(name: N): SQL;
    desc<N extends MySqlColumnName<TTable>>(first: N, second: N, ...names: N[]): SQL[];
    desc<TAlias extends string, N extends MySqlColumnName<MySqlAliasTable<TTable, TAlias>>>(table: MySqlAliasTable<TTable, TAlias>, name: N): SQL;
    desc<TAlias extends string, N extends MySqlColumnName<MySqlAliasTable<TTable, TAlias>>>(table: MySqlAliasTable<TTable, TAlias>, first: N, second: N, ...names: N[]): SQL[];
    private orderByColumns;
    private resolveFields;
    /********************************************************************************************************************
     * select
     * ******************************************************************************************************************/
    select(): SelectFrom<TTable, undefined>;
    select(fields: readonly []): SelectFrom<TTable, {}>;
    select<N extends MySqlColumnSelectionName<TTable>>(fields: readonly N[]): SelectFrom<TTable, MySqlSelectedNamedColumns<TTable, readonly N[]>>;
    select<const T extends readonly SelectFieldInput<TTable>[]>(fields: (query: FieldsQuery<TTable>) => T): SelectFrom<TTable, MergeSelectFields<TTable, T>>;
    select<const T extends readonly (SelectFieldInput<TTable> | MySqlColumnSelectionName<TTable>)[]>(fields: T): SelectFrom<TTable, MergeSelectFields<TTable, SelectNamedFields<TTable, T>>>;
    select<const TSelection extends StringColumnSelection<TTable>>(fields: TSelection): SelectFrom<TTable, StringColumnSelectionFields<TTable, TSelection>>;
    select<const TSelection extends MixedSelection<TTable>>(fields: TSelection): SelectFrom<TTable, ResolveMixedSelection<TTable, TSelection>>;
    select<TSelection extends SelectedFields<MySqlColumn, TTable>>(fields?: Fields<FieldsQuery<TTable>, TSelection>): SelectFrom<TTable, TSelection>;
    select<TAlias extends string>(alias: MySqlAliasTable<TTable, TAlias>): SelectFrom<MySqlAliasTable<TTable, TAlias>, undefined>;
    select<TAlias extends string>(alias: MySqlAliasTable<TTable, TAlias>, fields: readonly []): SelectFrom<MySqlAliasTable<TTable, TAlias>, {}>;
    select<TAlias extends string, N extends MySqlColumnSelectionName<MySqlAliasTable<TTable, TAlias>>>(alias: MySqlAliasTable<TTable, TAlias>, fields: readonly N[]): SelectFrom<MySqlAliasTable<TTable, TAlias>, MySqlSelectedNamedColumns<MySqlAliasTable<TTable, TAlias>, readonly N[]>>;
    select<TAlias extends string, const T extends readonly SelectFieldInput<MySqlAliasTable<TTable, TAlias>>[]>(alias: MySqlAliasTable<TTable, TAlias>, fields: (query: FieldsQuery<MySqlAliasTable<TTable, TAlias>>) => T): SelectFrom<MySqlAliasTable<TTable, TAlias>, MergeSelectFields<MySqlAliasTable<TTable, TAlias>, T>>;
    select<TAlias extends string, const T extends readonly (SelectFieldInput<MySqlAliasTable<TTable, TAlias>> | MySqlColumnSelectionName<MySqlAliasTable<TTable, TAlias>>)[]>(alias: MySqlAliasTable<TTable, TAlias>, fields: T): SelectFrom<MySqlAliasTable<TTable, TAlias>, MergeSelectFields<MySqlAliasTable<TTable, TAlias>, SelectNamedFields<MySqlAliasTable<TTable, TAlias>, T>>>;
    select<TAlias extends string, const TSelection extends MixedSelection<MySqlAliasTable<TTable, TAlias>>>(alias: MySqlAliasTable<TTable, TAlias>, fields: TSelection): SelectFrom<MySqlAliasTable<TTable, TAlias>, ResolveMixedSelection<MySqlAliasTable<TTable, TAlias>, TSelection>>;
    select<TAlias extends string, TSelection extends SelectedFields<MySqlColumn, MySqlAliasTable<TTable, TAlias>>>(alias: MySqlAliasTable<TTable, TAlias>, fields: Fields<FieldsQuery<MySqlAliasTable<TTable, TAlias>>, TSelection>): SelectFrom<MySqlAliasTable<TTable, TAlias>, TSelection>;
    select<TSource extends Subquery, const TArgs extends readonly [fields?: SubquerySelectInput<TSource>]>(source: TSource, ...args: TArgs): SelectFrom<TSource, ResolveSubquerySelectInput<TSource, TArgs[0]>>;
    /********************************************************************************************************************
     * selectCount
     * ******************************************************************************************************************/
    selectCount<const TArgs extends [name?: string]>(...args: TArgs): SelectCountFrom<TTable, TArgs[0]>;
    /********************************************************************************************************************
     * selectDistinct
     * ******************************************************************************************************************/
    selectDistinct(): SelectFrom<TTable, undefined>;
    selectDistinct(fields: readonly []): SelectFrom<TTable, {}>;
    selectDistinct<N extends MySqlColumnSelectionName<TTable>>(fields: readonly N[]): SelectFrom<TTable, MySqlSelectedNamedColumns<TTable, readonly N[]>>;
    selectDistinct<const T extends readonly SelectFieldInput<TTable>[]>(fields: (query: FieldsQuery<TTable>) => T): SelectFrom<TTable, MergeSelectFields<TTable, T>>;
    selectDistinct<const T extends readonly (SelectFieldInput<TTable> | MySqlColumnSelectionName<TTable>)[]>(fields: T): SelectFrom<TTable, MergeSelectFields<TTable, SelectNamedFields<TTable, T>>>;
    selectDistinct<const TSelection extends StringColumnSelection<TTable>>(fields: TSelection): SelectFrom<TTable, StringColumnSelectionFields<TTable, TSelection>>;
    selectDistinct<const TSelection extends MixedSelection<TTable>>(fields: TSelection): SelectFrom<TTable, ResolveMixedSelection<TTable, TSelection>>;
    selectDistinct<TSelection extends SelectedFields<MySqlColumn, TTable>>(fields?: Fields<FieldsQuery<TTable>, TSelection>): SelectFrom<TTable, TSelection>;
    selectDistinct<TAlias extends string>(alias: MySqlAliasTable<TTable, TAlias>): SelectFrom<MySqlAliasTable<TTable, TAlias>, undefined>;
    selectDistinct<TAlias extends string>(alias: MySqlAliasTable<TTable, TAlias>, fields: readonly []): SelectFrom<MySqlAliasTable<TTable, TAlias>, {}>;
    selectDistinct<TAlias extends string, N extends MySqlColumnSelectionName<MySqlAliasTable<TTable, TAlias>>>(alias: MySqlAliasTable<TTable, TAlias>, fields: readonly N[]): SelectFrom<MySqlAliasTable<TTable, TAlias>, MySqlSelectedNamedColumns<MySqlAliasTable<TTable, TAlias>, readonly N[]>>;
    selectDistinct<TAlias extends string, const T extends readonly SelectFieldInput<MySqlAliasTable<TTable, TAlias>>[]>(alias: MySqlAliasTable<TTable, TAlias>, fields: (query: FieldsQuery<MySqlAliasTable<TTable, TAlias>>) => T): SelectFrom<MySqlAliasTable<TTable, TAlias>, MergeSelectFields<MySqlAliasTable<TTable, TAlias>, T>>;
    selectDistinct<TAlias extends string, const T extends readonly (SelectFieldInput<MySqlAliasTable<TTable, TAlias>> | MySqlColumnSelectionName<MySqlAliasTable<TTable, TAlias>>)[]>(alias: MySqlAliasTable<TTable, TAlias>, fields: T): SelectFrom<MySqlAliasTable<TTable, TAlias>, MergeSelectFields<MySqlAliasTable<TTable, TAlias>, SelectNamedFields<MySqlAliasTable<TTable, TAlias>, T>>>;
    selectDistinct<TAlias extends string, const TSelection extends MixedSelection<MySqlAliasTable<TTable, TAlias>>>(alias: MySqlAliasTable<TTable, TAlias>, fields: TSelection): SelectFrom<MySqlAliasTable<TTable, TAlias>, ResolveMixedSelection<MySqlAliasTable<TTable, TAlias>, TSelection>>;
    selectDistinct<TAlias extends string, TSelection extends SelectedFields<MySqlColumn, MySqlAliasTable<TTable, TAlias>>>(alias: MySqlAliasTable<TTable, TAlias>, fields: Fields<FieldsQuery<MySqlAliasTable<TTable, TAlias>>, TSelection>): SelectFrom<MySqlAliasTable<TTable, TAlias>, TSelection>;
    selectDistinct<TSource extends Subquery, const TArgs extends readonly [fields?: SubquerySelectInput<TSource>]>(source: TSource, ...args: TArgs): SelectFrom<TSource, ResolveSubquerySelectInput<TSource, TArgs[0]>>;
    /********************************************************************************************************************
     * (PRIVATE) buildSelectQuery
     * ******************************************************************************************************************/
    private buildSelectQuery;
    /********************************************************************************************************************
     * find
     * ******************************************************************************************************************/
    find(where: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<TTable, undefined>>;
    find(fields: readonly [], where?: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<TTable, {}>>;
    find<N extends MySqlColumnSelectionName<TTable>>(fields: readonly N[], where?: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<TTable, MySqlSelectedNamedColumns<TTable, readonly N[]>>>;
    find<const T extends readonly FieldInput[]>(fields: (query: FieldsQuery<TTable>) => T, where: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<TTable, MergeFields<T>>>;
    find<const T extends readonly (FieldInput | MySqlColumnSelectionName<TTable>)[]>(fields: T, where: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<TTable, MergeFields<NamedFields<TTable, T>>>>;
    find<const TSelection extends StringColumnSelection<TTable>>(fields: TSelection, where: (query: WhereQuery<MySqlQuery<TTable, AD, ED, AR>>) => SQL | undefined): Promise<FindResult<TTable, StringColumnSelectionFields<TTable, TSelection>>>;
    find<const TSelection extends StringColumnSelection<TTable>>(fields: TSelection, where?: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<TTable, StringColumnSelectionFields<TTable, TSelection>>>;
    find<TSelection extends SelectedFields<MySqlColumn, TTable>>(fields: Fields<FieldsQuery<TTable>, TSelection>, where: (query: WhereQuery<MySqlQuery<TTable, AD, ED, AR>>) => SQL | undefined): Promise<FindResult<TTable, TSelection>>;
    find<TSelection extends SelectedFields<MySqlColumn, TTable>>(fields: Fields<FieldsQuery<TTable>, TSelection>, where?: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<TTable, TSelection>>;
    find<TAlias extends string>(alias: MySqlAliasTable<TTable, TAlias>, where: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<MySqlAliasTable<TTable, TAlias>, undefined>>;
    find<TAlias extends string>(alias: MySqlAliasTable<TTable, TAlias>, fields: readonly [], where?: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<MySqlAliasTable<TTable, TAlias>, {}>>;
    find<TAlias extends string, N extends MySqlColumnSelectionName<MySqlAliasTable<TTable, TAlias>>>(alias: MySqlAliasTable<TTable, TAlias>, fields: readonly N[], where?: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<MySqlAliasTable<TTable, TAlias>, MySqlSelectedNamedColumns<MySqlAliasTable<TTable, TAlias>, readonly N[]>>>;
    find<TAlias extends string, const T extends readonly FieldInput[]>(alias: MySqlAliasTable<TTable, TAlias>, fields: (query: FieldsQuery<MySqlAliasTable<TTable, TAlias>>) => T, where: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<MySqlAliasTable<TTable, TAlias>, MergeFields<T>>>;
    find<TAlias extends string, const T extends readonly (FieldInput | MySqlColumnSelectionName<MySqlAliasTable<TTable, TAlias>>)[]>(alias: MySqlAliasTable<TTable, TAlias>, fields: T, where: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<MySqlAliasTable<TTable, TAlias>, MergeFields<NamedFields<MySqlAliasTable<TTable, TAlias>, T>>>>;
    find<TAlias extends string, TSelection extends SelectedFields<MySqlColumn, MySqlAliasTable<TTable, TAlias>>>(alias: MySqlAliasTable<TTable, TAlias>, fields: Fields<FieldsQuery<MySqlAliasTable<TTable, TAlias>>, TSelection>, where: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<FindResult<MySqlAliasTable<TTable, TAlias>, TSelection>>;
    /********************************************************************************************************************
     * findByPrimaryKey
     * ******************************************************************************************************************/
    findByPrimaryKey<N extends MySqlColumnSelectionName<TTable>>(fields: readonly N[], key: PrimaryKeyInput<TTable>): Promise<FindResult<TTable, MySqlSelectedNamedColumns<TTable, readonly N[]>>>;
    findByPrimaryKey(key: PrimaryKeyInput<TTable>): Promise<FindResult<TTable, undefined>>;
    findByPrimaryKey(fields: readonly [], key: PrimaryKeyInput<TTable>): Promise<FindResult<TTable, {}>>;
    findByPrimaryKey<const T extends readonly FieldInput[]>(fields: (query: FieldsQuery<TTable>) => T, key: PrimaryKeyInput<TTable>): Promise<FindResult<TTable, MergeFields<T>>>;
    findByPrimaryKey<const T extends readonly (FieldInput | MySqlColumnSelectionName<TTable>)[]>(fields: T, key: PrimaryKeyInput<TTable>): Promise<FindResult<TTable, MergeFields<NamedFields<TTable, T>>>>;
    findByPrimaryKey<const TSelection extends StringColumnSelection<TTable>>(fields: TSelection, key: PrimaryKeyInput<TTable>): Promise<FindResult<TTable, StringColumnSelectionFields<TTable, TSelection>>>;
    findByPrimaryKey<TSelection extends SelectedFields<MySqlColumn, TTable>>(fields: Fields<FieldsQuery<TTable>, TSelection>, key: PrimaryKeyInput<TTable>): Promise<FindResult<TTable, TSelection>>;
    /********************************************************************************************************************
     * primaryKeyCondition
     * ******************************************************************************************************************/
    private primaryKeyCondition;
    /********************************************************************************************************************
     * exists
     * ******************************************************************************************************************/
    exists(where?: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<boolean>;
    /********************************************************************************************************************
     * existsByPrimarykey
     * ******************************************************************************************************************/
    existsByPrimaryKey(key: PrimaryKeyInput<TTable>): Promise<boolean>;
    /********************************************************************************************************************
     * notExists
     * ******************************************************************************************************************/
    notExists(where?: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<boolean>;
    /********************************************************************************************************************
     * notExistsByPrimaryKey
     * ******************************************************************************************************************/
    notExistsByPrimaryKey(key: PrimaryKeyInput<TTable>): Promise<boolean>;
    /********************************************************************************************************************
     * count
     * ******************************************************************************************************************/
    count(where?: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Promise<number>;
    private prepareValues;
    /********************************************************************************************************************
     * (PRIVATE) executeInsert
     * ******************************************************************************************************************/
    private executeInsert;
    private executeInsertSelect;
    /********************************************************************************************************************
     * addData
     * ******************************************************************************************************************/
    addData(values: AD[]): AD[];
    addData(values: AD): AD;
    /********************************************************************************************************************
     * editData
     * ******************************************************************************************************************/
    editData(values: ED): ED;
    /********************************************************************************************************************
     * add
     * ******************************************************************************************************************/
    add(value: AD): Promise<AR>;
    add(value: AD[]): Promise<AR[]>;
    add<TSelection extends Record<string, unknown>>(value: TypedQueryBuilder<TSelection>): Promise<AR[]>;
    /********************************************************************************************************************
     * edit
     * ******************************************************************************************************************/
    edit(this: this & (TableMutationPolicy<TTable> extends {
        updateBlocked: true;
    } ? never : unknown), set: ED, where: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): Omit<import("drizzle-orm/mysql-core").MySqlAsyncUpdateBase<import("drizzle-orm").Assume<import("drizzle-orm").Assume<TTable, MySqlTable<import("drizzle-orm/mysql-core").TableConfig>>, MySqlTable<import("drizzle-orm/mysql-core").TableConfig>>, import("drizzle-orm/mysql2").MySql2QueryResultHKT, false, "where">, "where">;
    /********************************************************************************************************************
     * editByPrimaryKey
     * ******************************************************************************************************************/
    editByPrimaryKey(this: this & (TableMutationPolicy<TTable> extends {
        updateBlocked: true;
    } ? never : unknown), set: ED, key: PrimaryKeyInput<TTable>): Omit<import("drizzle-orm/mysql-core").MySqlAsyncUpdateBase<import("drizzle-orm").Assume<import("drizzle-orm").Assume<TTable, MySqlTable<import("drizzle-orm/mysql-core").TableConfig>>, MySqlTable<import("drizzle-orm/mysql-core").TableConfig>>, import("drizzle-orm/mysql2").MySql2QueryResultHKT, false, "where">, "where">;
    /********************************************************************************************************************
     * remove
     * ******************************************************************************************************************/
    remove(this: this & (TableMutationPolicy<TTable> extends {
        deleteBlocked: true;
    } ? never : unknown), where?: BaseWhere<MySqlQuery<TTable, AD, ED, AR>>): import("drizzle-orm/mysql-core").MySqlAsyncDeleteBase<TTable, import("drizzle-orm/mysql2").MySql2QueryResultHKT, false, never> | Omit<import("drizzle-orm/mysql-core").MySqlAsyncDeleteBase<import("drizzle-orm").Assume<TTable, MySqlTable<import("drizzle-orm/mysql-core").TableConfig>>, import("drizzle-orm/mysql2").MySql2QueryResultHKT, false, "where">, "where">;
    /********************************************************************************************************************
     * removeByPrimaryKey
     * ******************************************************************************************************************/
    removeByPrimaryKey(this: this & (TableMutationPolicy<TTable> extends {
        deleteBlocked: true;
    } ? never : unknown), key: PrimaryKeyInput<TTable>): import("drizzle-orm/mysql-core").MySqlAsyncDeleteBase<TTable, import("drizzle-orm/mysql2").MySql2QueryResultHKT, false, never> | Omit<import("drizzle-orm/mysql-core").MySqlAsyncDeleteBase<import("drizzle-orm").Assume<TTable, MySqlTable<import("drizzle-orm/mysql-core").TableConfig>>, import("drizzle-orm/mysql2").MySql2QueryResultHKT, false, "where">, "where">;
    private assertMutationAllowed;
    /********************************************************************************************************************
     * eq
     * ******************************************************************************************************************/
    eq(values: MySqlCompareValues<TTable>): SQL | undefined;
    eq<N extends MySqlColumnName<TTable>>(name: N, value: Required<MySqlCompareValues<TTable>>[N]): SQL;
    eq<TAlias extends string, N extends MySqlColumnName<MySqlAliasTable<TTable, TAlias>>>(table: MySqlAliasTable<TTable, TAlias>, name: N, value: Required<MySqlCompareValues<MySqlAliasTable<TTable, TAlias>>>[N]): SQL;
    orEq(values: MySqlCompareValues<TTable>): SQL | undefined;
    orNe(values: MySqlCompareValues<TTable>): SQL | undefined;
    orGt(values: MySqlCompareValues<TTable>): SQL | undefined;
    orGte(values: MySqlCompareValues<TTable>): SQL | undefined;
    orLt(values: MySqlCompareValues<TTable>): SQL | undefined;
    orLte(values: MySqlCompareValues<TTable>): SQL | undefined;
    orInArray(values: MySqlArrayCompareValues<TTable>): SQL | undefined;
    orNotInArray(values: MySqlArrayCompareValues<TTable>): SQL | undefined;
    orBetween(values: MySqlRangeCompareValues<TTable>): SQL | undefined;
    orNotBetween(values: MySqlRangeCompareValues<TTable>): SQL | undefined;
    orIlike(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    orNotIlike(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    orLike(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    orNotLike(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    orIsNull(names: MySqlNullConditionInput<TTable>): SQL | undefined;
    orIsNotNull(names: MySqlNullConditionInput<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * ne
     * ******************************************************************************************************************/
    ne(values: MySqlCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * gt
     * ******************************************************************************************************************/
    gt(values: MySqlCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * gte
     * ******************************************************************************************************************/
    gte(values: MySqlCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * lt
     * ******************************************************************************************************************/
    lt(values: MySqlCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * lte
     * ******************************************************************************************************************/
    lte(values: MySqlCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * lte
     * ******************************************************************************************************************/
    inArray(values: MySqlArrayCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * notInArray
     * ******************************************************************************************************************/
    notInArray(values: MySqlArrayCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * between
     * ******************************************************************************************************************/
    between(values: MySqlRangeCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * notBetween
     * ******************************************************************************************************************/
    notBetween(values: MySqlRangeCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * like
     * ******************************************************************************************************************/
    ilike(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    notIlike(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    like(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * notLike
     * ******************************************************************************************************************/
    notLike(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * isNull
     * ******************************************************************************************************************/
    isNull(name: MySqlColumnName<TTable>): SQL;
    isNull(names: MySqlNullConditionInput<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * isNotNull
     * ******************************************************************************************************************/
    isNotNull(name: MySqlColumnName<TTable>): SQL;
    isNotNull(names: MySqlNullConditionInput<TTable>): SQL | undefined;
    /********************************************************************************************************************
     * and
     * ******************************************************************************************************************/
    and(options: MySqlAndConditions<TTable>): SQL | undefined;
    and(...conditions: (SQLWrapper | false | undefined)[]): SQL | undefined;
    /********************************************************************************************************************
     * or
     * ******************************************************************************************************************/
    or(options: MySqlOrConditions<TTable>): SQL | undefined;
    or(...conditions: (SQLWrapper | false | undefined)[]): SQL | undefined;
}
/********************************************************************************************************************
 * types
 * ******************************************************************************************************************/
type SelectQueryBase<TTable extends MySqlTable | Subquery, TSelection extends FieldSet | undefined> = MySqlAsyncSelectBase<GetSelectTableName<TTable>, TSelection extends undefined ? SourceSelection<TTable> : AliasedSelection<NonNullable<TSelection>>, 'partial'>;
type TableWhere<TTable extends MySqlTable | Subquery> = SQL | false | undefined | ((query: SelectConditionQuery<TTable>) => SQL | false | undefined);
type OrderByValue = MySqlColumn | SQL | SQL.Aliased;
type OptionalOrderByValue = OrderByValue | false | undefined;
type OrderByInput = OptionalOrderByValue | readonly OptionalOrderByValue[];
type SelectOrderByQuery<TTable extends MySqlTable | Subquery> = {
    readonly t: TTable;
    asc(name: SourceColumnName<TTable>, ...names: SourceColumnName<TTable>[]): SQL | SQL[];
    desc(name: SourceColumnName<TTable>, ...names: SourceColumnName<TTable>[]): SQL | SQL[];
};
type OrderByCallback<TTable extends MySqlTable | Subquery> = (query: SelectOrderByQuery<TTable>) => OrderByInput | readonly OrderByInput[];
type GroupByCallback<TTable extends MySqlTable | Subquery, TSelection extends FieldSet | undefined> = (aliases: SelectQueryBase<TTable, TSelection>['_']['selection']) => OrderByValue | OrderByValue[];
type HavingCondition<TTable extends MySqlTable | Subquery, TSelection extends FieldSet | undefined> = SQL | undefined | ((aliases: SelectQueryBase<TTable, TSelection>['_']['selection']) => SQL | undefined);
type OrderByPreserved<TQuery, TTable extends MySqlTable | Subquery> = Omit<TQuery, 'orderBy'> & {
    orderBy(builder: OrderByCallback<TTable>): Omit<OrderByPreserved<TQuery, TTable>, 'orderBy'>;
    orderBy(...columns: OrderByInput[]): Omit<OrderByPreserved<TQuery, TTable>, 'orderBy'>;
};
type SelectSetOperatorMethod<TQuery extends {
    readonly _: {
        readonly result: any[];
    };
    union: (...args: any[]) => any;
}, TTable extends MySqlTable | Subquery> = <TValue extends MySqlSetOperatorWithResult<TQuery['_']['result']>>(rightSelection: ((setOperators: GetMySqlSetOperators) => SetOperatorRightSelect<TValue, TQuery['_']['result']>) | SetOperatorRightSelect<TValue, TQuery['_']['result']>) => OrderByPreserved<ReturnType<TQuery['union']>, TTable>;
type DynamicSelect<TQuery extends {
    readonly _: {
        readonly selection: unknown;
    };
    $dynamic: (...args: any[]) => any;
}, TTable extends MySqlTable | Subquery> = Omit<ReturnType<TQuery['$dynamic']>, 'where' | 'groupBy' | 'orderBy' | 'having' | 'limit' | 'offset' | '$dynamic'> & {
    where(condition: TableWhere<TTable>): DynamicSelect<TQuery, TTable>;
    groupBy(builder: (aliases: TQuery['_']['selection']) => OrderByValue | OrderByValue[]): DynamicSelect<TQuery, TTable>;
    groupBy(...columns: OrderByValue[]): DynamicSelect<TQuery, TTable>;
    orderBy(builder: OrderByCallback<TTable>): DynamicSelect<TQuery, TTable>;
    orderBy(...columns: OrderByInput[]): DynamicSelect<TQuery, TTable>;
    having(condition: SQL | undefined | ((aliases: TQuery['_']['selection']) => SQL | undefined)): DynamicSelect<TQuery, TTable>;
    limit(value: number | Placeholder): DynamicSelect<TQuery, TTable>;
    offset(value: number | Placeholder): DynamicSelect<TQuery, TTable>;
    $dynamic(): DynamicSelect<TQuery, TTable>;
};
type Joinable = MySqlTable | Subquery | MySqlViewBase | SQL;
type JoinConditionValues<TJoinedTable extends Joinable> = TJoinedTable extends MySqlTable ? MySqlCompareValues<TJoinedTable> : TJoinedTable extends Subquery<string, infer TFields> ? {
    [K in keyof TFields]?: unknown;
} : never;
type JoinConditionQuery<TTable extends MySqlTable | Subquery, TJoinedTable extends Joinable> = TJoinedTable extends MySqlTable ? Omit<SelectConditionQuery<TJoinedTable>, 't'> & {
    readonly t: TTable;
} : {
    readonly t: TTable;
    eq(values: JoinConditionValues<TJoinedTable>): SQL | undefined;
};
type JoinCondition<TTable extends MySqlTable | Subquery, TSelection extends FieldSet | undefined, TJoinedTable extends Joinable> = TJoinedTable extends MySqlTable | Subquery ? SQL | undefined | ((query: JoinConditionQuery<TTable, TJoinedTable>) => SQL | undefined) : SQL | undefined | ((aliases: SelectQueryBase<TTable, TSelection>['_']['selection']) => SQL | undefined);
type RestoreSelect<T extends {
    readonly _: AnyMySqlSelectQueryBuilder['_'];
}> = MySqlSelectKind<T['_']['hkt'], T['_']['tableName'], T['_']['selection'], T['_']['selectMode'], T['_']['nullabilityMap'], false, T['_']['excludedMethods'], T['_']['result'], T['_']['selectedFields']>;
type JoinedQuery<TQuery extends AnyMySqlSelectQueryBuilder, TKind extends 'inner' | 'left' | 'right' | 'cross', TJoinedTable extends Joinable> = MySqlJoin<TQuery, false, TKind, TJoinedTable> extends infer TNext extends {
    readonly _: AnyMySqlSelectQueryBuilder['_'];
} ? RestoreSelect<TNext> : never;
type RowRemovingSelectMethod = 'groupBy' | 'having' | 'offset' | 'limit';
type PreserveSelectClauses<TCurrent, TNext> = Omit<TNext, Exclude<RowRemovingSelectMethod, keyof TCurrent>>;
type SelectClauseMethods<TTable extends MySqlTable | Subquery, TSelection extends FieldSet | undefined> = {
    where<TCurrent>(this: TCurrent, condition: TableWhere<TTable>): Omit<TCurrent, 'where'>;
    having<TCurrent>(this: TCurrent, condition: HavingCondition<TTable, TSelection>): Omit<TCurrent, 'having'>;
    groupBy<TCurrent>(this: TCurrent, builder: GroupByCallback<TTable, TSelection>): Omit<TCurrent, 'groupBy'>;
    groupBy<TCurrent>(this: TCurrent, ...columns: OrderByValue[]): Omit<TCurrent, 'groupBy'>;
    orderBy<TCurrent>(this: TCurrent, builder: OrderByCallback<TTable>): Omit<TCurrent, 'orderBy'>;
    orderBy<TCurrent>(this: TCurrent, ...columns: OrderByInput[]): Omit<TCurrent, 'orderBy'>;
    limit<TCurrent = SelectFrom<TTable, TSelection>>(this: TCurrent, value: number | Placeholder): Omit<TCurrent, 'limit'>;
    offset<TCurrent = SelectFrom<TTable, TSelection>>(this: TCurrent, value: number | Placeholder): Omit<TCurrent, 'offset'>;
};
type JoinedSelect<TTable extends MySqlTable | Subquery, TSelection extends FieldSet | undefined, TJoinedTable extends Joinable, TKind extends 'inner' | 'left' | 'right' | 'cross', TQuery extends AnyMySqlSelectQueryBuilder> = Omit<MySqlJoin<TQuery, false, TKind, TJoinedTable>, 'where' | 'having' | 'groupBy' | 'orderBy' | 'limit' | 'offset' | keyof SelectJoinMethods<TTable, TSelection, JoinedQuery<TQuery, TKind, TJoinedTable>>> & SelectJoinMethods<TTable, TSelection, JoinedQuery<TQuery, TKind, TJoinedTable>> & SelectClauseMethods<TTable, TSelection>;
type SelectJoinMethods<TTable extends MySqlTable | Subquery, TSelection extends FieldSet | undefined, TQuery extends AnyMySqlSelectQueryBuilder = SelectQueryBase<TTable, TSelection>> = {
    innerJoin<TCurrent, TJoinedTable extends Joinable>(this: TCurrent, table: TJoinedTable, on: JoinCondition<TTable, TSelection, TJoinedTable>): PreserveSelectClauses<TCurrent, JoinedSelect<TTable, TSelection, TJoinedTable, 'inner', TQuery>>;
    leftJoin<TCurrent, TJoinedTable extends Joinable>(this: TCurrent, table: TJoinedTable, on: JoinCondition<TTable, TSelection, TJoinedTable>): PreserveSelectClauses<TCurrent, JoinedSelect<TTable, TSelection, TJoinedTable, 'left', TQuery>>;
    rightJoin<TCurrent, TJoinedTable extends Joinable>(this: TCurrent, table: TJoinedTable, on: JoinCondition<TTable, TSelection, TJoinedTable>): PreserveSelectClauses<TCurrent, JoinedSelect<TTable, TSelection, TJoinedTable, 'right', TQuery>>;
    crossJoin<TCurrent, TJoinedTable extends Joinable>(this: TCurrent, table: TJoinedTable): PreserveSelectClauses<TCurrent, JoinedSelect<TTable, TSelection, TJoinedTable, 'cross', TQuery>>;
};
export type SelectCountFrom<TTable extends MySqlTable, TName extends string | undefined> = SelectFrom<TTable, TName extends string ? Record<TName, CountSelection> : {
    cnt: CountSelection;
}>;
export type SelectFrom<TTable extends MySqlTable | Subquery, TSelection extends FieldSet | undefined> = Omit<SelectQueryBase<TTable, TSelection>, 'where' | 'having' | 'groupBy' | 'orderBy' | 'limit' | 'offset' | '$dynamic' | 'union' | 'unionAll' | 'intersect' | 'except' | keyof SelectJoinMethods<TTable, TSelection>> & SelectJoinMethods<TTable, TSelection> & SelectClauseMethods<TTable, TSelection> & {
    $dynamic(): DynamicSelect<SelectQueryBase<TTable, TSelection>, TTable>;
    union: SelectSetOperatorMethod<SelectQueryBase<TTable, TSelection>, TTable>;
    unionAll: SelectSetOperatorMethod<SelectQueryBase<TTable, TSelection>, TTable>;
    intersect: SelectSetOperatorMethod<SelectQueryBase<TTable, TSelection>, TTable>;
    except: SelectSetOperatorMethod<SelectQueryBase<TTable, TSelection>, TTable>;
};
type FindResult<TTable extends MySqlTable, TSelection extends FieldSet | undefined> = Awaited<SelectFrom<TTable, TSelection>>[number] | undefined;
type WhereQueryEq<TTable extends MySqlTable> = {
    (values: MySqlCompareValues<TTable>): SQL | undefined;
    <N extends MySqlColumnName<TTable>>(name: N, value: Required<MySqlCompareValues<TTable>>[N]): SQL;
    <TAlias extends string, N extends MySqlColumnName<MySqlAliasTable<TTable, TAlias>>>(table: MySqlAliasTable<TTable, TAlias>, name: N, value: Required<MySqlCompareValues<MySqlAliasTable<TTable, TAlias>>>[N]): SQL;
};
type QueryTable<TQuery> = TQuery extends {
    readonly t: infer TTable extends MySqlTable;
} ? TTable : never;
type WhereQuery<TQuery> = Omit<Pick<TQuery, Extract<keyof TQuery, 't' | 'eq' | 'ne' | 'orEq' | 'orNe' | 'orGt' | 'orGte' | 'orLt' | 'orLte' | 'orInArray' | 'orNotInArray' | 'orBetween' | 'orNotBetween' | 'orIlike' | 'orNotIlike' | 'orLike' | 'orNotLike' | 'orIsNull' | 'orIsNotNull' | 'gt' | 'gte' | 'lt' | 'lte' | 'inArray' | 'notInArray' | 'between' | 'notBetween' | 'ilike' | 'notIlike' | 'like' | 'notLike' | 'isNull' | 'isNotNull' | 'and' | 'or'>>, 'eq'> & {
    eq: WhereQueryEq<QueryTable<TQuery>>;
};
type SelectConditionQuery<TSource extends MySqlTable | Subquery> = TSource extends MySqlTable ? TableConditionQuery<TSource> : TSource extends Subquery ? SubqueryConditionQuery<TSource> : never;
type BaseTableConditionQuery<TTable extends MySqlTable> = {
    readonly t: TTable;
    eq(values: MySqlCompareValues<TTable>): SQL | undefined;
    ne(values: MySqlCompareValues<TTable>): SQL | undefined;
    gt(values: MySqlCompareValues<TTable>): SQL | undefined;
    gte(values: MySqlCompareValues<TTable>): SQL | undefined;
    lt(values: MySqlCompareValues<TTable>): SQL | undefined;
    lte(values: MySqlCompareValues<TTable>): SQL | undefined;
    inArray(values: MySqlArrayCompareValues<TTable>): SQL | undefined;
    notInArray(values: MySqlArrayCompareValues<TTable>): SQL | undefined;
    between(values: MySqlRangeCompareValues<TTable>): SQL | undefined;
    notBetween(values: MySqlRangeCompareValues<TTable>): SQL | undefined;
    ilike(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    notIlike(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    like(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    notLike(values: MySqlPatternCompareValues<TTable>): SQL | undefined;
    isNull(names: MySqlNullConditionInput<TTable>): SQL | undefined;
    isNotNull(names: MySqlNullConditionInput<TTable>): SQL | undefined;
    and(options: MySqlAndConditions<TTable>): SQL | undefined;
    and(...conditions: (SQLWrapper | false | undefined)[]): SQL | undefined;
    or(options: MySqlOrConditions<TTable>): SQL | undefined;
    or(...conditions: (SQLWrapper | false | undefined)[]): SQL | undefined;
};
type TableConditionQuery<TTable extends MySqlTable> = BaseTableConditionQuery<TTable> & {
    [K in keyof Omit<BaseTableConditionQuery<TTable>, 't' | 'and' | 'or'> as `or${Capitalize<K & string>}`]: BaseTableConditionQuery<TTable>[K];
};
type BaseWhere<TQuery> = SQL | undefined | ((query: WhereQuery<TQuery>) => SQL | undefined);
type FieldSet = SelectedFields<MySqlColumn, MySqlTable>;
declare const countSelectionMarker: unique symbol;
type CountSelection = SQL<number> & {
    readonly [countSelectionMarker]: true;
};
type CountAliased = SQL.Aliased<number> & {
    readonly [countSelectionMarker]: true;
};
type AliasedSelection<T extends FieldSet> = {
    [K in keyof T]: T[K] extends CountSelection ? CountAliased : T[K] extends SQL<infer D> ? SQL.Aliased<D> : T[K];
};
type MixedSelection<TTable extends MySqlTable> = Record<string, FieldSet[string] | MySqlColumnName<TTable> | SQLWrapper>;
type ResolveMixedSelection<TTable extends MySqlTable, TSelection> = {
    [K in keyof TSelection]: TSelection[K] extends MySqlColumnName<TTable> ? TTable['_']['columns'][TSelection[K]] : TSelection[K] extends MySqlColumn ? TSelection[K] : TSelection[K] extends {
        _: {
            result: unknown;
        };
    } ? SQL.Aliased<SelectBuilderFieldData<TSelection[K]>> : TSelection[K] extends SQLWrapper<infer TData> ? SQL.Aliased<TData> : Extract<TSelection[K], FieldSet[string]>;
};
type SelectBuilderFieldData<TBuilder> = TBuilder extends {
    _: {
        result: unknown;
    };
} ? Awaited<TBuilder> extends readonly (infer TRow)[] ? TRow extends Record<string, unknown> ? TRow[keyof TRow] : unknown : unknown : unknown;
type StringColumnSelection<TTable extends MySqlTable> = Record<string, keyof TTable['_']['columns'] & string>;
type StringColumnSelectionFields<TTable extends MySqlTable, TSelection extends StringColumnSelection<TTable>> = {
    [K in keyof TSelection]: TTable['_']['columns'][TSelection[K]] extends MySqlColumn<infer TConfig> ? SQL.Aliased<TConfig['data']> : never;
};
type FieldInput = FieldSet | false | undefined;
type SelectFieldInput<TTable extends MySqlTable> = FieldInput | MixedSelection<TTable>;
type FieldsQuery<TTable extends MySqlTable> = {
    readonly t: TTable;
    columns(): MySqlSelectedTableColumns<TTable>;
    columns<N extends MySqlColumnSelectionName<TTable>>(...names: N[]): MySqlSelectedNamedColumnUnion<TTable, N>;
    min: MySqlQuery<TTable>['min'];
    max: MySqlQuery<TTable>['max'];
};
type Fields<TQuery, TSelection> = TSelection | ((query: TQuery) => TSelection);
export type SelectInput<TTable extends MySqlTable> = readonly (SelectFieldInput<TTable> | MySqlColumnSelectionName<TTable>)[] | MixedSelection<TTable> | ((query: FieldsQuery<TTable>) => FieldSet | readonly SelectFieldInput<TTable>[]);
export type ResolveSelectInput<TTable extends MySqlTable, T> = T extends undefined ? undefined : T extends (...args: never[]) => infer R ? R extends readonly SelectFieldInput<TTable>[] ? MergeSelectFields<TTable, R> : Extract<R, FieldSet> : T extends readonly (SelectFieldInput<TTable> | MySqlColumnSelectionName<TTable>)[] ? MergeSelectFields<TTable, SelectNamedFields<TTable, T>> : T extends StringColumnSelection<TTable> ? StringColumnSelectionFields<TTable, T> : ResolveMixedSelection<TTable, T>;
type SourceSelection<T extends MySqlTable | Subquery> = T extends MySqlTable ? MySqlSelectedTableColumns<T> : T extends Subquery ? T['_']['selectedFields'] : never;
type SourceColumnName<T extends MySqlTable | Subquery> = T extends MySqlTable ? MySqlColumnName<T> : keyof SourceSelection<T> & string;
type SubqueryFieldsQuery<T extends Subquery> = {
    readonly t: T;
    columns(): T['_']['selectedFields'];
    columns<N extends keyof T['_']['selectedFields'] & string>(...names: N[]): Pick<T['_']['selectedFields'], N>;
    min<N extends keyof T['_']['selectedFields'] & string>(name: N): SQL<SubqueryFieldData<T['_']['selectedFields'][N]> | null>;
    min<TResult>(name: keyof T['_']['selectedFields'] & string): SQL<TResult>;
    max<N extends keyof T['_']['selectedFields'] & string>(name: N): SQL<SubqueryFieldData<T['_']['selectedFields'][N]> | null>;
    max<TResult>(name: keyof T['_']['selectedFields'] & string): SQL<TResult>;
};
type SubquerySelection<T extends Subquery> = Record<string, FieldSet[string] | SourceColumnName<T> | SQLWrapper>;
type SubqueryFieldInput<T extends Subquery> = SubquerySelection<T> | false | undefined;
export type SubquerySelectInput<T extends Subquery> = readonly (SubqueryFieldInput<T> | SourceColumnName<T>)[] | SubquerySelection<T> | ((query: SubqueryFieldsQuery<T>) => SubquerySelection<T> | readonly SubqueryFieldInput<T>[]);
export type ResolveSubquerySelectInput<T extends Subquery, V> = Extract<ResolvedSubqueryInput<T, V>, FieldSet | undefined>;
type ResolvedSubqueryInput<T extends Subquery, V> = V extends undefined ? undefined : V extends (...args: never[]) => infer R ? ResolvedSubqueryInput<T, R> : V extends readonly unknown[] ? MergeFields<{
    [I in keyof V]: ResolveSubqueryField<T, V[I]>;
}> : ResolveSubqueryField<T, V>;
type ResolveSubqueryField<T extends Subquery, V> = V extends SourceColumnName<T> ? Extract<Pick<T['_']['selectedFields'], V>, FieldSet> : V extends SubquerySelection<T> ? Extract<{
    [K in keyof V]: ResolveSubqueryFieldValue<T, V[K]>;
}, FieldSet> : Extract<V, FieldInput>;
type ResolveSubqueryFieldValue<T extends Subquery, V> = V extends SourceColumnName<T> ? T['_']['selectedFields'][V] : V extends FieldSet[string] ? V : V extends SQLWrapper<infer D> ? V extends {
    _: {
        result: unknown;
    };
} ? SQL.Aliased<SelectBuilderFieldData<V> | ScalarSubqueryNull<V>> : SQL.Aliased<D> : never;
type ScalarSubqueryNull<T> = T extends {
    _: {
        selection: infer S;
        dynamic: false;
    };
} & Record<RowRemovingSelectMethod, unknown> ? S[keyof S] extends CountAliased ? never : null : null;
type SubqueryFieldData<F> = F extends MySqlColumn ? F['_']['data'] | (F['_']['notNull'] extends true ? never : null) : F extends SQL<infer D> | SQL.Aliased<infer D> ? D : unknown;
type SubqueryValues<T extends Subquery> = {
    [K in keyof T['_']['selectedFields']]?: SubqueryFieldData<T['_']['selectedFields'][K]> | SQLWrapper;
};
type SubqueryArrayValues<T extends Subquery> = {
    [K in keyof T['_']['selectedFields']]?: (NonNullable<SubqueryFieldData<T['_']['selectedFields'][K]>> | SQLWrapper)[] | SQLWrapper;
};
type SubqueryRangeValues<T extends Subquery> = {
    [K in keyof T['_']['selectedFields']]?: [
        NonNullable<SubqueryFieldData<T['_']['selectedFields'][K]>> | SQLWrapper,
        NonNullable<SubqueryFieldData<T['_']['selectedFields'][K]>> | SQLWrapper
    ];
};
type SubqueryPatternValues<T extends Subquery> = {
    [K in keyof T['_']['selectedFields'] as NonNullable<SubqueryFieldData<T['_']['selectedFields'][K]>> extends string ? K : never]?: string;
};
type SubqueryAtomicMethods<T extends Subquery> = Pick<{
    [K in 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte']: (values: SubqueryValues<T>) => SQL | undefined;
} & {
    [K in 'inArray' | 'notInArray']: (values: SubqueryArrayValues<T>) => SQL | undefined;
} & {
    [K in 'between' | 'notBetween']: (values: SubqueryRangeValues<T>) => SQL | undefined;
} & {
    [K in 'like' | 'notLike' | 'ilike' | 'notIlike']: (values: SubqueryPatternValues<T>) => SQL | undefined;
} & {
    isNull(names: SourceColumnName<T> | undefined | readonly (SourceColumnName<T> | undefined)[]): SQL | undefined;
    isNotNull(names: SourceColumnName<T> | undefined | readonly (SourceColumnName<T> | undefined)[]): SQL | undefined;
}, 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'inArray' | 'notInArray' | 'between' | 'notBetween' | 'like' | 'notLike' | 'ilike' | 'notIlike' | 'isNull' | 'isNotNull'>;
type SubqueryAtomicConditions<T extends Subquery> = {
    [K in keyof SubqueryAtomicMethods<T>]?: Parameters<SubqueryAtomicMethods<T>[K]>[0];
} & {
    [K in keyof SubqueryAtomicMethods<T> as `or${Capitalize<K & string>}`]?: Parameters<SubqueryAtomicMethods<T>[K]>[0];
};
type SubqueryAndConditions<T extends Subquery> = SubqueryAtomicConditions<T> & {
    or?: SubqueryOrConditions<T>;
};
type SubqueryOrConditions<T extends Subquery> = SubqueryAtomicConditions<T> & {
    and?: SubqueryAndConditions<T>;
};
type BaseSubqueryConditionQuery<T extends Subquery> = {
    readonly t: T;
} & {
    [K in 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte']: (values: SubqueryValues<T>) => SQL | undefined;
} & {
    [K in 'inArray' | 'notInArray']: (values: SubqueryArrayValues<T>) => SQL | undefined;
} & {
    [K in 'between' | 'notBetween']: (values: SubqueryRangeValues<T>) => SQL | undefined;
} & {
    [K in 'like' | 'notLike' | 'ilike' | 'notIlike']: (values: SubqueryPatternValues<T>) => SQL | undefined;
} & {
    isNull(names: SourceColumnName<T> | undefined | readonly (SourceColumnName<T> | undefined)[]): SQL | undefined;
    isNotNull(names: SourceColumnName<T> | undefined | readonly (SourceColumnName<T> | undefined)[]): SQL | undefined;
    and(values: SubqueryAndConditions<T>): SQL | undefined;
    and(...conditions: (SQLWrapper | false | undefined)[]): SQL | undefined;
    or(values: SubqueryOrConditions<T>): SQL | undefined;
    or(...conditions: (SQLWrapper | false | undefined)[]): SQL | undefined;
};
type SubqueryConditionQuery<T extends Subquery> = BaseSubqueryConditionQuery<T> & {
    [K in keyof Omit<BaseSubqueryConditionQuery<T>, 't' | 'and' | 'or'> as `or${Capitalize<K & string>}`]: BaseSubqueryConditionQuery<T>[K];
};
type NamedFields<TTable extends MySqlTable, T extends readonly (FieldInput | MySqlColumnSelectionName<TTable>)[]> = {
    [I in keyof T]: T[I] extends MySqlColumnSelectionName<TTable> ? MySqlSelectedNamedColumns<TTable, readonly [T[I]]> : Extract<T[I], FieldInput>;
};
type SelectNamedFields<TTable extends MySqlTable, T extends readonly (SelectFieldInput<TTable> | MySqlColumnSelectionName<TTable>)[]> = {
    [I in keyof T]: T[I] extends MySqlColumnSelectionName<TTable> ? MySqlSelectedNamedColumns<TTable, readonly [T[I]]> : T[I] extends SelectFieldInput<TTable> ? T[I] : never;
};
type ResolveSelectField<TTable extends MySqlTable, TField> = TField extends FieldSet ? TField : TField extends MixedSelection<TTable> ? ResolveMixedSelection<TTable, TField> : never;
type MergeSelectFields<TTable extends MySqlTable, T extends readonly unknown[], Result = {}> = T extends readonly [
    infer First,
    ...infer Rest
] ? MergeSelectFields<TTable, Rest, First extends FieldSet | MixedSelection<TTable> ? Omit<Result, keyof First> & ResolveSelectField<TTable, First> : Result> : number extends T['length'] ? ResolveSelectField<TTable, Exclude<T[number], false | undefined>> : Result extends unknown ? {
    [P in keyof Result]: Result[P];
} : never;
type MergeField<First, Result> = First extends FieldSet ? Result extends unknown ? Omit<Result, keyof First> & First : never : Result;
type MergeFields<T extends readonly FieldInput[], Result = {}> = T extends readonly [
    infer First extends FieldInput,
    ...infer Rest extends readonly FieldInput[]
] ? MergeFields<Rest, MergeField<First, Result>> : number extends T['length'] ? Exclude<T[number], false | undefined> : Result extends unknown ? {
    [P in keyof Result]: Result[P];
} : never;
type PrimaryKeyNames<T extends MySqlTable> = {
    [P in keyof T['_']['columns']]: T['_']['columns'][P]['_'] extends {
        isPrimaryKey: true;
    } ? P : never;
}[keyof T['_']['columns']];
type PrimaryKeyObject<T extends MySqlTable> = {
    [P in PrimaryKeyNames<T>]: T['_']['columns'][P]['_']['data'];
};
type IsUnion<T, U = T> = T extends U ? ([U] extends [T] ? false : true) : never;
type PrimaryKeyInput<T extends MySqlTable> = [PrimaryKeyNames<T>] extends [never] ? never : IsUnion<PrimaryKeyNames<T>> extends true ? PrimaryKeyObject<T> : PrimaryKeyObject<T> | PrimaryKeyObject<T>[PrimaryKeyNames<T>];
type AutoIncrementKeys<TTable extends MySqlTable> = {
    [P in keyof TTable['_']['columns']]: TTable['_']['columns'][P]['_'] extends {
        isAutoincrement: true;
    } ? P : never;
}[keyof TTable['_']['columns']];
type HasAutoIncrement<TTable extends MySqlTable> = [AutoIncrementKeys<TTable>] extends [never] ? false : true;
type AddResult<TTable extends MySqlTable> = HasAutoIncrement<TTable> extends true ? number : undefined;
export {};
