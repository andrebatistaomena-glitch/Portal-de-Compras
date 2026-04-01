/** Armazenamento genérico JSON por coleção (SQLite). */

export const ENTITY_COLLECTIONS = new Set([
  "requisitions",
  "suppliers",
  "contracts",
  "orders",
  "integrations",
  "notifications",
  "portal_settings",
]);

export function assertCollection(collection) {
  if (!ENTITY_COLLECTIONS.has(collection)) {
    const err = new Error(`Coleção inválida: ${collection}`);
    err.statusCode = 400;
    throw err;
  }
}

export function listPayloads(db, collection) {
  assertCollection(collection);
  const stmt = db.prepare(
    `SELECT id, payload FROM app_entities WHERE collection = ? ORDER BY updated_at DESC`,
  );
  stmt.bind([collection]);
  const out = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    try {
      out.push(JSON.parse(row.payload));
    } catch {
      /* skip */
    }
  }
  stmt.free();
  return out;
}

export function getPayload(db, collection, id) {
  assertCollection(collection);
  const stmt = db.prepare(
    `SELECT payload FROM app_entities WHERE collection = ? AND id = ? LIMIT 1`,
  );
  stmt.bind([collection, id]);
  let parsed = null;
  if (stmt.step()) {
    const row = stmt.getAsObject();
    try {
      parsed = JSON.parse(row.payload);
    } catch {
      parsed = null;
    }
  }
  stmt.free();
  return parsed;
}

export function upsertPayload(db, collection, id, obj, updatedBy) {
  assertCollection(collection);
  db.run(
    `INSERT INTO app_entities (collection, id, payload, updated_by, updated_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(collection, id) DO UPDATE SET
       payload = excluded.payload,
       updated_by = excluded.updated_by,
       updated_at = datetime('now')`,
    [collection, id, JSON.stringify(obj), updatedBy ?? null],
  );
}

export function deletePayload(db, collection, id) {
  assertCollection(collection);
  db.run(`DELETE FROM app_entities WHERE collection = ? AND id = ?`, [collection, id]);
}
