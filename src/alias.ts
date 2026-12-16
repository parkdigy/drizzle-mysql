import type { MySqlTable } from 'drizzle-orm/mysql-core';
import { alias as _alias } from 'drizzle-orm/mysql-core/alias';
import type { MySqlAliasTable } from './columns';

type Abbreviation<S extends string, First extends boolean = true> = S extends `${infer Char}${infer Rest}`
  ? First extends true
    ? `${Lowercase<Char>}${Abbreviation<Rest, false>}`
    : Char extends Uppercase<Char>
      ? `${Lowercase<Char>}${Abbreviation<Rest, false>}`
      : Abbreviation<Rest, false>
  : '';

type AliasInput = string | readonly string[];
type AliasNames<T extends AliasInput> = T extends readonly string[] ? T[number] : T;
type AliasEntry<K extends string, Name> = Name extends string ? { table: K; name: Name } : never;

type AliasEntries<TAliases extends Record<keyof TAliases, AliasInput>> = {
  [K in keyof TAliases & string]: AliasEntry<K, AliasNames<TAliases[K]>>;
}[keyof TAliases & string];

type AliasTables<TSchema extends Record<string, MySqlTable>, TAliases extends Record<keyof TAliases, AliasInput>> = {
  [Entry in AliasEntries<TAliases> as Entry['name']]: MySqlAliasTable<TSchema[Entry['table']], Entry['name']>;
};

export type MySqlAliases<TSchema extends Record<string, MySqlTable>> = {
  <const TAliases extends Partial<Record<keyof TSchema & string, AliasInput>> & Record<keyof TAliases, AliasInput>>(
    aliases: TAliases & Record<Exclude<keyof TAliases, keyof TSchema & string>, never>
  ): AliasTables<TSchema, TAliases>;
} & {
  [K in keyof TSchema & string]: {
    (alias?: Abbreviation<K>): MySqlAliasTable<TSchema[K], Abbreviation<K>>;
    <TAlias extends string>(alias: TAlias): MySqlAliasTable<TSchema[K], TAlias>;
  };
};

export function createAlias<TSchema extends Record<string, MySqlTable>>(schema: TSchema): MySqlAliases<TSchema> {
  type SchemaKey = keyof TSchema & string;
  /********************************************************************************************************************
   * getDefaultAlias
   * ******************************************************************************************************************/
  const getDefaultAlias = (tableName: SchemaKey) =>
    `${tableName[0]}${(tableName.slice(1).match(/[A-Z]/g) ?? []).join('')}`.toLowerCase();

  /********************************************************************************************************************
   * createAlias
   * ******************************************************************************************************************/
  const createAlias =
    <K extends SchemaKey>(tableName: K) =>
    (alias: string = getDefaultAlias(tableName)) =>
      _alias(schema[tableName]!, alias);

  /********************************************************************************************************************
   * alias
   * ******************************************************************************************************************/
  const alias = (aliases: Record<string, AliasInput>) => {
    const tables = new Map<string, MySqlTable>();
    for (const [tableName, input] of Object.entries(aliases)) {
      if (!Object.hasOwn(schema, tableName)) throw new Error(`a: unknown table "${tableName}".`);
      const names = Array.isArray(input) ? input : [input];
      for (const name of names) {
        if (typeof name !== 'string') throw new Error(`a: expected a string alias for table "${tableName}".`);
        if (tables.has(name)) throw new Error(`a: duplicate alias "${name}".`);
        tables.set(name, createAlias(tableName)(name));
      }
    }
    return Object.fromEntries(tables);
  };

  for (const tableName of Object.keys(schema) as SchemaKey[]) {
    Object.defineProperty(alias, tableName, {
      value: createAlias(tableName),
      enumerable: true,
      configurable: true,
      writable: true,
    });
  }

  return alias as MySqlAliases<TSchema>;
}
