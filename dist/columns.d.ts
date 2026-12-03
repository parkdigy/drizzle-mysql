import { Subquery, type SQL } from 'drizzle-orm';
import type { MySqlColumn, MySqlTable, MySqlTableWithColumns } from 'drizzle-orm/mysql-core';
import type { BuildAliasTable } from 'drizzle-orm/mysql-core/query-builders/select.types';
/********************************************************************************************************************
 * MySqlAliasTable
 * ******************************************************************************************************************/
export type MySqlAliasTable<T extends MySqlTable, Alias extends string> = MySqlTableWithColumns<Omit<BuildAliasTable<T, Alias>['_'], 'columns'> & {
    columns: {
        [K in keyof T['_']['columns']]: MySqlColumn<BuildAliasTable<T, Alias>['_']['columns'][K]['_'] & {
            name: T['_']['columns'][K]['_']['name'];
        }>;
    };
}>;
/********************************************************************************************************************
 * MySqlSelectedColumns
 * ******************************************************************************************************************/
export type MySqlSelectedColumns<T extends readonly MySqlColumn[]> = {
    [C in T[number] as C['_']['name']]: C;
};
/********************************************************************************************************************
 * MySqlTableColumns
 * ******************************************************************************************************************/
export type MySqlSelectedTableColumns<T extends MySqlTable> = {
    [K in keyof T['_']['columns'] as string extends T['_']['columns'][K]['_']['name'] ? K : T['_']['columns'][K]['_']['name']]: T['_']['columns'][K];
};
/********************************************************************************************************************
 * MySqlColumnSelectionName
 * ******************************************************************************************************************/
type AsKeyword = 'as' | 'AS' | 'As' | 'aS';
export type MySqlColumnSelectionName<T extends MySqlTable> = (keyof T['_']['columns'] & string) | `${keyof T['_']['columns'] & string} ${AsKeyword} ${string}`;
/********************************************************************************************************************
 * MySqlSelectedNamedColumn
 * ******************************************************************************************************************/
type MySqlColumnForName<T extends MySqlTable, N extends string> = Extract<T['_']['columns'][Extract<N, keyof T['_']['columns']>], MySqlColumn>;
/********************************************************************************************************************
 * MySqlSelectedNamedColumn
 * ******************************************************************************************************************/
type MySqlSelectionKey<T extends MySqlTable, N extends string> = N extends `${string} ${AsKeyword} ${infer Alias}` ? Alias : string extends MySqlColumnForName<T, N>['_']['name'] ? N : MySqlColumnForName<T, N>['_']['name'];
/********************************************************************************************************************
 * MySqlSelectedNamedColumn
 * ******************************************************************************************************************/
type MySqlSelectionValue<T extends MySqlTable, N extends string> = N extends `${infer Name} ${AsKeyword} ${string}` ? SQL.Aliased<MySqlColumnForName<T, Name>['_']['data']> : MySqlColumnForName<T, N>;
/********************************************************************************************************************
 * MySqlSelectedNamedColumn
 * ******************************************************************************************************************/
type MySqlSelectedNamedColumn<T extends MySqlTable, N extends string> = {
    [K in MySqlSelectionKey<T, N>]: MySqlSelectionValue<T, N>;
};
/********************************************************************************************************************
 * MySqlSelectedNamedColumnUnion
 * ******************************************************************************************************************/
export type MySqlSelectedNamedColumnUnion<T extends MySqlTable, N extends string> = {
    [Name in N as MySqlSelectionKey<T, Name>]: MySqlSelectionValue<T, Name>;
};
/********************************************************************************************************************
 * MySqlSelectedNamedColumns
 * ******************************************************************************************************************/
export type MySqlSelectedNamedColumns<T extends MySqlTable, N extends readonly string[], Result = {}> = number extends N['length'] ? {
    [Name in N[number] as MySqlSelectionKey<T, Name>]: MySqlSelectionValue<T, Name>;
} : N extends readonly [infer First extends string, ...infer Rest extends readonly string[]] ? MySqlSelectedNamedColumns<T, Rest, Omit<Result, MySqlSelectionKey<T, First>> & MySqlSelectedNamedColumn<T, First>> : Result;
/********************************************************************************************************************
 * MySqlColumnGroup
 * ******************************************************************************************************************/
type MySqlSubqueryFields<T extends Subquery> = T['_']['selectedFields'];
type MySqlSubqueryColumnName<T extends Subquery> = keyof MySqlSubqueryFields<T> & string;
type MySqlColumnGroup = readonly [MySqlTable | Subquery, ...string[]];
type MySqlGroupColumnName<T extends MySqlColumnGroup[0]> = T extends Subquery ? MySqlSubqueryColumnName<T> : MySqlColumnSelectionName<Extract<T, MySqlTable>>;
/********************************************************************************************************************
 * MySqlGroupColumns
 * ******************************************************************************************************************/
type MySqlGroupColumns<G extends MySqlColumnGroup> = G extends readonly [infer T extends MySqlTable, ...infer N] ? N extends readonly [] ? MySqlSelectedTableColumns<T> : MySqlSelectedNamedColumns<T, Extract<N, readonly string[]>> : G extends readonly [infer T extends Subquery, ...infer N] ? N extends readonly [] ? MySqlSubqueryFields<T> : Pick<MySqlSubqueryFields<T>, Extract<N[number], MySqlSubqueryColumnName<T>>> : never;
/********************************************************************************************************************
 * MySqlMergedGroupColumns
 * ******************************************************************************************************************/
type MySqlMergedGroupColumns<G extends readonly MySqlColumnGroup[], Result = {}> = G extends readonly [
    infer First extends MySqlColumnGroup,
    ...infer Rest extends readonly MySqlColumnGroup[]
] ? MySqlMergedGroupColumns<Rest, Omit<Result, keyof MySqlGroupColumns<First>> & MySqlGroupColumns<First>> : {
    [P in keyof Result]: Result[P];
};
/********************************************************************************************************************
 * MySqlTableColumns
 * ******************************************************************************************************************/
export declare function TableColumns<T extends Subquery, N extends MySqlSubqueryColumnName<T>>(group: readonly [T, ...(N | MySqlSubqueryColumnName<T>)[]]): Pick<MySqlSubqueryFields<T>, N>;
export declare function TableColumns<A extends MySqlTable, const AN extends readonly MySqlColumnSelectionName<A>[], B extends MySqlTable, const BN extends readonly MySqlColumnSelectionName<B>[], C extends MySqlTable, const CN extends readonly MySqlColumnSelectionName<C>[], D extends MySqlTable, const DN extends readonly MySqlColumnSelectionName<D>[], E extends MySqlTable, const EN extends readonly MySqlColumnSelectionName<E>[], F extends MySqlTable, const FN extends readonly MySqlColumnSelectionName<F>[], G extends MySqlTable, const GN extends readonly MySqlColumnSelectionName<G>[], H extends MySqlTable, const HN extends readonly MySqlColumnSelectionName<H>[], I extends MySqlTable, const IN extends readonly MySqlColumnSelectionName<I>[], J extends MySqlTable, const JN extends readonly MySqlColumnSelectionName<J>[]>(a: readonly [A, ...AN], b: readonly [B, ...BN], c: readonly [C, ...CN], d: readonly [D, ...DN], e: readonly [E, ...EN], f: readonly [F, ...FN], g: readonly [G, ...GN], h: readonly [H, ...HN], i: readonly [I, ...IN], j: readonly [J, ...JN]): MySqlMergedGroupColumns<readonly [
    readonly [A, ...AN],
    readonly [B, ...BN],
    readonly [C, ...CN],
    readonly [D, ...DN],
    readonly [E, ...EN],
    readonly [F, ...FN],
    readonly [G, ...GN],
    readonly [H, ...HN],
    readonly [I, ...IN],
    readonly [J, ...JN]
]>;
export declare function TableColumns<A extends MySqlTable, const AN extends readonly MySqlColumnSelectionName<A>[], B extends MySqlTable, const BN extends readonly MySqlColumnSelectionName<B>[], C extends MySqlTable, const CN extends readonly MySqlColumnSelectionName<C>[], D extends MySqlTable, const DN extends readonly MySqlColumnSelectionName<D>[], E extends MySqlTable, const EN extends readonly MySqlColumnSelectionName<E>[], F extends MySqlTable, const FN extends readonly MySqlColumnSelectionName<F>[], G extends MySqlTable, const GN extends readonly MySqlColumnSelectionName<G>[], H extends MySqlTable, const HN extends readonly MySqlColumnSelectionName<H>[], I extends MySqlTable, const IN extends readonly MySqlColumnSelectionName<I>[]>(a: readonly [A, ...AN], b: readonly [B, ...BN], c: readonly [C, ...CN], d: readonly [D, ...DN], e: readonly [E, ...EN], f: readonly [F, ...FN], g: readonly [G, ...GN], h: readonly [H, ...HN], i: readonly [I, ...IN]): MySqlMergedGroupColumns<readonly [
    readonly [A, ...AN],
    readonly [B, ...BN],
    readonly [C, ...CN],
    readonly [D, ...DN],
    readonly [E, ...EN],
    readonly [F, ...FN],
    readonly [G, ...GN],
    readonly [H, ...HN],
    readonly [I, ...IN]
]>;
export declare function TableColumns<A extends MySqlTable, const AN extends readonly MySqlColumnSelectionName<A>[], B extends MySqlTable, const BN extends readonly MySqlColumnSelectionName<B>[], C extends MySqlTable, const CN extends readonly MySqlColumnSelectionName<C>[], D extends MySqlTable, const DN extends readonly MySqlColumnSelectionName<D>[], E extends MySqlTable, const EN extends readonly MySqlColumnSelectionName<E>[], F extends MySqlTable, const FN extends readonly MySqlColumnSelectionName<F>[], G extends MySqlTable, const GN extends readonly MySqlColumnSelectionName<G>[], H extends MySqlTable, const HN extends readonly MySqlColumnSelectionName<H>[]>(a: readonly [A, ...AN], b: readonly [B, ...BN], c: readonly [C, ...CN], d: readonly [D, ...DN], e: readonly [E, ...EN], f: readonly [F, ...FN], g: readonly [G, ...GN], h: readonly [H, ...HN]): MySqlMergedGroupColumns<readonly [
    readonly [A, ...AN],
    readonly [B, ...BN],
    readonly [C, ...CN],
    readonly [D, ...DN],
    readonly [E, ...EN],
    readonly [F, ...FN],
    readonly [G, ...GN],
    readonly [H, ...HN]
]>;
export declare function TableColumns<A extends MySqlTable, const AN extends readonly MySqlColumnSelectionName<A>[], B extends MySqlTable, const BN extends readonly MySqlColumnSelectionName<B>[], C extends MySqlTable, const CN extends readonly MySqlColumnSelectionName<C>[], D extends MySqlTable, const DN extends readonly MySqlColumnSelectionName<D>[], E extends MySqlTable, const EN extends readonly MySqlColumnSelectionName<E>[], F extends MySqlTable, const FN extends readonly MySqlColumnSelectionName<F>[], G extends MySqlTable, const GN extends readonly MySqlColumnSelectionName<G>[]>(a: readonly [A, ...AN], b: readonly [B, ...BN], c: readonly [C, ...CN], d: readonly [D, ...DN], e: readonly [E, ...EN], f: readonly [F, ...FN], g: readonly [G, ...GN]): MySqlMergedGroupColumns<readonly [
    readonly [A, ...AN],
    readonly [B, ...BN],
    readonly [C, ...CN],
    readonly [D, ...DN],
    readonly [E, ...EN],
    readonly [F, ...FN],
    readonly [G, ...GN]
]>;
export declare function TableColumns<A extends MySqlTable, const AN extends readonly MySqlColumnSelectionName<A>[], B extends MySqlTable, const BN extends readonly MySqlColumnSelectionName<B>[], C extends MySqlTable, const CN extends readonly MySqlColumnSelectionName<C>[], D extends MySqlTable, const DN extends readonly MySqlColumnSelectionName<D>[], E extends MySqlTable, const EN extends readonly MySqlColumnSelectionName<E>[], F extends MySqlTable, const FN extends readonly MySqlColumnSelectionName<F>[]>(a: readonly [A, ...AN], b: readonly [B, ...BN], c: readonly [C, ...CN], d: readonly [D, ...DN], e: readonly [E, ...EN], f: readonly [F, ...FN]): MySqlMergedGroupColumns<readonly [
    readonly [A, ...AN],
    readonly [B, ...BN],
    readonly [C, ...CN],
    readonly [D, ...DN],
    readonly [E, ...EN],
    readonly [F, ...FN]
]>;
export declare function TableColumns<A extends MySqlTable, const AN extends readonly MySqlColumnSelectionName<A>[], B extends MySqlTable, const BN extends readonly MySqlColumnSelectionName<B>[], C extends MySqlTable, const CN extends readonly MySqlColumnSelectionName<C>[], D extends MySqlTable, const DN extends readonly MySqlColumnSelectionName<D>[], E extends MySqlTable, const EN extends readonly MySqlColumnSelectionName<E>[]>(a: readonly [A, ...AN], b: readonly [B, ...BN], c: readonly [C, ...CN], d: readonly [D, ...DN], e: readonly [E, ...EN]): MySqlMergedGroupColumns<readonly [readonly [A, ...AN], readonly [B, ...BN], readonly [C, ...CN], readonly [D, ...DN], readonly [E, ...EN]]>;
export declare function TableColumns<A extends MySqlTable, const AN extends readonly MySqlColumnSelectionName<A>[], B extends MySqlTable, const BN extends readonly MySqlColumnSelectionName<B>[], C extends MySqlTable, const CN extends readonly MySqlColumnSelectionName<C>[], D extends MySqlTable, const DN extends readonly MySqlColumnSelectionName<D>[]>(a: readonly [A, ...AN], b: readonly [B, ...BN], c: readonly [C, ...CN], d: readonly [D, ...DN]): MySqlMergedGroupColumns<readonly [readonly [A, ...AN], readonly [B, ...BN], readonly [C, ...CN], readonly [D, ...DN]]>;
export declare function TableColumns<A extends MySqlTable, const AN extends readonly MySqlColumnSelectionName<A>[], B extends MySqlTable, const BN extends readonly MySqlColumnSelectionName<B>[], C extends MySqlTable, const CN extends readonly MySqlColumnSelectionName<C>[]>(a: readonly [A, ...AN], b: readonly [B, ...BN], c: readonly [C, ...CN]): MySqlMergedGroupColumns<readonly [readonly [A, ...AN], readonly [B, ...BN], readonly [C, ...CN]]>;
export declare function TableColumns<A extends MySqlTable, const AN extends readonly MySqlColumnSelectionName<A>[], B extends MySqlTable, const BN extends readonly MySqlColumnSelectionName<B>[]>(a: readonly [A, ...AN], b: readonly [B, ...BN]): MySqlMergedGroupColumns<readonly [readonly [A, ...AN], readonly [B, ...BN]]>;
export declare function TableColumns<T extends MySqlTable>(table: T): MySqlSelectedTableColumns<T>;
export declare function TableColumns<T extends MySqlTable, N extends MySqlColumnSelectionName<T>>(table: T, ...names: (N | NoInfer<MySqlColumnSelectionName<T>>)[]): MySqlSelectedNamedColumnUnion<T, N>;
export declare function TableColumns<T extends MySqlTable, N extends string>(table: T, ...names: N[] & MySqlColumnSelectionName<T>[]): Record<string, MySqlColumn | SQL.Aliased>;
export declare function TableColumns<const T extends readonly MySqlColumn[]>(columns: T): MySqlSelectedColumns<T>;
export declare function TableColumns<const T extends readonly [MySqlColumn, ...MySqlColumn[]]>(...columns: T): MySqlSelectedColumns<T>;
export declare function TableColumns<const G extends readonly [MySqlColumnGroup, ...MySqlColumnGroup[]]>(...groups: G & {
    [I in keyof G]: readonly [G[I][0], ...MySqlGroupColumnName<G[I][0]>[]];
}): MySqlMergedGroupColumns<G>;
export declare function TableColumns<T extends Subquery>(subquery: T): MySqlSubqueryFields<T>;
export declare function TableColumns<T extends Subquery, N extends MySqlSubqueryColumnName<T>>(subquery: T, ...names: (N | NoInfer<MySqlSubqueryColumnName<T>>)[]): Pick<MySqlSubqueryFields<T>, N>;
export {};
