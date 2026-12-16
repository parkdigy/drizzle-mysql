import { SQL } from 'drizzle-orm';
import type { AnyMySqlColumn } from 'drizzle-orm/mysql-core';
export type MySqlAliasedValue<T> = SQL.Aliased<T> | AnyMySqlColumn<{
    data: T;
}>;
