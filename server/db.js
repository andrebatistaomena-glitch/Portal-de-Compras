import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import initSqlJs from "sql.js";
import bcrypt from "bcryptjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, "data");
const dbPath = path.join(dataDir, "comparativo.db");

let db = null;

function initSchema(database) {
  database.run(`
    CREATE TABLE IF NOT EXISTS cotacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uid TEXT NOT NULL UNIQUE,
      numero TEXT NOT NULL,
      data TEXT NOT NULL,
      suppliers TEXT NOT NULL,
      rows TEXT NOT NULL,
      subtotal REAL NOT NULL DEFAULT 0,
      comprador_id TEXT,
      comprador_nome TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);
  database.run(`
    CREATE TABLE IF NOT EXISTS compras_mensais (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mes TEXT NOT NULL,
      unidade TEXT NOT NULL,
      payload TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(mes, unidade)
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      perfil TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      sid TEXT PRIMARY KEY,
      sess TEXT NOT NULL,
      expires INTEGER NOT NULL
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS quotation_maps (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      map_json TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);
  database.run(
    `CREATE INDEX IF NOT EXISTS idx_quotation_maps_owner ON quotation_maps(owner_id)`
  );

  database.run(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);
  database.run(
    `CREATE INDEX IF NOT EXISTS idx_password_reset_token_hash ON password_reset_tokens(token_hash)`
  );

  database.run(`
    CREATE TABLE IF NOT EXISTS app_entities (
      collection TEXT NOT NULL,
      id TEXT NOT NULL,
      payload TEXT NOT NULL,
      updated_by TEXT,
      updated_at TEXT DEFAULT (datetime('now')),
      PRIMARY KEY (collection, id)
    )
  `);

  migrateUsersExtraColumns(database);
}

function migrateUsersExtraColumns(database) {
  const tryAlter = (sql) => {
    try {
      database.run(sql);
    } catch {
      /* coluna já existe */
    }
  };
  tryAlter(`ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'ativo'`);
  tryAlter(`ALTER TABLE users ADD COLUMN area TEXT DEFAULT ''`);
  tryAlter(`ALTER TABLE users ADD COLUMN telefone TEXT DEFAULT ''`);
}

function saveDbToFile(database) {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    const data = database.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  } catch (e) {
    console.error("Erro ao salvar banco:", e.message);
  }
}

export async function getDb() {
  if (db) return db;
  const SQL = await initSqlJs();
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }
  initSchema(db);
  ensureUsers(db);
  return db;
}

export function saveDb() {
  if (db) saveDbToFile(db);
}

function ensureUsers(database) {
  const seed = [
    {
      id: "user_001",
      nome: "André Omena",
      email: "andre.omena@certacon.com.br",
      senha: "123456",
      perfil: "admin",
    },
    {
      id: "user_002",
      nome: "Fabio Souza",
      email: "fabio.souza@certacon.com.br",
      senha: "123456",
      perfil: "comprador",
    },
    {
      id: "user_003",
      nome: "João Souza",
      email: "joao",
      senha: "123456",
      perfil: "comprador",
    },
    {
      id: "user_004",
      nome: "Marina Alves",
      email: "marina.alves@certa.com.br",
      senha: "123456",
      perfil: "admin",
    },
    {
      id: "user_005",
      nome: "Ricardo Mendes",
      email: "ricardo.mendes@certa.com.br",
      senha: "123456",
      perfil: "comprador",
    },
  ];

  for (const u of seed) {
    const stmt = database.prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    stmt.bind([u.email]);
    const exists = stmt.step();
    stmt.free();
    if (exists) continue;

    const passwordHash = bcrypt.hashSync(u.senha, 10);
    database.run(
      `INSERT INTO users (id, nome, email, password_hash, perfil)
       VALUES (?, ?, ?, ?, ?)`,
      [u.id, u.nome, u.email, passwordHash, u.perfil]
    );
  }
}
