'use strict';Object.defineProperty(exports,'__esModule',{value:true});var native=require('drizzle-orm'),mysql=require('mysql2/promise'),mysql2=require('drizzle-orm/mysql2'),codecs=require('drizzle-orm/mysql2/codecs'),mysqlCore=require('drizzle-orm/mysql-core'),node_async_hooks=require('node:async_hooks'),alias=require('drizzle-orm/mysql-core/alias'),common=require('drizzle-orm/mysql-core/columns/common');function _interopNamespaceDefault(e){var n=Object.create(null);if(e){Object.keys(e).forEach(function(k){if(k!=='default'){var d=Object.getOwnPropertyDescriptor(e,k);Object.defineProperty(n,k,d.get?d:{enumerable:true,get:function(){return e[k]}});}})}n.default=e;return Object.freeze(n)}var native__namespace=/*#__PURE__*/_interopNamespaceDefault(native);function createMappedSql(decoder) {
    return (first, ...values) => {
        const expression = Array.isArray(first)
            ? native.sql(first, ...values)
            : native.is(first, native.SQL)
                ? first
                : native.sql `${first}`;
        return expression.mapWith(decoder);
    };
}
const sqlNumber = createMappedSql(Number);
const sqlString = createMappedSql(String);
const sqlBoolean = createMappedSql((value) => Boolean(value));function coalesce(first, second, decoder) {
    const expression = native.sql `coalesce(${first}, ${second})`;
    return decoder === undefined ? expression : expression.mapWith(decoder);
}
function coalesceNumber(first, second) {
    return coalesce(first, second, Number);
}
function coalesceString(first, second) {
    return coalesce(first, second, String);
}
function coalesceBoolean(first, second) {
    return coalesce(first, second, Boolean);
}function sum(expression, decoder) {
    return native__namespace.sum(expression).mapWith(decoder);
}
function sumDistinct(expression, decoder) {
    return native__namespace.sumDistinct(expression).mapWith(decoder);
}
/** 평균을 지정한 매퍼로 변환한다. SQL NULL은 유지된다. */
function avg(expression, decoder) {
    return native__namespace.avg(expression).mapWith(decoder);
}
/** 중복을 제외한 평균을 지정한 매퍼로 변환한다. SQL NULL은 유지된다. */
function avgDistinct(expression, decoder) {
    return native__namespace.avgDistinct(expression).mapWith(decoder);
}
function sumNumber(expression) {
    return sum(expression, Number);
}
function sumBoolean(expression) {
    return sum(expression, Boolean);
}
function sumString(expression) {
    return sum(expression, String);
}
function sumDistinctNumber(expression) {
    return sumDistinct(expression, Number);
}
function sumDistinctBoolean(expression) {
    return sumDistinct(expression, Boolean);
}
function sumDistinctString(expression) {
    return sumDistinct(expression, String);
}
function avgNumber(expression) {
    return avg(expression, Number);
}
function avgBoolean(expression) {
    return avg(expression, Boolean);
}
function avgString(expression) {
    return avg(expression, String);
}
function avgDistinctNumber(expression) {
    return avgDistinct(expression, Number);
}
function avgDistinctBoolean(expression) {
    return avgDistinct(expression, Boolean);
}
function avgDistinctString(expression) {
    return avgDistinct(expression, String);
}
function min(expression) {
    return native__namespace.min(expression);
}
function max(expression) {
    return native__namespace.max(expression);
}function createAlias(schema) {
    /********************************************************************************************************************
     * getDefaultAlias
     * ******************************************************************************************************************/
    const getDefaultAlias = (tableName) => `${tableName[0]}${(tableName.slice(1).match(/[A-Z]/g) ?? []).join('')}`.toLowerCase();
    /********************************************************************************************************************
     * createAlias
     * ******************************************************************************************************************/
    const createAlias = (tableName) => (alias$1 = getDefaultAlias(tableName)) => alias.alias(schema[tableName], alias$1);
    /********************************************************************************************************************
     * alias
     * ******************************************************************************************************************/
    const alias$1 = (aliases) => {
        const tables = new Map();
        for (const [tableName, input] of Object.entries(aliases)) {
            if (!Object.hasOwn(schema, tableName))
                throw new Error(`a: unknown table "${tableName}".`);
            const names = Array.isArray(input) ? input : [input];
            for (const name of names) {
                if (typeof name !== 'string')
                    throw new Error(`a: expected a string alias for table "${tableName}".`);
                if (tables.has(name))
                    throw new Error(`a: duplicate alias "${name}".`);
                tables.set(name, createAlias(tableName)(name));
            }
        }
        return Object.fromEntries(tables);
    };
    for (const tableName of Object.keys(schema)) {
        Object.defineProperty(alias$1, tableName, {
            value: createAlias(tableName),
            enumerable: true,
            configurable: true,
            writable: true,
        });
    }
    return alias$1;
}function createConditions(schema) {
    const resolveTable = (table) => {
        if (typeof table !== 'string')
            return table;
        if (!Object.hasOwn(schema, table)) {
            throw new Error(`Condition: unknown table "${table}".`);
        }
        return schema[table];
    };
    const getColumn = (table, name) => {
        const columns = native__namespace.getTableColumns(table);
        if (!Object.hasOwn(columns, name)) {
            throw new Error(`Condition: unknown column "${name}".`);
        }
        return columns[name];
    };
    const recordEntries = (values) => {
        if (typeof values !== 'object' || values === null || Array.isArray(values)) {
            throw new Error('Condition: expected a column/value object.');
        }
        return Object.entries(values);
    };
    const isSQLWrapper = (value) => typeof value === 'object' && value !== null && 'getSQL' in value && typeof value.getSQL === 'function';
    const insensitivePattern = (column, value, negate = false) => native__namespace.sql `convert(${column} using utf8mb4) collate utf8mb4_general_ci ${native__namespace.sql.raw(negate ? 'not like' : 'like')} convert(${value} using utf8mb4) collate utf8mb4_general_ci`;
    const compareValue = (column, value, operator) => {
        if (value === null) {
            if (operator === 'eq')
                return native__namespace.isNull(column);
            if (operator === 'ne')
                return native__namespace.isNotNull(column);
            throw new Error(`${operator}: column "${column.name}" must not be null.`);
        }
        switch (operator) {
            case 'eq':
                return native__namespace.eq(column, value);
            case 'ne':
                return native__namespace.ne(column, value);
            case 'gt':
                return native__namespace.gt(column, value);
            case 'gte':
                return native__namespace.gte(column, value);
            case 'lt':
                return native__namespace.lt(column, value);
            case 'lte':
                return native__namespace.lte(column, value);
            case 'inArray':
            case 'notInArray':
                if (!Array.isArray(value) && !isSQLWrapper(value)) {
                    throw new Error(`${operator}: expected an array or a SQL query.`);
                }
                return operator === 'inArray' ? native__namespace.inArray(column, value) : native__namespace.notInArray(column, value);
            case 'between':
            case 'notBetween':
                if (!Array.isArray(value) || value.length !== 2 || value.some((item) => item == null)) {
                    throw new Error(`${operator}: expected two non-null bounds.`);
                }
                return operator === 'between'
                    ? native__namespace.between(column, value[0], value[1])
                    : native__namespace.notBetween(column, value[0], value[1]);
            case 'ilike':
            case 'notIlike':
                if (typeof value !== 'string')
                    throw new Error(`${operator}: expected a string pattern.`);
                return insensitivePattern(column, value, operator === 'notIlike');
            default:
                if (typeof value !== 'string')
                    throw new Error(`${operator}: expected a string pattern.`);
                return native__namespace[operator](column, value);
        }
    };
    const valueConditions = (table, values, operator) => {
        const conditions = [];
        for (const [name, value] of recordEntries(values)) {
            const column = getColumn(table, name);
            if (value !== undefined)
                conditions.push(compareValue(column, value, operator));
        }
        return conditions;
    };
    function extendOperator(original, objectOperator) {
        return (...args) => {
            if (typeof args[0] === 'string' || native__namespace.is(args[0], mysqlCore.MySqlTable)) {
                const table = typeof args[0] === 'string' ? resolveTable(args[0]) : args[0];
                return objectOperator(table, args[1]);
            }
            return Reflect.apply(original, undefined, args);
        };
    }
    const objectOperator = (operator, join = 'and') => (table, values) => native__namespace[join](...valueConditions(resolveTable(table), values, operator));
    const binaryOperator = (operator) => extendOperator(((left, right) => right === undefined ? undefined : native__namespace[operator](left, right)), objectOperator(operator));
    const optionalOperator = (original) => ((...args) => args.slice(1).some((value) => value === undefined)
        ? undefined
        : Reflect.apply(original, undefined, args));
    const rangeOperator = (operator, join = 'and') => {
        const original = native__namespace[operator];
        const direct = ((left, first, second) => {
            const bounds = Array.isArray(first) && second === undefined ? first : undefined;
            if (bounds) {
                if (bounds.length !== 2)
                    throw new Error(`${operator}: expected two bounds.`);
                return bounds.some((value) => value === undefined) ? undefined : original(left, bounds[0], bounds[1]);
            }
            return first === undefined || second === undefined ? undefined : original(left, first, second);
        });
        return extendOperator(direct, objectOperator(operator, join));
    };
    const directNullOperator = (operator) => (...values) => native__namespace.or(...values.filter((value) => value !== undefined).map((value) => native__namespace[operator](value)));
    const nullOperator = (operator, join = 'and') => ((table, input) => {
        const names = typeof input === 'string' ? [input] : input === undefined ? [] : input;
        if (!Array.isArray(names))
            throw new Error(`${operator}: expected column names.`);
        const conditions = [];
        for (const name of names) {
            if (name === undefined)
                continue;
            if (typeof name !== 'string')
                throw new Error(`${operator}: expected a column name.`);
            conditions.push(native__namespace[operator](getColumn(resolveTable(table), name)));
        }
        return native__namespace[join](...conditions);
    });
    const groupOperator = (operator) => (input, options) => {
        const table = resolveTable(input);
        const sqlConditions = [];
        for (const [name, values] of recordEntries(options)) {
            if (name === operator) {
                throw new Error(`Condition: cannot nest "${operator}" inside itself.`);
            }
            if (!Object.hasOwn(conditions, name)) {
                throw new Error(`Condition: unknown operator "${name}".`);
            }
            if (values === undefined)
                continue;
            const condition = Reflect.apply(conditions[name], undefined, [table, values]);
            if (condition !== undefined)
                sqlConditions.push(condition);
        }
        return native__namespace[operator](...sqlConditions);
    };
    const logicalOperator = (operator) => extendOperator((...conditions) => native__namespace[operator](...conditions.filter((condition) => condition !== false && condition !== undefined)), groupOperator(operator));
    const conditions = {
        eq: binaryOperator('eq'),
        ne: binaryOperator('ne'),
        orEq: extendOperator(optionalOperator(native__namespace.eq), objectOperator('eq', 'or')),
        orNe: extendOperator(optionalOperator(native__namespace.ne), objectOperator('ne', 'or')),
        gt: binaryOperator('gt'),
        gte: binaryOperator('gte'),
        lt: binaryOperator('lt'),
        lte: binaryOperator('lte'),
        inArray: extendOperator(optionalOperator(native__namespace.inArray), objectOperator('inArray')),
        notInArray: extendOperator(optionalOperator(native__namespace.notInArray), objectOperator('notInArray')),
        between: rangeOperator('between'),
        notBetween: rangeOperator('notBetween'),
        like: extendOperator(optionalOperator(native__namespace.like), objectOperator('like')),
        notLike: extendOperator(optionalOperator(native__namespace.notLike), objectOperator('notLike')),
        ilike: extendOperator(optionalOperator((column, pattern) => insensitivePattern(column, pattern)), objectOperator('ilike')),
        notIlike: extendOperator(optionalOperator((column, pattern) => insensitivePattern(column, pattern, true)), objectOperator('notIlike')),
        isNull: extendOperator(native__namespace.isNull, nullOperator('isNull')),
        isNotNull: extendOperator(native__namespace.isNotNull, nullOperator('isNotNull')),
        orGt: extendOperator(optionalOperator(native__namespace.gt), objectOperator('gt', 'or')),
        orGte: extendOperator(optionalOperator(native__namespace.gte), objectOperator('gte', 'or')),
        orLt: extendOperator(optionalOperator(native__namespace.lt), objectOperator('lt', 'or')),
        orLte: extendOperator(optionalOperator(native__namespace.lte), objectOperator('lte', 'or')),
        orInArray: extendOperator(optionalOperator(native__namespace.inArray), objectOperator('inArray', 'or')),
        orNotInArray: extendOperator(optionalOperator(native__namespace.notInArray), objectOperator('notInArray', 'or')),
        orBetween: rangeOperator('between', 'or'),
        orNotBetween: rangeOperator('notBetween', 'or'),
        orLike: extendOperator(optionalOperator(native__namespace.like), objectOperator('like', 'or')),
        orNotLike: extendOperator(optionalOperator(native__namespace.notLike), objectOperator('notLike', 'or')),
        orIlike: extendOperator(optionalOperator((column, pattern) => insensitivePattern(column, pattern)), objectOperator('ilike', 'or')),
        orNotIlike: extendOperator(optionalOperator((column, pattern) => insensitivePattern(column, pattern, true)), objectOperator('notIlike', 'or')),
        orIsNull: extendOperator(directNullOperator('isNull'), nullOperator('isNull', 'or')),
        orIsNotNull: extendOperator(directNullOperator('isNotNull'), nullOperator('isNotNull', 'or')),
        and: logicalOperator('and'),
        or: logicalOperator('or'),
    };
    return conditions;
}function TableColumns(first, ...rest) {
    if (isColumnGroup(first)) {
        const result = {};
        for (const group of [first, ...rest]) {
            if (!isColumnGroup(group)) {
                throw new Error('col: expected a table or subquery with column names in a tuple.');
            }
            const [source, ...names] = group;
            Object.assign(result, selectSourceColumns(source, names));
        }
        return result;
    }
    if (native.is(first, native.Subquery) || native.isTable(first))
        return selectSourceColumns(first, rest);
    const columns = (Array.isArray(first) ? first : [first, ...rest]);
    return Object.fromEntries(columns.map((column) => {
        if (typeof column === 'string' || Array.isArray(column))
            throw new Error('col: expected a column object.');
        return [column.name, column];
    }));
}
function isColumnGroup(value) {
    return Array.isArray(value) && (native.isTable(value[0]) || native.is(value[0], native.Subquery));
}
function selectSourceColumns(source, names) {
    const subquery = native.is(source, native.Subquery);
    if (!subquery && names.length === 0) {
        return Object.fromEntries(Object.values(native.getTableColumns(source)).map((column) => [column.name, column]));
    }
    const fields = (subquery ? source._.selectedFields : native.getTableColumns(source));
    if (names.length === 0)
        return fields;
    const selected = {};
    for (const selection of names) {
        if (typeof selection !== 'string')
            throw new Error('col: expected a column name.');
        const match = /^(.+?)\s+as\s+(.+)$/i.exec(selection.trim());
        const name = (match?.[1] ?? selection).trim();
        const field = fields[name];
        if (!Object.hasOwn(fields, name) || field === undefined)
            throw new Error(`col: unknown column "${name}".`);
        const alias = match?.[2]?.trim();
        if (alias)
            selected[alias] = native.sql `${field}`.as(alias);
        else
            selected[subquery ? name : field.name] = field;
    }
    return selected;
}const policies = new WeakMap();
for (const [method, policy] of Object.entries({
    insertBlocked: { insert: 'blocked' },
    insertAllowed: { insert: 'allowed' },
    updateBlocked: { update: 'blocked' },
    updateAllowed: { update: 'allowed' },
    updateRequired: { update: 'required' },
    createdAt: { timestamp: 'created' },
    updatedAt: { timestamp: 'updated' },
})) {
    Object.defineProperty(common.MySqlColumnBuilder.prototype, method, {
        configurable: true,
        value: function () {
            policies.set(this, { ...policies.get(this), ...policy });
            return this;
        },
    });
}
const tablePolicies = new WeakMap();
const tableMutationPolicies = new WeakMap();
function getColumnPolicies(table) {
    return tablePolicies.get(table) ?? {};
}
function getTablePolicy(table) {
    return tableMutationPolicies.get(table) ?? {};
}
function mysqlTable(name, columns, extraConfigOrPolicy, policy) {
    const extraConfig = typeof extraConfigOrPolicy === 'function' ? extraConfigOrPolicy : undefined;
    const mutationPolicy = typeof extraConfigOrPolicy === 'object' ? extraConfigOrPolicy : policy;
    const nativeExtraConfig = extraConfig
        ? (self) => {
            const config = extraConfig(self);
            return Array.isArray(config) ? config : Object.values(config);
        }
        : undefined;
    let builders = {};
    const table = typeof columns === 'function'
        ? mysqlCore.mysqlTable(name, (types) => (builders = columns(types)), nativeExtraConfig)
        : mysqlCore.mysqlTable(name, (builders = columns), nativeExtraConfig);
    tablePolicies.set(table, Object.fromEntries(Object.entries(builders).map(([key, builder]) => [key, policies.get(builder) ?? {}])));
    tableMutationPolicies.set(table, { ...mutationPolicy });
    return table;
}/********************************************************************************************************************
 * MySqlQuery
 * ******************************************************************************************************************/
class MySqlQuery {
    current;
    getTimestamp;
    // Table
    t;
    /********************************************************************************************************************
     * constructor
     * ******************************************************************************************************************/
    constructor(table, current, getTimestamp) {
        this.current = current;
        this.getTimestamp = getTimestamp;
        this.t = table;
    }
    /********************************************************************************************************************
     * alias
     * ******************************************************************************************************************/
    alias(name) {
        return mysqlCore.alias(this.t, name);
    }
    coalesce(first, fallback, decoder) {
        if (typeof first !== 'string')
            return coalesce(first, fallback, decoder);
        const columns = native.getTableColumns(this.t);
        const column = columns[first];
        if (!Object.hasOwn(columns, first) || column === undefined) {
            throw new Error(`coalesce: unknown column "${first}".`);
        }
        return coalesce(column, fallback, decoder);
    }
    coalesceNumber(first, fallback) {
        return this.coalesce(first, fallback, Number);
    }
    coalesceString(first, fallback) {
        return this.coalesce(first, fallback, String);
    }
    coalesceBoolean(first, fallback) {
        return this.coalesce(first, fallback, Boolean);
    }
    sum(columnOrName, decoder) {
        const expression = typeof columnOrName === 'string' ? this.resolveAggregateColumn(columnOrName, this.t) : columnOrName;
        return sum(expression, decoder);
    }
    sumDistinct(columnOrName, decoder) {
        const expression = typeof columnOrName === 'string' ? this.resolveAggregateColumn(columnOrName, this.t) : columnOrName;
        return sumDistinct(expression, decoder);
    }
    sumNumber(columnOrName) {
        return this.sum(columnOrName, Number);
    }
    sumBoolean(columnOrName) {
        return this.sum(columnOrName, Boolean);
    }
    sumString(columnOrName) {
        return this.sum(columnOrName, String);
    }
    sumDistinctNumber(columnOrName) {
        return this.sumDistinct(columnOrName, Number);
    }
    sumDistinctBoolean(columnOrName) {
        return this.sumDistinct(columnOrName, Boolean);
    }
    sumDistinctString(columnOrName) {
        return this.sumDistinct(columnOrName, String);
    }
    avgNumber(columnOrName) {
        return avg(typeof columnOrName === 'string' ? this.resolveAggregateColumn(columnOrName, this.t) : columnOrName, Number);
    }
    avgBoolean(columnOrName) {
        return avg(typeof columnOrName === 'string' ? this.resolveAggregateColumn(columnOrName, this.t) : columnOrName, Boolean);
    }
    avgString(columnOrName) {
        return avg(typeof columnOrName === 'string' ? this.resolveAggregateColumn(columnOrName, this.t) : columnOrName, String);
    }
    avgDistinctNumber(columnOrName) {
        return avgDistinct(typeof columnOrName === 'string' ? this.resolveAggregateColumn(columnOrName, this.t) : columnOrName, Number);
    }
    avgDistinctBoolean(columnOrName) {
        return avgDistinct(typeof columnOrName === 'string' ? this.resolveAggregateColumn(columnOrName, this.t) : columnOrName, Boolean);
    }
    avgDistinctString(columnOrName) {
        return avgDistinct(typeof columnOrName === 'string' ? this.resolveAggregateColumn(columnOrName, this.t) : columnOrName, String);
    }
    drizzle = { ...createConditions({}), sqlNumber: (value) => native.sql `${value}`.mapWith(Number) };
    /********************************************************************************************************************
     * (PROTECTED) getTx
     * ******************************************************************************************************************/
    getTx() {
        return this.current();
    }
    col(...names) {
        const table = this.t;
        return TableColumns(table, ...names);
    }
    min(columnOrName) {
        return native.min(this.resolveAggregateColumn(columnOrName));
    }
    max(columnOrName) {
        return native.max(this.resolveAggregateColumn(columnOrName));
    }
    resolveAggregateColumn(columnOrName, table = this.t) {
        if (typeof columnOrName !== 'string')
            return columnOrName;
        const columns = native.is(table, native.Subquery) ? sourceColumns(table) : native.getTableColumns(table);
        const column = columns[columnOrName];
        if (!column)
            throw new Error(`aggregate: unknown column "${columnOrName}".`);
        return column;
    }
    resolveOrderColumn(name, table) {
        if (name === undefined)
            throw new Error('orderBy: column name is required.');
        const columns = native.is(table, native.Subquery) ? sourceColumns(table) : native.getTableColumns(table);
        if (!Object.hasOwn(columns, name))
            throw new Error(`orderBy: unknown column "${name}".`);
        return columns[name];
    }
    resolveConditionColumn(name, table) {
        const columns = native.getTableColumns(table);
        if (!Object.hasOwn(columns, name))
            throw new Error(`Condition: unknown column "${name}".`);
        return columns[name];
    }
    asc(tableOrName, name, ...names) {
        const table = native.isTable(tableOrName) ? tableOrName : this.t;
        const columns = native.isTable(tableOrName) ? [name, ...names] : [tableOrName, ...(name ? [name] : []), ...names];
        return this.orderByColumns(native.asc, table, columns);
    }
    desc(tableOrName, name, ...names) {
        const table = native.isTable(tableOrName) ? tableOrName : this.t;
        const columns = native.isTable(tableOrName) ? [name, ...names] : [tableOrName, ...(name ? [name] : []), ...names];
        return this.orderByColumns(native.desc, table, columns);
    }
    orderByColumns(direction, table, names) {
        const orders = names.map((name) => direction(this.resolveOrderColumn(name, table)));
        return orders.length === 1 ? orders[0] : orders;
    }
    resolveFields(fields, table = this.t) {
        if (Array.isArray(fields) && fields.length > 0 && fields.every((field) => typeof field === 'string')) {
            return sourceColumns(table, fields);
        }
        if (typeof fields !== 'function')
            return normalizeFields(fields, table);
        const query = {
            t: table,
            col: (...names) => sourceColumns(table, names),
            min: (columnOrName) => native.min(this.resolveAggregateColumn(columnOrName, table)),
            max: (columnOrName) => native.max(this.resolveAggregateColumn(columnOrName, table)),
        };
        return normalizeFields(fields(query), table);
    }
    select(fieldsOrAlias, fields) {
        return this.buildSelectQuery(fieldsOrAlias, fields);
    }
    /********************************************************************************************************************
     * selectCount
     * ******************************************************************************************************************/
    selectCount(...args) {
        const [name = 'cnt'] = args;
        return this.select(() => ({ [name]: native.count() }));
    }
    selectDistinct(fieldsOrAlias, fields) {
        return this.buildSelectQuery(fieldsOrAlias, fields, true);
    }
    /********************************************************************************************************************
     * (PRIVATE) buildSelectQuery
     * ******************************************************************************************************************/
    buildSelectQuery(fieldsOrAlias, fields, distinct = false) {
        const tx = this.getTx();
        const isAlias = native.isTable(fieldsOrAlias) || native.is(fieldsOrAlias, native.Subquery);
        const table = isAlias ? fieldsOrAlias : this.t;
        const selectedFields = this.resolveFields(isAlias ? fields : fieldsOrAlias, table);
        const enhancedQueries = new WeakSet();
        const enhance = (input) => {
            if (typeof input !== 'object' || input === null || enhancedQueries.has(input))
                return input;
            const query = input;
            enhancedQueries.add(query);
            const builder = query;
            const originalWhere = builder.where.bind(query);
            const orderBy = query.orderBy;
            const originalOrderBy = typeof orderBy === 'function' ? orderBy.bind(query) : undefined;
            const bindCondition = (operator, conditionTable = table) => (input) => {
                const conditionOperator = this.drizzle[operator];
                const orGroup = operator.startsWith('or') && operator !== 'or';
                const baseOperator = orGroup ? operator.charAt(2).toLowerCase() + operator.slice(3) : operator;
                const join = orGroup ? native.or : native.and;
                const baseConditionOperator = this.drizzle[baseOperator];
                if (!conditionOperator || !baseConditionOperator) {
                    throw new Error(`Condition: unknown operator "${operator}".`);
                }
                if (native.isTable(conditionTable)) {
                    return Reflect.apply(conditionOperator, undefined, [conditionTable, input]);
                }
                const columns = conditionTable;
                if (operator === 'and' || operator === 'or') {
                    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
                        throw new Error(`${operator}: expected a condition object.`);
                    }
                    const conditions = Object.entries(input).map(([nestedOperator, values]) => {
                        if (nestedOperator === operator) {
                            throw new Error(`Condition: cannot nest "${operator}" inside itself.`);
                        }
                        return bindCondition(nestedOperator, conditionTable)(values);
                    });
                    return operator === 'and' ? native.and(...conditions) : native.or(...conditions);
                }
                if (baseOperator === 'isNull' || baseOperator === 'isNotNull') {
                    const names = typeof input === 'string' ? [input] : Array.isArray(input) ? input : [];
                    if (names.length === 0 && input !== undefined)
                        throw new Error(`${operator}: expected column names.`);
                    return join(...names.map((name) => {
                        if (typeof name !== 'string' || columns[name] === undefined) {
                            throw new Error(`Condition: unknown column "${String(name)}".`);
                        }
                        return Reflect.apply(baseConditionOperator, undefined, [columns[name]]);
                    }));
                }
                if (typeof input !== 'object' || input === null || Array.isArray(input)) {
                    throw new Error(`${operator}: expected a column/value object.`);
                }
                const conditions = Object.entries(input)
                    .filter(([, value]) => value !== undefined)
                    .map(([name, value]) => {
                    const column = columns[name];
                    if (column === undefined)
                        throw new Error(`Condition: unknown column "${name}".`);
                    if (value === null && (baseOperator === 'eq' || baseOperator === 'ne')) {
                        const nullOperator = this.drizzle[baseOperator === 'eq' ? 'isNull' : 'isNotNull'];
                        return Reflect.apply(nullOperator, undefined, [column]);
                    }
                    if (baseOperator === 'between' || baseOperator === 'notBetween') {
                        if (!Array.isArray(value) || value.length !== 2)
                            throw new Error(`${operator}: expected two bounds.`);
                        return Reflect.apply(baseConditionOperator, undefined, [column, value[0], value[1]]);
                    }
                    return Reflect.apply(baseConditionOperator, undefined, [column, value]);
                });
                return join(...conditions);
            };
            const combineCallbackConditions = (operator, conditionTable, inputs) => {
                const conditions = [];
                for (const input of inputs) {
                    if (input === undefined || input === false)
                        continue;
                    if (typeof input === 'object' && input !== null && 'getSQL' in input && typeof input.getSQL === 'function') {
                        conditions.push(input);
                        continue;
                    }
                    if (typeof input === 'object' && input !== null && !Array.isArray(input)) {
                        conditions.push(bindCondition(operator, conditionTable)(input));
                        continue;
                    }
                    throw new Error(`${operator}: expected SQL conditions or a condition object.`);
                }
                const filtered = conditions.filter((condition) => condition !== false);
                return operator === 'and' ? native.and(...filtered) : native.or(...filtered);
            };
            const conditionQuery = (conditionTable, contextTable) => ({
                t: contextTable,
                eq: bindCondition('eq', conditionTable),
                ne: bindCondition('ne', conditionTable),
                orEq: bindCondition('orEq', conditionTable),
                orNe: bindCondition('orNe', conditionTable),
                gt: bindCondition('gt', conditionTable),
                gte: bindCondition('gte', conditionTable),
                lt: bindCondition('lt', conditionTable),
                lte: bindCondition('lte', conditionTable),
                inArray: bindCondition('inArray', conditionTable),
                notInArray: bindCondition('notInArray', conditionTable),
                between: bindCondition('between', conditionTable),
                notBetween: bindCondition('notBetween', conditionTable),
                like: bindCondition('like', conditionTable),
                notLike: bindCondition('notLike', conditionTable),
                ilike: bindCondition('ilike', conditionTable),
                notIlike: bindCondition('notIlike', conditionTable),
                isNull: bindCondition('isNull', conditionTable),
                isNotNull: bindCondition('isNotNull', conditionTable),
                orGt: bindCondition('orGt', conditionTable),
                orGte: bindCondition('orGte', conditionTable),
                orLt: bindCondition('orLt', conditionTable),
                orLte: bindCondition('orLte', conditionTable),
                orInArray: bindCondition('orInArray', conditionTable),
                orNotInArray: bindCondition('orNotInArray', conditionTable),
                orBetween: bindCondition('orBetween', conditionTable),
                orNotBetween: bindCondition('orNotBetween', conditionTable),
                orLike: bindCondition('orLike', conditionTable),
                orNotLike: bindCondition('orNotLike', conditionTable),
                orIlike: bindCondition('orIlike', conditionTable),
                orNotIlike: bindCondition('orNotIlike', conditionTable),
                orIsNull: bindCondition('orIsNull', conditionTable),
                orIsNotNull: bindCondition('orIsNotNull', conditionTable),
                and: (...conditions) => combineCallbackConditions('and', conditionTable, conditions),
                or: (...conditions) => combineCallbackConditions('or', conditionTable, conditions),
            });
            const whereQuery = conditionQuery(table, table);
            const orderByColumns = (direction, name, ...names) => this.orderByColumns(direction, table, [name, ...names]);
            const orderByQuery = {
                t: table,
                asc: (name, ...names) => orderByColumns(native.asc, name, ...names),
                desc: (name, ...names) => orderByColumns(native.desc, name, ...names),
            };
            const enhancements = {
                where: (condition) => enhance(originalWhere(typeof condition === 'function'
                    ? () => {
                        const resolved = condition(whereQuery);
                        return resolved === false ? undefined : resolved;
                    }
                    : condition === false ? undefined : condition)),
            };
            if (originalOrderBy) {
                enhancements.orderBy = (...args) => {
                    if (typeof args[0] === 'function') {
                        const result = args[0](orderByQuery);
                        const columns = Array.isArray(result) ? result.flat(Infinity) : [result];
                        return enhance(originalOrderBy(...columns.filter((column) => column !== false && column !== undefined)));
                    }
                    return enhance(originalOrderBy(...args.flat(Infinity).filter((column) => column !== false && column !== undefined)));
                };
            }
            for (const setOperator of ['union', 'unionAll', 'intersect', 'except']) {
                const operation = query[setOperator];
                if (typeof operation !== 'function')
                    continue;
                enhancements[setOperator] = (...args) => {
                    const result = Reflect.apply(operation, query, args);
                    return result === query ? query : enhance(result);
                };
            }
            const crossJoin = query.crossJoin;
            if (typeof crossJoin === 'function') {
                enhancements.crossJoin = (joinedTable) => enhance(Reflect.apply(crossJoin, query, [joinedTable]));
            }
            for (const joinMethod of ['innerJoin', 'leftJoin', 'rightJoin']) {
                const join = query[joinMethod];
                if (typeof join !== 'function')
                    continue;
                enhancements[joinMethod] = (joinedTable, on, ...rest) => {
                    if (typeof on !== 'function' || (!native.isTable(joinedTable) && !native.is(joinedTable, native.Subquery))) {
                        return enhance(Reflect.apply(join, query, [joinedTable, on, ...rest]));
                    }
                    const joinQuery = conditionQuery(joinedTable, table);
                    return enhance(Reflect.apply(join, query, [joinedTable, () => on(joinQuery), ...rest]));
                };
            }
            return Object.assign(query, enhancements);
        };
        const selectBuilder = distinct
            ? tx.selectDistinct(selectedFields ?? sourceColumns(table)).from(table)
            : tx.select(selectedFields ?? sourceColumns(table)).from(table);
        return enhance(selectBuilder);
    }
    async find(aliasOrFieldsOrWhere, fieldsOrWhere, where) {
        const hasAlias = native.isTable(aliasOrFieldsOrWhere);
        const fieldsOrCondition = hasAlias ? fieldsOrWhere : aliasOrFieldsOrWhere;
        const hasFields = arguments.length === (hasAlias ? 3 : 2);
        const isCondition = (value) => native.is(value, native.SQL) || typeof value === 'function';
        const table = hasAlias ? aliasOrFieldsOrWhere : this.t;
        const selectedFields = this.resolveFields(!hasFields && isCondition(fieldsOrCondition) ? undefined : fieldsOrCondition, table);
        const conditionInput = !hasFields && isCondition(fieldsOrCondition)
            ? fieldsOrCondition
            : hasAlias
                ? where
                : isCondition(fieldsOrWhere)
                    ? fieldsOrWhere
                    : undefined;
        const condition = typeof conditionInput === 'function' ? conditionInput(this) : conditionInput;
        if (condition !== undefined && !native.is(condition, native.SQL)) {
            throw new Error('find: the where callback must return SQL or undefined.');
        }
        const builder = (() => {
            if (hasAlias) {
                const alias = aliasOrFieldsOrWhere;
                if (selectedFields === undefined) {
                    return this.select(alias);
                }
                return this.select(alias, selectedFields);
            }
            return selectedFields === undefined
                ? this.select()
                : this.select(selectedFields);
        })();
        const [result] = await builder.where(condition).limit(1);
        return result;
    }
    async findByPrimaryKey(fieldsOrKey, key) {
        const hasFields = arguments.length === 2;
        const primaryKeyValue = hasFields ? key : fieldsOrKey;
        const condition = this.primaryKeyCondition(primaryKeyValue, 'findByPrimaryKey');
        if (hasFields) {
            return this.find(this.resolveFields(fieldsOrKey), condition);
        }
        return this.find(condition);
    }
    /********************************************************************************************************************
     * primaryKeyCondition
     * ******************************************************************************************************************/
    primaryKeyCondition(primaryKeyValue, method) {
        // 固定された MySqlTable 型で取得し、ジェネリックによる型の拡大を避ける。
        const table = this.t;
        const config = mysqlCore.getTableConfig(table);
        const columns = native.getTableColumns(table);
        const primaryColumns = new Set(config.columns.filter((column) => column.primary));
        for (const primaryKey of config.primaryKeys) {
            for (const column of primaryKey.columns) {
                primaryColumns.add(column);
            }
        }
        const primaryEntries = Object.entries(columns).filter(([, column]) => primaryColumns.has(column));
        if (primaryEntries.length === 0) {
            throw new Error(`${method}: ${config.name} has no primary key.`);
        }
        const isKeyObject = typeof primaryKeyValue === 'object' && primaryKeyValue !== null && !Array.isArray(primaryKeyValue);
        if (primaryEntries.length > 1 && !isKeyObject) {
            throw new Error(`${method}: ${config.name} requires a composite key object.`);
        }
        const keyObject = isKeyObject ? primaryKeyValue : undefined;
        if (keyObject &&
            Object.keys(keyObject).some((name) => !primaryEntries.some(([primaryName]) => primaryName === name))) {
            throw new Error(`${method}: ${config.name} received an unknown primary key field.`);
        }
        const conditions = primaryEntries.map(([name, column]) => {
            if (keyObject && !Object.hasOwn(keyObject, name)) {
                throw new Error(`${method}: missing primary key field "${name}".`);
            }
            const value = keyObject ? keyObject[name] : primaryKeyValue;
            if (value === undefined || value === null) {
                throw new Error(`${method}: primary key field "${name}" must have a value.`);
            }
            return native.eq(column, value);
        });
        const condition = native.and(...conditions);
        if (!condition) {
            throw new Error(`${method}: failed to build the primary key condition.`);
        }
        return condition;
    }
    /********************************************************************************************************************
     * exists
     * ******************************************************************************************************************/
    async exists(where) {
        const condition = typeof where === 'function' ? where(this) : where;
        if (condition !== undefined && !native.is(condition, native.SQL)) {
            throw new Error('exists: the where callback must return SQL or undefined.');
        }
        const [result] = await this.select({ matched: this.drizzle.sqlNumber(1) })
            .where(condition)
            .limit(1);
        return result !== undefined;
    }
    /********************************************************************************************************************
     * existsByPrimarykey
     * ******************************************************************************************************************/
    async existsByPrimaryKey(key) {
        const result = await this.findByPrimaryKey({ matched: this.drizzle.sqlNumber(1) }, key);
        return result !== undefined;
    }
    /********************************************************************************************************************
     * notExists
     * ******************************************************************************************************************/
    async notExists(where) {
        return !(await this.exists(where));
    }
    /********************************************************************************************************************
     * notExistsByPrimaryKey
     * ******************************************************************************************************************/
    async notExistsByPrimaryKey(key) {
        return !(await this.existsByPrimaryKey(key));
    }
    /********************************************************************************************************************
     * count
     * ******************************************************************************************************************/
    async count(where) {
        const condition = typeof where === 'function' ? where(this) : where;
        if (condition !== undefined && !native.is(condition, native.SQL)) {
            throw new Error('count: the where callback must return SQL or undefined.');
        }
        const [row] = await this.selectCount().where(condition);
        return row?.cnt ?? 0;
    }
    prepareValues(input, operation) {
        const values = { ...input };
        const columns = native.getTableColumns(this.t);
        const policies = getColumnPolicies(this.t);
        let timestamp;
        let generated = false;
        for (const [key, column] of Object.entries(columns)) {
            const policy = policies[key] ?? {};
            if (values[key] instanceof Date && /^(?:datetime|timestamp)(?:\(|$)/i.test(column.getSQLType())) {
                values[key] = this.current.normalizeTimestamp?.(values[key]) ?? values[key];
            }
            const auto = 'autoIncrement' in column && column.autoIncrement === true;
            const rule = operation === 'insert' ? policy.insert : policy.update;
            const primary = column.primary;
            const blocked = (operation === 'update' && policy.timestamp === 'created' && rule !== 'allowed') ||
                rule === 'blocked' ||
                (operation === 'update' && primary && rule !== 'allowed') ||
                (auto && rule !== 'allowed' && rule !== 'required');
            if (blocked && Object.hasOwn(values, key))
                throw new Error(`${operation}: column "${key}" is blocked.`);
            if (operation === 'update' &&
                !blocked &&
                rule === 'required' &&
                policy.timestamp !== 'updated' &&
                values[key] === undefined) {
                throw new Error(`update: column "${key}" is required.`);
            }
            if (policy.timestamp && values[key] === undefined && (operation === 'insert' || policy.timestamp === 'updated')) {
                if (!generated) {
                    const getTimestamp = this.getTimestamp ?? this.current.getTimestamp;
                    if (!getTimestamp)
                        throw new Error('timestamp generator is not configured');
                    timestamp = getTimestamp();
                    generated = true;
                }
                values[key] = timestamp;
            }
        }
        return values;
    }
    /********************************************************************************************************************
     * (PRIVATE) executeInsert
     * ******************************************************************************************************************/
    async executeInsert(value) {
        const tx = this.getTx();
        const autoIncrementColumn = mysqlCore.getTableConfig(this.t).columns.find((column) => 'autoIncrement' in column && column.autoIncrement === true);
        const hasAutoIncrement = !!autoIncrementColumn;
        const autoIncrementKey = autoIncrementColumn &&
            Object.keys(native.getTableColumns(this.t)).find((key) => native.getTableColumns(this.t)[key] === autoIncrementColumn);
        if (hasAutoIncrement) {
            if (Array.isArray(value)) {
                const addedItems = await tx.insert(this.t).values(value).$returningId();
                return addedItems.map((item) => item[autoIncrementKey]);
            }
            else {
                const [item] = await tx.insert(this.t).values(value).$returningId();
                return item[autoIncrementKey];
            }
        }
        else {
            if (Array.isArray(value)) {
                await tx.insert(this.t).values(value);
                return Array(value.length).fill(undefined);
            }
            else {
                await tx.insert(this.t).values(value);
                return undefined;
            }
        }
    }
    async executeInsertSelect(selectQuery) {
        const selectedFields = selectQuery.getSelectedFields();
        const columns = native.getTableColumns(this.t);
        const policies = getColumnPolicies(this.t);
        for (const name of Object.keys(selectedFields)) {
            const column = columns[name];
            const policy = policies[name] ?? {};
            const autoIncrement = column && 'autoIncrement' in column && column.autoIncrement === true;
            if (policy.insert === 'blocked' ||
                (autoIncrement && policy.insert !== 'allowed' && policy.insert !== 'required')) {
                throw new Error(`insert: column "${name}" is blocked.`);
            }
        }
        const timestampColumns = Object.entries(policies).filter(([, policy]) => policy.timestamp === 'created' || policy.timestamp === 'updated');
        const missingTimestamps = timestampColumns.filter(([name]) => !Object.hasOwn(selectedFields, name));
        if (missingTimestamps.length > 0) {
            const getTimestamp = this.getTimestamp ?? this.current.getTimestamp;
            if (!getTimestamp)
                throw new Error('timestamp generator is not configured');
            const source = selectQuery.as('__insert_source');
            const fields = Object.fromEntries(Object.keys(selectedFields).map((name) => [name, source[name]]));
            const timestamp = getTimestamp();
            for (const [name] of missingTimestamps)
                fields[name] = native.sql `${timestamp}`.as(name);
            selectQuery = this.getTx()
                .select(fields)
                .from(source);
        }
        const autoIncrementColumn = mysqlCore.getTableConfig(this.t).columns.find((column) => 'autoIncrement' in column && column.autoIncrement === true);
        const insert = this.getTx()
            .insert(this.t)
            .select(selectQuery);
        if (autoIncrementColumn) {
            const autoIncrementKey = Object.keys(columns).find((key) => columns[key] === autoIncrementColumn);
            const rows = await insert.$returningId();
            return rows.map((row) => row[autoIncrementKey]);
        }
        const [result] = (await insert);
        return Array(result.affectedRows).fill(undefined);
    }
    addData(values) {
        return values;
    }
    /********************************************************************************************************************
     * editData
     * ******************************************************************************************************************/
    editData(values) {
        return values;
    }
    add(value) {
        if (native.is(value, mysqlCore.MySqlSelectBase)) {
            return this.executeInsertSelect(value);
        }
        const items = Array.isArray(value) ? value : [value];
        const values = items.map((item) => this.prepareValues(item, 'insert'));
        return this.executeInsert((Array.isArray(value) ? values : values[0]));
    }
    /********************************************************************************************************************
     * edit
     * ******************************************************************************************************************/
    edit(set, where) {
        this.assertMutationAllowed('update', 'edit');
        const condition = typeof where === 'function' ? where(this) : where;
        if (!native.is(condition, native.SQL)) {
            throw new Error('edit: a SQL where condition is required.');
        }
        const tx = this.getTx();
        return tx
            .update(this.t)
            .set(this.prepareValues(set, 'update'))
            .where(condition);
    }
    /********************************************************************************************************************
     * editByPrimaryKey
     * ******************************************************************************************************************/
    editByPrimaryKey(set, key) {
        this.assertMutationAllowed('update', 'editByPrimaryKey');
        return this.edit(set, this.primaryKeyCondition(key, 'editByPrimaryKey'));
    }
    /********************************************************************************************************************
     * remove
     * ******************************************************************************************************************/
    remove(where) {
        this.assertMutationAllowed('delete', 'remove');
        const tx = this.getTx();
        if (arguments.length === 0) {
            return tx.delete(this.t);
        }
        const condition = typeof where === 'function' ? where(this) : where;
        if (!native.is(condition, native.SQL)) {
            throw new Error('remove: a SQL where condition is required.');
        }
        return tx.delete(this.t).where(condition);
    }
    /********************************************************************************************************************
     * removeByPrimaryKey
     * ******************************************************************************************************************/
    removeByPrimaryKey(key) {
        this.assertMutationAllowed('delete', 'removeByPrimaryKey');
        return this.remove(this.primaryKeyCondition(key, 'removeByPrimaryKey'));
    }
    assertMutationAllowed(operation, method) {
        const policy = getTablePolicy(this.t);
        if (operation === 'update' ? policy.updateBlocked : policy.deleteBlocked) {
            throw new Error(`${method}: ${operation} is blocked for table "${mysqlCore.getTableConfig(this.t).name}".`);
        }
    }
    eq(tableOrValues, nameOrValue, value) {
        if (typeof tableOrValues === 'string') {
            return native.eq(this.resolveConditionColumn(tableOrValues, this.t), nameOrValue);
        }
        if (native.isTable(tableOrValues)) {
            return native.eq(this.resolveConditionColumn(nameOrValue, tableOrValues), value);
        }
        return this.drizzle.eq(this.t, tableOrValues);
    }
    orEq(values) {
        return this.drizzle.orEq(this.t, values);
    }
    orNe(values) {
        return this.drizzle.orNe(this.t, values);
    }
    orGt(values) {
        return this.drizzle.orGt(this.t, values);
    }
    orGte(values) {
        return this.drizzle.orGte(this.t, values);
    }
    orLt(values) {
        return this.drizzle.orLt(this.t, values);
    }
    orLte(values) {
        return this.drizzle.orLte(this.t, values);
    }
    orInArray(values) {
        return this.drizzle.orInArray(this.t, values);
    }
    orNotInArray(values) {
        return this.drizzle.orNotInArray(this.t, values);
    }
    orBetween(values) {
        return this.drizzle.orBetween(this.t, values);
    }
    orNotBetween(values) {
        return this.drizzle.orNotBetween(this.t, values);
    }
    orIlike(values) {
        return this.drizzle.orIlike(this.t, values);
    }
    orNotIlike(values) {
        return this.drizzle.orNotIlike(this.t, values);
    }
    orLike(values) {
        return this.drizzle.orLike(this.t, values);
    }
    orNotLike(values) {
        return this.drizzle.orNotLike(this.t, values);
    }
    orIsNull(names) {
        return this.drizzle.orIsNull(this.t, names);
    }
    orIsNotNull(names) {
        return this.drizzle.orIsNotNull(this.t, names);
    }
    /********************************************************************************************************************
     * ne
     * ******************************************************************************************************************/
    ne(values) {
        return this.drizzle.ne(this.t, values);
    }
    /********************************************************************************************************************
     * gt
     * ******************************************************************************************************************/
    gt(values) {
        return this.drizzle.gt(this.t, values);
    }
    /********************************************************************************************************************
     * gte
     * ******************************************************************************************************************/
    gte(values) {
        return this.drizzle.gte(this.t, values);
    }
    /********************************************************************************************************************
     * lt
     * ******************************************************************************************************************/
    lt(values) {
        return this.drizzle.lt(this.t, values);
    }
    /********************************************************************************************************************
     * lte
     * ******************************************************************************************************************/
    lte(values) {
        return this.drizzle.lte(this.t, values);
    }
    /********************************************************************************************************************
     * lte
     * ******************************************************************************************************************/
    inArray(values) {
        return this.drizzle.inArray(this.t, values);
    }
    /********************************************************************************************************************
     * notInArray
     * ******************************************************************************************************************/
    notInArray(values) {
        return this.drizzle.notInArray(this.t, values);
    }
    /********************************************************************************************************************
     * between
     * ******************************************************************************************************************/
    between(values) {
        return this.drizzle.between(this.t, values);
    }
    /********************************************************************************************************************
     * notBetween
     * ******************************************************************************************************************/
    notBetween(values) {
        return this.drizzle.notBetween(this.t, values);
    }
    /********************************************************************************************************************
     * like
     * ******************************************************************************************************************/
    ilike(values) {
        return this.drizzle.ilike(this.t, values);
    }
    notIlike(values) {
        return this.drizzle.notIlike(this.t, values);
    }
    like(values) {
        return this.drizzle.like(this.t, values);
    }
    /********************************************************************************************************************
     * notLike
     * ******************************************************************************************************************/
    notLike(values) {
        return this.drizzle.notLike(this.t, values);
    }
    isNull(names) {
        return this.drizzle.isNull(this.t, names);
    }
    isNotNull(names) {
        return this.drizzle.isNotNull(this.t, names);
    }
    and(options, ...conditions) {
        if (typeof options === 'object' && options !== null && !('getSQL' in options)) {
            return this.drizzle.and(this.t, options);
        }
        return native.and(...[options, ...conditions].filter((condition) => condition !== false));
    }
    or(options, ...conditions) {
        if (typeof options === 'object' && options !== null && !('getSQL' in options)) {
            return this.drizzle.or(this.t, options);
        }
        return native.or(...[options, ...conditions].filter((condition) => condition !== false));
    }
}
function getSqlDecoder(field) {
    return field.decoder;
}
function normalizeSqlSelection(field) {
    const first = field.queryChunks[0];
    const select = native.is(first, native.StringChunk) ? /^\s*(\(\s*)*select\b/i.exec(first.value) : null;
    const hasAliasColumn = field.queryChunks.some((chunk) => native.is(chunk, mysqlCore.MySqlColumn) && native.isTableAlias(native.getColumnTable(chunk)));
    if (!select && !hasAliasColumn)
        return field;
    // Drizzle은 단일 테이블 SELECT에서 최상위 컬럼의 접두사를 제거하므로 표현식을 중첩한다.
    const expression = select && !select[1] ? native.sql `(${field})` : native.sql `${field}`;
    return expression.mapWith(getSqlDecoder(field));
}
const normalizeFields = (fields, table) => {
    if (fields === undefined)
        return undefined;
    const groups = Array.isArray(fields) ? fields : [fields];
    const result = {};
    for (const group of groups) {
        if (Array.isArray(fields) && (group === false || group === undefined))
            continue;
        if (Array.isArray(fields) && typeof group === 'string') {
            if (!table)
                throw new Error('fields: a table is required for column-name selections.');
            Object.assign(result, sourceColumns(table, [group]));
            continue;
        }
        if (typeof group !== 'object' || group === null || Array.isArray(group) || native.isTable(group) || native.is(group, native.SQL)) {
            throw new Error('fields: expected a selection object or an array of selection objects.');
        }
        Object.assign(result, group);
    }
    for (const [name, field] of Object.entries(result)) {
        if (typeof field === 'string') {
            const column = table && (native.is(table, native.Subquery) ? sourceColumns(table) : native.getTableColumns(table))[field];
            if (!column)
                throw new Error(`select: unknown column "${field}".`);
            if (native.is(column, mysqlCore.MySqlColumn) && column.name === name) {
                result[name] = column;
                continue;
            }
            const decoder = native.is(column, mysqlCore.MySqlColumn)
                ? column
                : native.is(column, native.SQL.Aliased)
                    ? getSqlDecoder(column.sql)
                    : (value) => value;
            result[name] = native.sql `${column}`.mapWith(decoder).as(name);
            continue;
        }
        if (native.is(field, native.SQL)) {
            result[name] = normalizeSqlSelection(field).as(name);
            continue;
        }
        if (native.is(field, native.SQL.Aliased)) {
            const isSelectionField = field.isSelectionField;
            if (isSelectionField && field.fieldAlias !== name) {
                result[name] = native.sql `${field}`.mapWith(getSqlDecoder(field.sql)).as(name);
            }
            else if (!isSelectionField) {
                const expression = normalizeSqlSelection(field.sql);
                if (expression !== field.sql)
                    result[name] = expression.as(field.fieldAlias);
            }
            continue;
        }
        if (native.is(field, mysqlCore.MySqlColumn)) {
            if (field.name !== name)
                result[name] = native.sql `${field}`.mapWith(field).as(name);
            continue;
        }
        if (typeof field === 'object' && field !== null && 'getSQL' in field && typeof field.getSQL === 'function') {
            result[name] = native.sql `${field}`.as(name);
        }
    }
    return result;
};
function sourceColumns(source, names = []) {
    return native.is(source, native.Subquery)
        ? TableColumns(source, ...names)
        : TableColumns(source, ...names);
}const createOrderByHelper = (direction) => {
    const implementation = (...args) => {
        let columns;
        if (native.isTable(args[0])) {
            const [table, ...names] = args;
            const tableColumns = native.getTableColumns(table);
            columns = names.map((name) => {
                const column = tableColumns[name];
                if (!column)
                    throw new Error(`orderBy: unknown column "${name}".`);
                return column;
            });
        }
        else {
            columns = args;
        }
        const orders = columns.map(direction);
        return orders.length === 1 ? orders[0] : orders;
    };
    return implementation;
};
const asc = createOrderByHelper(native__namespace.asc);
const desc = createOrderByHelper(native__namespace.desc);
function createConnection(options) {
    const { url, schema, getTimestamp: configuredTimestamp, ...connectionOptions } = options;
    const pool = mysql.createPool(url ? { ...connectionOptions, uri: url } : connectionOptions);
    const timezone = connectionOptions.timezone ?? (url ? new URL(url).searchParams.get('timezone') : null);
    const codecs$1 = timezone === 'local'
        ? { ...codecs.mysql2Codecs, datetime: { normalize: (value) => new Date(value.replace(' ', 'T')) }, timestamp: { normalize: (value) => new Date(value.replace(' ', 'T')) } }
        : codecs.mysql2Codecs;
    const raw = mysql2.drizzle({ client: pool, relations: native.defineRelations(schema), codecs: codecs$1 });
    const transactionDatabase = (client) => mysql2.drizzle({ client, relations: native.defineRelations(schema), codecs: codecs$1 });
    const context = new node_async_hooks.AsyncLocalStorage();
    const timestampGenerator = configuredTimestamp ?? (() => new Date());
    const normalizeTimestamp = (now) => {
        if (timezone !== 'local' || !(now instanceof Date))
            return now;
        // Drizzle encodes Date values as UTC before mysql2 can apply its timezone option.
        const pad = (value, length = 2) => String(value).padStart(length, '0');
        const local = `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${pad(now.getMilliseconds(), 3)}`;
        return native.sql `${local}`;
    };
    const getTimestamp = () => normalizeTimestamp(timestampGenerator());
    const current = Object.assign(() => {
        const tx = context.getStore();
        if (tx && !tx.active)
            throw new Error('Transaction has already ended.');
        return tx?.database ?? raw;
    }, { getTimestamp, normalizeTimestamp });
    const trans = async (callback) => {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            const frame = { database: transactionDatabase(connection), active: true };
            let rollbackPromise;
            const handle = {
                rollback: () => {
                    if (rollbackPromise)
                        return rollbackPromise;
                    if (!frame.active)
                        return Promise.resolve();
                    frame.active = false;
                    rollbackPromise = connection.rollback();
                    return rollbackPromise;
                },
            };
            try {
                const result = await context.run(frame, () => callback(handle));
                if (rollbackPromise)
                    await rollbackPromise;
                if (frame.active) {
                    await connection.commit();
                    frame.active = false;
                }
                return result;
            }
            catch (error) {
                await handle.rollback().catch(() => { });
                throw error;
            }
            finally {
                frame.active = false;
            }
        }
        finally {
            connection.release();
        }
    };
    async function paginate(builder, page, limit) {
        if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1) {
            throw new RangeError('page and limit must be positive integers');
        }
        const offset = (page - 1) * limit;
        const [[countRow], data] = await Promise.all([
            current().select({ total: native.count() }).from(builder.as('a')),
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
function drizzleMySql(options) {
    const connection = createConnection(options);
    function resolveSelectSource(tableOrName, operation) {
        const table = typeof tableOrName === 'string' ? options.schema[tableOrName] : tableOrName;
        if (!table)
            throw new Error(`${operation}: unknown table "${tableOrName}".`);
        return table;
    }
    function selectSource(tableOrName, fields, distinct) {
        const table = resolveSelectSource(tableOrName, distinct ? 'selectDistinct' : 'select');
        const query = new MySqlQuery(table, connection.current);
        if (native.is(table, native.Subquery)) {
            return distinct ? query.selectDistinct(table, fields) : query.select(table, fields);
        }
        return distinct ? query.selectDistinct(fields) : query.select(fields);
    }
    function select(table, fields) {
        return selectSource(table, fields, false);
    }
    function selectDistinct(table, fields) {
        return selectSource(table, fields, true);
    }
    function selectCount(tableOrName, name) {
        const table = resolveSelectSource(tableOrName, 'selectCount');
        if (native.is(table, native.Subquery))
            return select(table, { [name ?? 'cnt']: native.count() });
        return new MySqlQuery(table, connection.current).selectCount(name);
    }
    return {
        selectCount: selectCount,
        select: select,
        selectDistinct: selectDistinct,
        asc,
        desc,
        count: native__namespace.count,
        countDistinct: native__namespace.countDistinct,
        avg,
        avgDistinct,
        sum,
        sumDistinct,
        max,
        min,
        not: native__namespace.not,
        exists: native__namespace.exists,
        notExists: native__namespace.notExists,
        arrayContains: native__namespace.arrayContains,
        arrayContained: native__namespace.arrayContained,
        arrayOverlaps: native__namespace.arrayOverlaps,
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
        alias: mysqlCore.alias,
        sql: native.sql,
        sqlNumber,
        sqlString,
        sqlBoolean,
        ...connection,
        query: (table) => new MySqlQuery(table, connection.current),
    };
}Object.defineProperty(exports,"asc",{enumerable:true,get:function(){return native.asc}});Object.defineProperty(exports,"count",{enumerable:true,get:function(){return native.count}});Object.defineProperty(exports,"countDistinct",{enumerable:true,get:function(){return native.countDistinct}});Object.defineProperty(exports,"desc",{enumerable:true,get:function(){return native.desc}});Object.defineProperty(exports,"exists",{enumerable:true,get:function(){return native.exists}});Object.defineProperty(exports,"not",{enumerable:true,get:function(){return native.not}});Object.defineProperty(exports,"notExists",{enumerable:true,get:function(){return native.notExists}});Object.defineProperty(exports,"bigint",{enumerable:true,get:function(){return mysqlCore.bigint}});Object.defineProperty(exports,"binary",{enumerable:true,get:function(){return mysqlCore.binary}});Object.defineProperty(exports,"blob",{enumerable:true,get:function(){return mysqlCore.blob}});Object.defineProperty(exports,"boolean",{enumerable:true,get:function(){return mysqlCore.boolean}});Object.defineProperty(exports,"char",{enumerable:true,get:function(){return mysqlCore.char}});Object.defineProperty(exports,"check",{enumerable:true,get:function(){return mysqlCore.check}});Object.defineProperty(exports,"customType",{enumerable:true,get:function(){return mysqlCore.customType}});Object.defineProperty(exports,"date",{enumerable:true,get:function(){return mysqlCore.date}});Object.defineProperty(exports,"datetime",{enumerable:true,get:function(){return mysqlCore.datetime}});Object.defineProperty(exports,"decimal",{enumerable:true,get:function(){return mysqlCore.decimal}});Object.defineProperty(exports,"double",{enumerable:true,get:function(){return mysqlCore.double}});Object.defineProperty(exports,"float",{enumerable:true,get:function(){return mysqlCore.float}});Object.defineProperty(exports,"foreignKey",{enumerable:true,get:function(){return mysqlCore.foreignKey}});Object.defineProperty(exports,"index",{enumerable:true,get:function(){return mysqlCore.index}});Object.defineProperty(exports,"int",{enumerable:true,get:function(){return mysqlCore.int}});Object.defineProperty(exports,"json",{enumerable:true,get:function(){return mysqlCore.json}});Object.defineProperty(exports,"longblob",{enumerable:true,get:function(){return mysqlCore.longblob}});Object.defineProperty(exports,"longtext",{enumerable:true,get:function(){return mysqlCore.longtext}});Object.defineProperty(exports,"mediumblob",{enumerable:true,get:function(){return mysqlCore.mediumblob}});Object.defineProperty(exports,"mediumint",{enumerable:true,get:function(){return mysqlCore.mediumint}});Object.defineProperty(exports,"mediumtext",{enumerable:true,get:function(){return mysqlCore.mediumtext}});Object.defineProperty(exports,"mysqlDatabase",{enumerable:true,get:function(){return mysqlCore.mysqlDatabase}});Object.defineProperty(exports,"mysqlEnum",{enumerable:true,get:function(){return mysqlCore.mysqlEnum}});Object.defineProperty(exports,"mysqlSchema",{enumerable:true,get:function(){return mysqlCore.mysqlSchema}});Object.defineProperty(exports,"mysqlTableCreator",{enumerable:true,get:function(){return mysqlCore.mysqlTableCreator}});Object.defineProperty(exports,"mysqlView",{enumerable:true,get:function(){return mysqlCore.mysqlView}});Object.defineProperty(exports,"primaryKey",{enumerable:true,get:function(){return mysqlCore.primaryKey}});Object.defineProperty(exports,"real",{enumerable:true,get:function(){return mysqlCore.real}});Object.defineProperty(exports,"serial",{enumerable:true,get:function(){return mysqlCore.serial}});Object.defineProperty(exports,"smallint",{enumerable:true,get:function(){return mysqlCore.smallint}});Object.defineProperty(exports,"text",{enumerable:true,get:function(){return mysqlCore.text}});Object.defineProperty(exports,"time",{enumerable:true,get:function(){return mysqlCore.time}});Object.defineProperty(exports,"timestamp",{enumerable:true,get:function(){return mysqlCore.timestamp}});Object.defineProperty(exports,"tinyblob",{enumerable:true,get:function(){return mysqlCore.tinyblob}});Object.defineProperty(exports,"tinyint",{enumerable:true,get:function(){return mysqlCore.tinyint}});Object.defineProperty(exports,"tinytext",{enumerable:true,get:function(){return mysqlCore.tinytext}});Object.defineProperty(exports,"unique",{enumerable:true,get:function(){return mysqlCore.unique}});Object.defineProperty(exports,"uniqueIndex",{enumerable:true,get:function(){return mysqlCore.uniqueIndex}});Object.defineProperty(exports,"varbinary",{enumerable:true,get:function(){return mysqlCore.varbinary}});Object.defineProperty(exports,"varchar",{enumerable:true,get:function(){return mysqlCore.varchar}});Object.defineProperty(exports,"year",{enumerable:true,get:function(){return mysqlCore.year}});exports.MySqlQuery=MySqlQuery;exports.TableColumns=TableColumns;exports.avg=avg;exports.avgBoolean=avgBoolean;exports.avgDistinct=avgDistinct;exports.avgDistinctBoolean=avgDistinctBoolean;exports.avgDistinctNumber=avgDistinctNumber;exports.avgDistinctString=avgDistinctString;exports.avgNumber=avgNumber;exports.avgString=avgString;exports.coalesce=coalesce;exports.coalesceBoolean=coalesceBoolean;exports.coalesceNumber=coalesceNumber;exports.coalesceString=coalesceString;exports.createConditions=createConditions;exports.default=drizzleMySql;exports.drizzleMySql=drizzleMySql;exports.max=max;exports.min=min;exports.mysqlTable=mysqlTable;exports.sum=sum;exports.sumBoolean=sumBoolean;exports.sumDistinct=sumDistinct;exports.sumDistinctBoolean=sumDistinctBoolean;exports.sumDistinctNumber=sumDistinctNumber;exports.sumDistinctString=sumDistinctString;exports.sumNumber=sumNumber;exports.sumString=sumString;