import * as native from 'drizzle-orm';
import { MySqlTable } from 'drizzle-orm/mysql-core';
import type { Column, SQL, SQLWrapper } from 'drizzle-orm';
import type {
  MySqlAndConditions,
  MySqlColumnName,
  MySqlConditions,
  MySqlNullConditionInput,
  MySqlOrConditions,
} from './@types/index';

export function createConditions<TSchema extends Record<string, MySqlTable>>(schema: TSchema) {
  /********************************************************************************************************************
   * ValueOperators
   * ******************************************************************************************************************/
  type ValueOperators = Exclude<
    keyof MySqlConditions<MySqlTable>,
    'isNull' | 'isNotNull' | 'and' | 'or' | `or${string}`
  >;
  type SchemaKey = keyof TSchema & string;
  type TableInput = MySqlTable | SchemaKey;

  const resolveTable = (table: TableInput): MySqlTable => {
    if (typeof table !== 'string') return table;
    if (!Object.hasOwn(schema, table)) {
      throw new Error(`Condition: unknown table "${table}".`);
    }
    return schema[table]!;
  };

  const getColumn = (table: MySqlTable, name: string): Column => {
    const columns = native.getTableColumns<MySqlTable>(table);
    if (!Object.hasOwn(columns, name)) {
      throw new Error(`Condition: unknown column "${name}".`);
    }
    return columns[name]!;
  };

  const recordEntries = (values: unknown): [string, unknown][] => {
    if (typeof values !== 'object' || values === null || Array.isArray(values)) {
      throw new Error('Condition: expected a column/value object.');
    }
    return Object.entries(values);
  };

  const isSQLWrapper = (value: unknown): value is SQLWrapper =>
    typeof value === 'object' && value !== null && 'getSQL' in value && typeof value.getSQL === 'function';

  const insensitivePattern = (column: SQLWrapper, value: string | SQLWrapper, negate = false): SQL =>
    native.sql`convert(${column} using utf8mb4) collate utf8mb4_general_ci ${native.sql.raw(negate ? 'not like' : 'like')} convert(${value} using utf8mb4) collate utf8mb4_general_ci`;

  const compareValue = (column: Column, value: unknown, operator: ValueOperators): SQL => {
    if (value === null) {
      if (operator === 'eq') return native.isNull(column);
      if (operator === 'ne') return native.isNotNull(column);
      throw new Error(`${operator}: column "${column.name}" must not be null.`);
    }
    switch (operator) {
      case 'eq':
        return native.eq(column, value);
      case 'ne':
        return native.ne(column, value);
      case 'gt':
        return native.gt(column, value);
      case 'gte':
        return native.gte(column, value);
      case 'lt':
        return native.lt(column, value);
      case 'lte':
        return native.lte(column, value);
      case 'inArray':
      case 'notInArray':
        if (!Array.isArray(value) && !isSQLWrapper(value)) {
          throw new Error(`${operator}: expected an array or a SQL query.`);
        }
        return operator === 'inArray' ? native.inArray(column, value) : native.notInArray(column, value);
      case 'between':
      case 'notBetween':
        if (!Array.isArray(value) || value.length !== 2 || value.some((item) => item == null)) {
          throw new Error(`${operator}: expected two non-null bounds.`);
        }
        return operator === 'between'
          ? native.between(column, value[0], value[1])
          : native.notBetween(column, value[0], value[1]);
      case 'ilike':
      case 'notIlike':
        if (typeof value !== 'string') throw new Error(`${operator}: expected a string pattern.`);
        return insensitivePattern(column, value, operator === 'notIlike');
      default:
        if (typeof value !== 'string') throw new Error(`${operator}: expected a string pattern.`);
        return native[operator](column, value);
    }
  };

  const valueConditions = (table: MySqlTable, values: unknown, operator: ValueOperators): SQL[] => {
    const conditions: SQL[] = [];
    for (const [name, value] of recordEntries(values)) {
      const column = getColumn(table, name);
      if (value !== undefined) conditions.push(compareValue(column, value, operator));
    }
    return conditions;
  };

  type ObjectOperator<TOperator extends keyof MySqlConditions<MySqlTable>> = {
    <T extends MySqlTable>(table: T, values: MySqlConditions<T>[TOperator]): SQL | undefined;
    <K extends SchemaKey>(table: K, values: MySqlConditions<TSchema[K]>[TOperator]): SQL | undefined;
  };

  // Put table/object overloads first so native SQLWrapper signatures do not swallow object-key completions.
  function extendOperator<
    TNative extends (...args: never[]) => SQL | undefined,
    TObject extends (table: MySqlTable, values: never) => SQL | undefined,
  >(original: TNative, objectOperator: TObject): TObject & TNative;
  function extendOperator(
    original: (...args: never[]) => SQL | undefined,
    objectOperator: (table: MySqlTable, values: never) => SQL | undefined
  ): unknown {
    return (...args: unknown[]): SQL | undefined => {
      if (typeof args[0] === 'string' || native.is(args[0], MySqlTable)) {
        const table = typeof args[0] === 'string' ? resolveTable(args[0] as SchemaKey) : args[0];
        return objectOperator(table, args[1] as never);
      }
      return Reflect.apply(original, undefined, args);
    };
  }

  const objectOperator =
    <TOperator extends ValueOperators>(operator: TOperator, join: 'and' | 'or' = 'and'): ObjectOperator<TOperator> =>
    (table: TableInput, values: unknown) =>
      native[join](...valueConditions(resolveTable(table), values, operator));

  type NativeBinaryOperator = {
    <TColumn extends Column, TValue extends native.GetColumnData<TColumn, 'raw'> | native.SQLWrapper | undefined>(
      left: TColumn,
      right: TValue
    ): undefined extends TValue ? SQL | undefined : SQL;
    <T, TValue extends T | native.SQLWrapper | undefined>(
      left: SQL.Aliased<T>,
      right: TValue
    ): undefined extends TValue ? SQL | undefined : SQL;
    <T extends native.SQLWrapper, TValue>(
      left: Exclude<T, MySqlTable>,
      right: TValue
    ): undefined extends TValue ? SQL | undefined : SQL;
  };

  const binaryOperator = <TOperator extends 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte'>(operator: TOperator) =>
    extendOperator(
      ((left: SQLWrapper, right: unknown) =>
        right === undefined ? undefined : native[operator](left, right)) as NativeBinaryOperator,
      objectOperator(operator)
    );

  type OptionalNative<T extends (...args: never[]) => SQL> = T &
    ((
      ...args: Parameters<T> extends [infer A, infer B, infer C]
        ? [A, B | undefined, C | undefined]
        : Parameters<T> extends [infer A, infer B]
          ? [A, B | undefined]
          : never
    ) => SQL | undefined);
  const optionalOperator = <T extends (...args: never[]) => SQL>(original: T): OptionalNative<T> =>
    ((...args: unknown[]) =>
      args.slice(1).some((value) => value === undefined)
        ? undefined
        : Reflect.apply(original, undefined, args)) as unknown as OptionalNative<T>;

  const rangeOperator = (operator: 'between' | 'notBetween', join: 'and' | 'or' = 'and') => {
    const original = native[operator];
    const direct = ((left: SQLWrapper, first: unknown, second?: unknown) => {
      const bounds = Array.isArray(first) && second === undefined ? first : undefined;
      if (bounds) {
        if (bounds.length !== 2) throw new Error(`${operator}: expected two bounds.`);
        return bounds.some((value) => value === undefined) ? undefined : original(left, bounds[0], bounds[1]);
      }
      return first === undefined || second === undefined ? undefined : original(left, first, second);
    }) as OptionalNative<typeof original> & ((left: SQLWrapper, bounds: readonly [unknown, unknown]) => SQL | undefined);
    return extendOperator(direct, objectOperator(operator, join));
  };
  const directNullOperator = (operator: 'isNull' | 'isNotNull') =>
    (...values: (SQLWrapper | undefined)[]): SQL | undefined =>
      native.or(...values.filter((value): value is SQLWrapper => value !== undefined).map((value) => native[operator](value)));

  type NullOperator = {
    <T extends MySqlTable>(table: T, name: MySqlColumnName<T>): SQL;
    <T extends MySqlTable>(table: T, names: MySqlNullConditionInput<T>): SQL | undefined;
    <K extends SchemaKey>(table: K, name: MySqlColumnName<(typeof schema)[K]>): SQL;
    <K extends SchemaKey>(table: K, names: MySqlNullConditionInput<(typeof schema)[K]>): SQL | undefined;
  };

  const nullOperator = (operator: 'isNull' | 'isNotNull', join: 'and' | 'or' = 'and'): NullOperator =>
    ((table: TableInput, input: unknown): SQL | undefined => {
      const names = typeof input === 'string' ? [input] : input === undefined ? [] : input;
      if (!Array.isArray(names)) throw new Error(`${operator}: expected column names.`);
      const conditions: SQL[] = [];
      for (const name of names) {
        if (name === undefined) continue;
        if (typeof name !== 'string') throw new Error(`${operator}: expected a column name.`);
        conditions.push(native[operator](getColumn(resolveTable(table), name)));
      }
      return native[join](...conditions);
    }) as NullOperator;

  type GroupConditions<T extends MySqlTable, TOperator extends 'and' | 'or'> = TOperator extends 'and'
    ? MySqlAndConditions<T>
    : MySqlOrConditions<T>;

  type GroupOperator<TOperator extends 'and' | 'or'> = {
    <T extends MySqlTable>(table: T, options: GroupConditions<T, TOperator>): SQL | undefined;
    <K extends SchemaKey>(table: K, options: GroupConditions<TSchema[K], TOperator>): SQL | undefined;
  };

  const groupOperator =
    <TOperator extends 'and' | 'or'>(operator: TOperator): GroupOperator<TOperator> =>
    (input: TableInput, options: unknown): SQL | undefined => {
      const table = resolveTable(input);
      const sqlConditions: SQL[] = [];
      for (const [name, values] of recordEntries(options)) {
        if (name === operator) {
          throw new Error(`Condition: cannot nest "${operator}" inside itself.`);
        }
        if (!Object.hasOwn(conditions, name)) {
          throw new Error(`Condition: unknown operator "${name}".`);
        }
        if (values === undefined) continue;
        const condition = Reflect.apply(conditions[name as keyof typeof conditions], undefined, [table, values]) as
          | SQL
          | undefined;
        if (condition !== undefined) sqlConditions.push(condition);
      }
      return native[operator](...sqlConditions);
    };

  const logicalOperator = (operator: 'and' | 'or') =>
    extendOperator(
      (...conditions: (native.SQLWrapper | false | undefined)[]): SQL | undefined =>
        native[operator](...conditions.filter((condition) => condition !== false && condition !== undefined)),
      groupOperator(operator)
    );

  const conditions = {
    eq: binaryOperator('eq'),
    ne: binaryOperator('ne'),
    orEq: extendOperator(optionalOperator(native.eq), objectOperator('eq', 'or')),
    orNe: extendOperator(optionalOperator(native.ne), objectOperator('ne', 'or')),
    gt: binaryOperator('gt'),
    gte: binaryOperator('gte'),
    lt: binaryOperator('lt'),
    lte: binaryOperator('lte'),
    inArray: extendOperator(optionalOperator(native.inArray), objectOperator('inArray')),
    notInArray: extendOperator(optionalOperator(native.notInArray), objectOperator('notInArray')),
    between: rangeOperator('between'),
    notBetween: rangeOperator('notBetween'),
    like: extendOperator(optionalOperator(native.like), objectOperator('like')),
    notLike: extendOperator(optionalOperator(native.notLike), objectOperator('notLike')),
    ilike: extendOperator(optionalOperator((column: SQLWrapper, pattern: string | SQLWrapper) => insensitivePattern(column, pattern)), objectOperator('ilike')),
    notIlike: extendOperator(optionalOperator((column: SQLWrapper, pattern: string | SQLWrapper) => insensitivePattern(column, pattern, true)), objectOperator('notIlike')),
    isNull: extendOperator(native.isNull, nullOperator('isNull')),
    isNotNull: extendOperator(native.isNotNull, nullOperator('isNotNull')),
    orGt: extendOperator(optionalOperator(native.gt), objectOperator('gt', 'or')),
    orGte: extendOperator(optionalOperator(native.gte), objectOperator('gte', 'or')),
    orLt: extendOperator(optionalOperator(native.lt), objectOperator('lt', 'or')),
    orLte: extendOperator(optionalOperator(native.lte), objectOperator('lte', 'or')),
    orInArray: extendOperator(optionalOperator(native.inArray), objectOperator('inArray', 'or')),
    orNotInArray: extendOperator(optionalOperator(native.notInArray), objectOperator('notInArray', 'or')),
    orBetween: rangeOperator('between', 'or'),
    orNotBetween: rangeOperator('notBetween', 'or'),
    orLike: extendOperator(optionalOperator(native.like), objectOperator('like', 'or')),
    orNotLike: extendOperator(optionalOperator(native.notLike), objectOperator('notLike', 'or')),
    orIlike: extendOperator(optionalOperator((column: SQLWrapper, pattern: string | SQLWrapper) => insensitivePattern(column, pattern)), objectOperator('ilike', 'or')),
    orNotIlike: extendOperator(optionalOperator((column: SQLWrapper, pattern: string | SQLWrapper) => insensitivePattern(column, pattern, true)), objectOperator('notIlike', 'or')),
    orIsNull: extendOperator(directNullOperator('isNull'), nullOperator('isNull', 'or')),
    orIsNotNull: extendOperator(directNullOperator('isNotNull'), nullOperator('isNotNull', 'or')),
    and: logicalOperator('and'),
    or: logicalOperator('or'),
  };

  return conditions;
}

export type MySqlSchemaConditions<TSchema extends Record<string, MySqlTable>> = ReturnType<
  typeof createConditions<TSchema>
>;
