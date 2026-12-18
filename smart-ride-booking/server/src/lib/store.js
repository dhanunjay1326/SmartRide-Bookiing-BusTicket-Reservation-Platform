import mongoose from 'mongoose';
import { config } from '../config/index.js';

/**
 * Repository layer.
 *
 * The app uses MongoDB/Mongoose in production. When MONGO_URI is not configured
 * (or MongoDB cannot be reached in development), the same repository API is
 * backed by an in-process store so every feature remains fully usable locally.
 * No route/controller needs to know which backend is active.
 */

const memory = new Map();
const POPULATE_COLLECTIONS = {
  user: 'users',
  operator: 'users',
  bus: 'buses',
  ride: 'rides',
  booking: 'bookings',
  payment: 'payments',
  route: 'routes',
};

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date);

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function serialize(doc) {
  if (!doc) return null;
  const raw = typeof doc.toObject === 'function' ? doc.toObject({ virtuals: true }) : doc;
  const out = plain(raw);
  out.id = String(out._id);
  return out;
}

function getPath(doc, key) {
  return key.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), doc);
}

/** Resolve a dotted path, expanding arrays so `seats.number` matches any seat. */
function getValues(doc, key) {
  let current = [doc];
  key.split('.').forEach((part) => {
    const next = [];
    current.forEach((item) => {
      if (Array.isArray(item)) item.forEach((entry) => next.push(entry == null ? undefined : entry[part]));
      else if (item && typeof item === 'object') next.push(item[part]);
      else next.push(undefined);
    });
    current = next;
  });
  return current;
}

function comparable(value) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return value;
}

function testCondition(value, condition) {
  if (condition instanceof RegExp) return condition.test(String(value ?? ''));
  if (condition instanceof Date) return comparable(value) === condition.getTime();
  if (Array.isArray(condition)) return condition.some((item) => String(item) === String(value));
  if (isObject(condition)) {
    return Object.entries(condition).every(([op, expected]) => {
      const left = comparable(value);
      const right = comparable(expected);
      switch (op) {
        case '$eq': return String(left) === String(right);
        case '$ne': return String(left) !== String(right);
        case '$gt': return left > right;
        case '$gte': return left >= right;
        case '$lt': return left < right;
        case '$lte': return left <= right;
        case '$in': return expected.some((item) => String(comparable(item)) === String(left));
        case '$nin': return !expected.some((item) => String(comparable(item)) === String(left));
        case '$regex': {
          const regex = expected instanceof RegExp
            ? expected
            : new RegExp(expected, condition.$options || 'i');
          return regex.test(String(value ?? ''));
        }
        case '$options': return true;
        case '$exists': return (value !== undefined) === expected;
        case '$all': return Array.isArray(value) && expected.every((item) => value.includes(item));
        default: return false;
      }
    });
  }
  if (value instanceof Date || condition instanceof Date) return comparable(value) === comparable(condition);
  if (typeof value === 'object' && value !== null) return JSON.stringify(value) === JSON.stringify(condition);
  return String(value) === String(condition);
}

export function matchDocument(doc, filter = {}) {
  return Object.entries(filter || {}).every(([key, condition]) => {
    if (key === '$or') return condition.some((sub) => matchDocument(doc, sub));
    if (key === '$and') return condition.every((sub) => matchDocument(doc, sub));
    if (key === '$nor') return !condition.some((sub) => matchDocument(doc, sub));
    return getValues(doc, key).some((value) => testCondition(value, condition));
  });
}

function pickFields(doc, select) {
  if (!select) return doc;
  if (select === '+password') return doc;
  const excluded = select.split(' ').filter((field) => field.startsWith('-')).map((field) => field.slice(1));
  if (excluded.length) {
    const clone = { ...doc };
    excluded.forEach((field) => delete clone[field]);
    return clone;
  }
  const included = [...new Set([...select.split(' ').filter(Boolean), '_id'])];
  return included.reduce((acc, field) => {
    if (field in doc) acc[field] = doc[field];
    return acc;
  }, {});
}

function applyPopulate(doc, populate) {
  if (!populate) return doc;
  const specs = (Array.isArray(populate) ? populate : [populate]).map((item) =>
    typeof item === 'string' ? { path: item } : item,
  );
  specs.forEach(({ path, select }) => {
    if (!(path in doc)) return;
    const collection = POPULATE_COLLECTIONS[path];
    if (!collection) return;
    const lookup = (id) => {
      if (!id) return null;
      const found = memory.get(collection)?.find((item) => String(item._id) === String(id));
      return found ? pickFields(serialize(found), select) : null;
    };
    doc[path] = Array.isArray(doc[path]) ? doc[path].map(lookup) : lookup(doc[path]);
  });
  return doc;
}

function applySort(docs, sort) {
  if (!sort) return docs;
  const entries = typeof sort === 'string'
    ? sort.split(' ').map((field) => [field.replace(/^-/, ''), field.startsWith('-') ? -1 : 1])
    : Object.entries(sort);
  return [...docs].sort((a, b) => {
    for (const [field, direction] of entries) {
      const left = comparable(getPath(a, field));
      const right = comparable(getPath(b, field));
      if (left < right) return -1 * direction;
      if (left > right) return 1 * direction;
    }
    return 0;
  });
}

function setPath(target, key, value) {
  const parts = key.split('.');
  let cursor = target;
  parts.forEach((part, index) => {
    if (index === parts.length - 1) {
      cursor[part] = value;
      return;
    }
    if (!cursor[part] || typeof cursor[part] !== 'object') cursor[part] = {};
    cursor = cursor[part];
  });
}

function applyUpdate(doc, update) {
  const next = { ...doc };
  if (update.$set) Object.entries(update.$set).forEach(([field, value]) => setPath(next, field, value));
  if (update.$inc) {
    Object.entries(update.$inc).forEach(([field, amount]) => {
      setPath(next, field, (Number(getPath(next, field)) || 0) + amount);
    });
  }
  if (update.$push) {
    Object.entries(update.$push).forEach(([field, value]) => {
      const current = Array.isArray(next[field]) ? [...next[field]] : [];
      if (isObject(value) && value.$each) current.push(...value.$each);
      else current.push(value);
      next[field] = current;
    });
  }
  if (update.$pull) {
    Object.entries(update.$pull).forEach(([field, value]) => {
      if (Array.isArray(next[field])) next[field] = next[field].filter((item) => !testCondition(item, value));
    });
  }
  if (update.$addToSet) {
    Object.entries(update.$addToSet).forEach(([field, value]) => {
      const current = Array.isArray(next[field]) ? [...next[field]] : [];
      const values = isObject(value) && value.$each ? value.$each : [value];
      values.forEach((item) => {
        if (!current.some((existing) => String(existing) === String(item))) current.push(item);
      });
      next[field] = current;
    });
  }
  Object.entries(update).forEach(([field, value]) => {
    if (!field.startsWith('$')) setPath(next, field, value);
  });
  next.updatedAt = new Date();
  return next;
}

function applyDefaults(Model, data) {
  const result = { ...data };
  if (!Model?.schema) return result;
  Object.entries(Model.schema.paths).forEach(([path, schemaType]) => {
    if (path === '_id' || path === '__v' || getPath(result, path) !== undefined) return;
    const defaultValue = schemaType.defaultValue;
    if (defaultValue === undefined) return;
    let value = typeof defaultValue === 'function' ? defaultValue() : defaultValue;
    if (value instanceof Date) value = new Date(value);
    else if (isObject(value) || Array.isArray(value)) value = plain(value);
    setPath(result, path, value);
  });
  return result;
}

function memoryCollection(name) {
  if (!memory.has(name)) memory.set(name, []);
  return memory.get(name);
}

function memoryFind(name, filter = {}, options = {}) {
  let docs = memoryCollection(name)
    .filter((doc) => matchDocument(serialize(doc), filter))
    .map((doc) => serialize(doc));
  docs = applySort(docs, options.sort);
  if (options.skip) docs = docs.slice(options.skip);
  if (options.limit) docs = docs.slice(0, options.limit);
  docs = docs.map((doc) => applyPopulate(doc, options.populate));
  if (options.select) docs = docs.map((doc) => pickFields(doc, options.select));
  return docs;
}

function buildQuery(Model, filter = {}, options = {}) {
  let query = Model.find(filter);
  if (options.sort) query = query.sort(options.sort);
  if (options.skip) query = query.skip(options.skip);
  if (options.limit) query = query.limit(options.limit);
  if (options.select) query = query.select(options.select);
  if (options.populate) {
    const specs = Array.isArray(options.populate) ? options.populate : [options.populate];
    specs.forEach((spec) => {
      if (typeof spec === 'string') query = query.populate(spec);
      else query = query.populate(spec.path, spec.select);
    });
  }
  return query.lean();
}

export function repo(name, Model) {
  const memoryEnabled = () => config.dbMode === 'memory' || mongoose.connection.readyState !== 1;

  return {
    name,
    Model,
    isMemory: memoryEnabled,
    async find(filter = {}, options = {}) {
      if (memoryEnabled()) return memoryFind(name, filter, options);
      const docs = await buildQuery(Model, filter, options);
      return docs.map(serialize);
    },
    async findOne(filter = {}, options = {}) {
      if (memoryEnabled()) {
        const [doc] = memoryFind(name, filter, { ...options, limit: 1 });
        return doc || null;
      }
      const doc = await buildQuery(Model, filter, options);
      return doc ? serialize(doc) : null;
    },
    async findById(id, options = {}) {
      return this.findOne({ _id: id }, options);
    },
    async create(data) {
      if (memoryEnabled()) {
        const now = new Date();
        const doc = {
          _id: new mongoose.Types.ObjectId().toString(),
          ...applyDefaults(Model, data),
          createdAt: data.createdAt || now,
          updatedAt: data.updatedAt || now,
        };
        memoryCollection(name).push(doc);
        return serialize(doc);
      }
      return serialize(await Model.create(data));
    },
    async insertMany(rows) {
      const results = [];
      for (const row of rows) results.push(await this.create(row));
      return results;
    },
    async updateById(id, update) {
      if (memoryEnabled()) {
        const list = memoryCollection(name);
        const index = list.findIndex((doc) => String(doc._id) === String(id));
        if (index === -1) return null;
        list[index] = applyUpdate(list[index], update);
        return serialize(list[index]);
      }
      return serialize(await Model.findByIdAndUpdate(id, update, { new: true, runValidators: true }).lean());
    },
    async updateOne(filter, update) {
      const found = await this.findOne(filter, { select: '_id' });
      return found ? this.updateById(found._id, update) : null;
    },
    async updateMany(filter, update) {
      if (memoryEnabled()) {
        const list = memoryCollection(name);
        let count = 0;
        for (let index = 0; index < list.length; index += 1) {
          if (matchDocument(serialize(list[index]), filter)) {
            list[index] = applyUpdate(list[index], update);
            count += 1;
          }
        }
        return { modifiedCount: count, matchedCount: count };
      }
      const result = await Model.updateMany(filter, { ...update, $set: { ...(update.$set || {}), updatedAt: new Date() } });
      return { modifiedCount: result.modifiedCount, matchedCount: result.matchedCount };
    },
    async deleteById(id) {
      if (memoryEnabled()) {
        const list = memoryCollection(name);
        const index = list.findIndex((doc) => String(doc._id) === String(id));
        if (index === -1) return false;
        list.splice(index, 1);
        return true;
      }
      const result = await Model.findByIdAndDelete(id);
      return Boolean(result);
    },
    async deleteMany(filter = {}) {
      if (memoryEnabled()) {
        const list = memoryCollection(name);
        const kept = list.filter((doc) => !matchDocument(serialize(doc), filter));
        const removed = list.length - kept.length;
        memory.set(name, kept);
        return { deletedCount: removed };
      }
      const result = await Model.deleteMany(filter);
      return { deletedCount: result.deletedCount };
    },
    async countDocuments(filter = {}) {
      if (memoryEnabled()) return memoryCollection(name).filter((doc) => matchDocument(serialize(doc), filter)).length;
      return Model.countDocuments(filter);
    },
    /** Direct access to underlying in-memory array (seed + dev utilities only). */
    memoryCollection,
  };
}

export { serialize };
