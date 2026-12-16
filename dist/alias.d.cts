import type { MySqlTable } from 'drizzle-orm/mysql-core';
import type { MySqlAliasTable } from './columns.cjs';
type Abbreviation<S extends string, First extends boolean = true> = S extends `${infer Char}${infer Rest}` ? First extends true ? `${Lowercase<Char>}${Abbreviation<Rest, false>}` : Char extends Uppercase<Char> ? `${Lowercase<Char>}${Abbreviation<Rest, false>}` : Abbreviation<Rest, false> : '';
type AliasInput = string | readonly string[];
type AliasNames<T extends AliasInput> = T extends readonly string[] ? T[number] : T;
type AliasEntry<K extends string, Name> = Name extends string ? {
    table: K;
    name: Name;
} : never;
type AliasEntries<TAliases extends Record<keyof TAliases, AliasInput>> = {
    [K in keyof TAliases & string]: AliasEntry<K, AliasNames<TAliases[K]>>;
}[keyof TAliases & string];
type AliasTables<TSchema extends Record<string, MySqlTable>, TAliases extends Record<keyof TAliases, AliasInput>> = {
    [Entry in AliasEntries<TAliases> as Entry['name']]: MySqlAliasTable<TSchema[Entry['table']], Entry['name']>;
};
export type MySqlAliases<TSchema extends Record<string, MySqlTable>> = {
    <const TAliases extends Partial<Record<keyof TSchema & string, AliasInput>> & Record<keyof TAliases, AliasInput>>(aliases: TAliases & Record<Exclude<keyof TAliases, keyof TSchema & string>, never>): AliasTables<TSchema, TAliases>;
} & {
    [K in keyof TSchema & string]: {
        (alias?: Abbreviation<K>): MySqlAliasTable<TSchema[K], Abbreviation<K>>;
        <TAlias extends string>(alias: TAlias): MySqlAliasTable<TSchema[K], TAlias>;
    };
};
export declare function createAlias<TSchema extends Record<string, MySqlTable>>(schema: TSchema): MySqlAliases<TSchema>;
export {};
