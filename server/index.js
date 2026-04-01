import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import session from "express-session";
import { getDb, saveDb } from "./db.js";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { listPayloads, upsertPayload, deletePayload, getPayload } from "./entitiesStore.js";
import { buildDashboardPayload } from "./dashboardBuilder.js";
import { buildIndicatorsSnapshot } from "./indicatorsBuilder.js";
import {
  issueResetToken,
  findUserIdByToken,
  deleteAllTokensForUser,
} from "./passwordReset.js";
import { sendPasswordResetEmail, isSmtpConfigured } from "./mail.js";

const serverDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(serverDir, "../.env") });
dotenv.config({ path: path.join(serverDir, "../.env.local"), override: true });

const app = express();
const PORT = process.env.PORT || 3001;

if (process.env.TRUST_PROXY === "1" || process.env.TRUST_PROXY === "true") {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: "5mb" }));

const SESSION_NAME = process.env.SESSION_NAME || "sid";
const SESSION_SECRET = process.env.SESSION_SECRET || "dev_session_secret_change_me";

const cookieSecure = process.env.COOKIE_SECURE
  ? process.env.COOKIE_SECURE === "true" || process.env.COOKIE_SECURE === "1"
  : process.env.NODE_ENV === "production";

class SqlJsSessionStore extends session.Store {
  get(sid, cb) {
    (async () => {
      const database = await getDb();
      const stmt = database.prepare(
        "SELECT sess, expires FROM sessions WHERE sid = ? LIMIT 1"
      );
      stmt.bind([sid]);
      let value = null;
      if (stmt.step()) {
        const row = stmt.getAsObject ? stmt.getAsObject() : null;
        const arr = stmt.get ? stmt.get() : [];
        const sess = row?.sess ?? arr[0] ?? null;
        const expires = row?.expires ?? arr[1] ?? Date.now() - 1;
        if (Number(expires) > Date.now()) {
          value = sess ? JSON.parse(sess) : null;
        } else {
          database.run("DELETE FROM sessions WHERE sid = ?", [sid]);
          saveDb();
        }
      }
      stmt.free();
      return value;
    })()
      .then((value) => cb(null, value))
      .catch((err) => cb(err));
  }

  set(sid, sessionData, cb) {
    (async () => {
      const database = await getDb();
      const expiresRaw = sessionData?.cookie?.expires;
      const expires =
        typeof expiresRaw === "string" || expiresRaw instanceof Date
          ? new Date(expiresRaw).getTime()
          : Date.now() + 7 * 24 * 60 * 60 * 1000;

      database.run(
        `INSERT INTO sessions (sid, sess, expires)
         VALUES (?, ?, ?)
         ON CONFLICT(sid) DO UPDATE SET
           sess = excluded.sess,
           expires = excluded.expires`,
        [sid, JSON.stringify(sessionData), expires]
      );
      saveDb();
    })()
      .then(() => cb?.())
      .catch((err) => cb?.(err));
  }

  destroy(sid, cb) {
    (async () => {
      const database = await getDb();
      database.run("DELETE FROM sessions WHERE sid = ?", [sid]);
      saveDb();
    })()
      .then(() => cb?.())
      .catch((err) => cb?.(err));
  }
}

app.use(
  session({
    name: SESSION_NAME,
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new SqlJsSessionStore(),
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: cookieSecure,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

function requireAuth(req, res, next) {
  if (req.session?.user) return next();
  res.status(401).json({ error: "unauthorized" });
}

function requireAdmin(req, res, next) {
  const p = req.session?.user?.perfil;
  if (p === "admin" || p === "administrador") return next();
  res.status(403).json({ error: "Acesso reservado a administradores." });
}

function loadAllQuotationMapJsons(db) {
  const result = db.exec("SELECT map_json FROM quotation_maps");
  if (!result.length || !result[0].values.length) return [];
  const col = result[0].columns.indexOf("map_json");
  const out = [];
  for (const row of result[0].values) {
    try {
      out.push(JSON.parse(row[col]));
    } catch {
      /* skip */
    }
  }
  return out;
}

const DEFAULT_PORTAL_SETTINGS = {
  politicas: {
    slaRequisicaoHoras: 48,
    prazoCotacaoDias: 5,
    alertaRenovacaoContratoDias: 90,
  },
  alertas: {
    emailPedidosAtrasados: true,
    emailContratosRenovacao: true,
    digestDiario: false,
  },
  ambiente: {
    nomeExibicao: "Certa Procurement",
    identificador: "certa-procurement",
    fuso: "America/Sao_Paulo",
  },
  seguranca: {
    sessaoMinutos: 480,
    exigirMfaComprador: false,
  },
};

function deepMergeDefaults(base, over) {
  if (!over || typeof over !== "object") return JSON.parse(JSON.stringify(base));
  const o = JSON.parse(JSON.stringify(base));
  for (const k of Object.keys(over)) {
    if (over[k] != null && typeof over[k] === "object" && !Array.isArray(over[k]) && o[k]) {
      o[k] = { ...o[k], ...over[k] };
    } else {
      o[k] = over[k];
    }
  }
  return o;
}

function mapUserRowToPortalUser(row) {
  const perfil = row.perfil === "admin" ? "administrador" : "comprador";
  return {
    id: row.id,
    nome: row.nome,
    email: row.email,
    perfil,
    status: row.status === "inativo" ? "inativo" : "ativo",
    area: row.area || "",
    telefone: row.telefone || "",
    dataCadastro: String(row.created_at || "").slice(0, 10) || "—",
  };
}

function rowsFromExec(db, sql) {
  const result = db.exec(sql);
  if (!result.length || !result[0].values.length) return [];
  const cols = result[0].columns;
  return result[0].values.map((row) => {
    const o = {};
    cols.forEach((c, i) => (o[c] = row[i]));
    return o;
  });
}

// ========== FRONTEND (BUILD) ==========
// Se existir a pasta `dist`, o servidor também serve o frontend.
const distPath = path.join(serverDir, "..", "dist");
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// ========== AUTH ==========

app.get("/api/auth/me", (req, res) => {
  res.json(req.session?.user || null);
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, senha } = req.body || {};
    const emailNorm = String(email || "").trim().toLowerCase();
    const senhaStr = String(senha || "");
    if (!emailNorm || !senhaStr) {
      return res.status(400).json({ error: "Campos obrigatórios: email, senha" });
    }

    const db = await getDb();
    const stmt = db.prepare(
      "SELECT id, nome, email, password_hash, perfil FROM users WHERE email = ? LIMIT 1"
    );
    stmt.bind([emailNorm]);
    if (!stmt.step()) {
      stmt.free();
      return res.status(401).json({ error: "Usuário ou senha inválidos." });
    }

    const row = stmt.getAsObject ? stmt.getAsObject() : null;
    const passwordHash = row?.password_hash;
    const ok = passwordHash ? bcrypt.compareSync(senhaStr, passwordHash) : false;
    stmt.free();

    if (!ok) return res.status(401).json({ error: "Usuário ou senha inválidos." });

    const user = {
      id: row.id,
      nome: row.nome,
      email: row.email,
      perfil: row.perfil,
    };

    req.session.user = user;
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/auth/logout", (req, res) => {
  const clear = () => {
    res.clearCookie(SESSION_NAME);
    res.json({ ok: true });
  };
  if (!req.session) return clear();
  req.session.destroy(() => clear());
});

const GENERIC_FORGOT_MSG =
  "Se o e-mail existir na base, enviaremos instruções em instantes.";

app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body || {};
    const emailNorm = String(email || "").trim().toLowerCase();
    if (!emailNorm) {
      return res.status(400).json({ error: "E-mail obrigatório." });
    }

    const db = await getDb();
    const stmt = db.prepare("SELECT id, email FROM users WHERE email = ? LIMIT 1");
    stmt.bind([emailNorm]);
    if (!stmt.step()) {
      stmt.free();
      return res.json({ ok: true, message: GENERIC_FORGOT_MSG });
    }
    const row = stmt.getAsObject();
    stmt.free();

    const isProd = process.env.NODE_ENV === "production";
    let base = String(process.env.APP_PUBLIC_URL || "").replace(/\/$/, "");
    if (!base) {
      base = isProd ? "" : "http://localhost:5173";
    }
    if (isProd && !base) {
      return res.status(503).json({
        error:
          "APP_PUBLIC_URL não está definido no servidor (URL pública do portal, sem barra final).",
      });
    }

    if (isProd && !isSmtpConfigured()) {
      return res.status(503).json({
        error:
          "Servidor de e-mail não configurado. Defina SMTP_HOST e credenciais no ambiente.",
      });
    }

    const token = issueResetToken(db, row.id);
    saveDb();

    const resetUrl = `${base}/redefinir-senha?token=${encodeURIComponent(token)}`;

    if (!isSmtpConfigured()) {
      console.log(
        `\n[dev] SMTP ausente — link de recuperação para ${row.email}:\n${resetUrl}\n`,
      );
      return res.json({ ok: true, message: GENERIC_FORGOT_MSG });
    }

    const mailResult = await sendPasswordResetEmail({ to: row.email, resetUrl });
    if (!mailResult.ok) {
      if (isProd) {
        return res.status(500).json({
          error: "Não foi possível enviar o e-mail. Tente novamente mais tarde.",
        });
      }
      console.warn(`[dev] Falha SMTP (${mailResult.error}). Link:\n${resetUrl}\n`);
      return res.json({ ok: true, message: GENERIC_FORGOT_MSG });
    }

    return res.json({ ok: true, message: GENERIC_FORGOT_MSG });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/auth/reset-password/validate", async (req, res) => {
  try {
    const token = String(req.query.token || "").trim();
    if (!token) return res.json({ valid: false });
    const db = await getDb();
    const userId = findUserIdByToken(db, token);
    res.json({ valid: Boolean(userId) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { token, senha } = req.body || {};
    const tokenStr = String(token || "").trim();
    const senhaStr = String(senha || "");
    if (!tokenStr || !senhaStr) {
      return res.status(400).json({ error: "Campos obrigatórios: token, senha" });
    }
    if (senhaStr.length < 6) {
      return res.status(400).json({ error: "A senha deve ter pelo menos 6 caracteres." });
    }

    const db = await getDb();
    const userId = findUserIdByToken(db, tokenStr);
    if (!userId) {
      return res.status(400).json({
        error: "Link inválido ou expirado. Solicite uma nova recuperação de senha.",
      });
    }

    const hash = bcrypt.hashSync(senhaStr, 10);
    db.run(`UPDATE users SET password_hash = ? WHERE id = ?`, [hash, userId]);
    deleteAllTokensForUser(db, userId);
    saveDb();
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ========== COTAÇÕES (Mapa / Lista de cotações) ==========

app.get("/api/cotacoes", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const rows = rowsFromExec(db, `
      SELECT uid, numero, data, suppliers, rows, subtotal, comprador_id, comprador_nome, created_at
      FROM cotacoes
      ORDER BY created_at DESC
    `);
    const list = rows.map((r) => ({
      uid: r.uid,
      id: r.numero,
      data: r.data,
      suppliers: JSON.parse(r.suppliers),
      rows: JSON.parse(r.rows),
      subtotal: r.subtotal,
      compradorId: r.comprador_id,
      compradorNome: r.comprador_nome,
    }));
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ========== COTAÇÕES — mapa comparativo (JSON QuotationMapData, por utilizador) ==========

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function validateQuotationMapPayload(body) {
  if (!isPlainObject(body)) return "Payload inválido";
  if (!body.id || typeof body.id !== "string") return "Campo id é obrigatório";
  if (!body.numero || typeof body.numero !== "string") return "Campo numero é obrigatório";
  if (!Array.isArray(body.fornecedores) || body.fornecedores.length < 1) {
    return "Campo fornecedores deve ser um array";
  }
  if (!Array.isArray(body.itens)) return "Campo itens deve ser um array";
  return null;
}

app.get("/api/quotation-maps", requireAuth, async (req, res) => {
  try {
    const userId = req.session.user.id;
    const db = await getDb();
    const stmt = db.prepare(
      `SELECT map_json FROM quotation_maps WHERE owner_id = ? ORDER BY updated_at DESC`
    );
    stmt.bind([userId]);
    const list = [];
    while (stmt.step()) {
      const row = stmt.getAsObject();
      try {
        list.push(JSON.parse(row.map_json));
      } catch {
        /* ignora registo corrompido */
      }
    }
    stmt.free();
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/quotation-maps", requireAuth, async (req, res) => {
  try {
    const errMsg = validateQuotationMapPayload(req.body);
    if (errMsg) return res.status(400).json({ error: errMsg });

    const map = req.body;
    const userId = req.session.user.id;
    const db = await getDb();

    const chk = db.prepare(
      "SELECT owner_id FROM quotation_maps WHERE id = ? LIMIT 1"
    );
    chk.bind([map.id]);
    let existingOwner = null;
    if (chk.step()) {
      const row = chk.getAsObject();
      existingOwner = row.owner_id;
    }
    chk.free();

    if (existingOwner != null && existingOwner !== userId) {
      return res.status(403).json({ error: "Esta cotação pertence a outro utilizador." });
    }

    db.run(
      `INSERT INTO quotation_maps (id, owner_id, map_json, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(id) DO UPDATE SET
         map_json = excluded.map_json,
         updated_at = datetime('now'),
         owner_id = excluded.owner_id`,
      [map.id, userId, JSON.stringify(map)]
    );
    saveDb();
    res.json({ ok: true, id: map.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/quotation-maps/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.session.user.id;
    const id = String(req.params.id || "");
    if (!id) return res.status(400).json({ error: "id obrigatório" });

    const db = await getDb();
    db.run(`DELETE FROM quotation_maps WHERE id = ? AND owner_id = ?`, [id, userId]);
    saveDb();
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/cotacoes", requireAuth, async (req, res) => {
  try {
    const { uid, id, data, suppliers, rows, subtotal, compradorId, compradorNome } = req.body;
    if (!id || !data || !suppliers || !rows) {
      return res.status(400).json({ error: "Campos obrigatórios: id, data, suppliers, rows" });
    }
    const db = await getDb();
    const uidVal = uid || `cot_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    db.run(
      `INSERT INTO cotacoes (uid, numero, data, suppliers, rows, subtotal, comprador_id, comprador_nome)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(uid) DO UPDATE SET
         numero = excluded.numero,
         data = excluded.data,
         suppliers = excluded.suppliers,
         rows = excluded.rows,
         subtotal = excluded.subtotal,
         comprador_id = excluded.comprador_id,
         comprador_nome = excluded.comprador_nome`,
      [uidVal, id, data, JSON.stringify(suppliers), JSON.stringify(rows), subtotal ?? 0, compradorId ?? "", compradorNome ?? ""]
    );
    saveDb();
    res.json({ ok: true, uid: uidVal });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ========== COMPRAS MENSAIS ==========

app.get("/api/compras/:mes/:unidade", requireAuth, async (req, res) => {
  try {
    const { mes, unidade } = req.params;
    const db = await getDb();
    const stmt = db.prepare("SELECT payload FROM compras_mensais WHERE mes = ? AND unidade = ?");
    stmt.bind([mes, unidade]);
    let payload = null;
    if (stmt.step()) {
      const row = stmt.getAsObject ? stmt.getAsObject() : { payload: stmt.get()[0] };
      payload = row.payload != null ? JSON.parse(row.payload) : null;
    }
    stmt.free();
    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/compras", requireAuth, async (req, res) => {
  try {
    const { mes, unidade, payload } = req.body;
    if (!mes || !unidade || payload === undefined) {
      return res.status(400).json({ error: "Campos obrigatórios: mes, unidade, payload" });
    }
    const db = await getDb();
    db.run(
      `INSERT INTO compras_mensais (mes, unidade, payload, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(mes, unidade) DO UPDATE SET
         payload = excluded.payload,
         updated_at = datetime('now')`,
      [mes, unidade, JSON.stringify(payload)]
    );
    saveDb();
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ========== ENTIDADES (JSON) — requisições, fornecedores, etc. ==========

app.get("/api/entities/:collection", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const list = listPayloads(db, req.params.collection);
    res.json(list);
  } catch (err) {
    const code = err.statusCode || 500;
    if (code === 400) return res.status(400).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/entities/:collection", requireAuth, async (req, res) => {
  try {
    const collection = req.params.collection;
    const body = req.body;
    if (!body || typeof body.id !== "string" || !body.id) {
      return res.status(400).json({ error: "JSON deve conter id (string)" });
    }
    const db = await getDb();
    upsertPayload(db, collection, body.id, body, req.session.user.id);
    saveDb();
    res.json({ ok: true, id: body.id });
  } catch (err) {
    const code = err.statusCode || 500;
    if (code === 400) return res.status(400).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/entities/:collection/:id", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    deletePayload(db, req.params.collection, req.params.id);
    saveDb();
    res.json({ ok: true });
  } catch (err) {
    const code = err.statusCode || 500;
    if (code === 400) return res.status(400).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ========== CONFIGURAÇÕES DO PORTAL ==========

app.get("/api/portal-settings", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const stored = getPayload(db, "portal_settings", "default");
    res.json(deepMergeDefaults(DEFAULT_PORTAL_SETTINGS, stored));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/portal-settings", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    upsertPayload(db, "portal_settings", "default", req.body, req.session.user.id);
    saveDb();
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ========== DASHBOARD / INDICADORES ==========

app.get("/api/dashboard", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const requisitions = listPayloads(db, "requisitions");
    const orders = listPayloads(db, "orders");
    const suppliers = listPayloads(db, "suppliers");
    const contracts = listPayloads(db, "contracts");
    const quotationMaps = loadAllQuotationMapJsons(db);
    res.json(
      buildDashboardPayload({
        requisitions,
        orders,
        suppliers,
        contracts,
        quotationMaps,
      }),
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/indicators", requireAuth, async (req, res) => {
  try {
    const period = String(req.query.period || "mes");
    const allowed = ["hoje", "semana", "mes", "trimestre", "ano"];
    const p = allowed.includes(period) ? period : "mes";
    const db = await getDb();
    const snapshot = buildIndicatorsSnapshot(p, {
      requisitions: listPayloads(db, "requisitions"),
      orders: listPayloads(db, "orders"),
      contracts: listPayloads(db, "contracts"),
      suppliers: listPayloads(db, "suppliers"),
    });
    res.json(snapshot);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ========== UTILIZADORES (diretório) ==========

app.get("/api/portal-users", requireAuth, requireAdmin, async (req, res) => {
  try {
    const db = await getDb();
    const rows = rowsFromExec(
      db,
      `SELECT id, nome, email, perfil, created_at,
              COALESCE(status, 'ativo') AS status,
              COALESCE(area, '') AS area,
              COALESCE(telefone, '') AS telefone
       FROM users ORDER BY nome COLLATE NOCASE`,
    );
    res.json(rows.map(mapUserRowToPortalUser));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/portal-users", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { email, nome, senha, perfil, area, telefone } = req.body || {};
    const emailNorm = String(email || "").trim().toLowerCase();
    const nomeStr = String(nome || "").trim();
    const senhaStr = String(senha || "");
    if (!emailNorm || !nomeStr || !senhaStr) {
      return res.status(400).json({ error: "Campos obrigatórios: email, nome, senha" });
    }
    const dbPerfil =
      perfil === "administrador" || perfil === "admin" ? "admin" : "comprador";
    const id = `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const db = await getDb();
    const chk = db.prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    chk.bind([emailNorm]);
    if (chk.step()) {
      chk.free();
      return res.status(409).json({ error: "E-mail já cadastrado." });
    }
    chk.free();
    const hash = bcrypt.hashSync(senhaStr, 10);
    db.run(
      `INSERT INTO users (id, nome, email, password_hash, perfil, status, area, telefone)
       VALUES (?, ?, ?, ?, ?, 'ativo', ?, ?)`,
      [id, nomeStr, emailNorm, hash, dbPerfil, String(area || ""), String(telefone || "")],
    );
    saveDb();
    res.json({ ok: true, id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.patch("/api/portal-users/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || "");
    const { nome, perfil, status, area, telefone, senha } = req.body || {};
    const db = await getDb();
    const stmt = db.prepare("SELECT id FROM users WHERE id = ? LIMIT 1");
    stmt.bind([id]);
    if (!stmt.step()) {
      stmt.free();
      return res.status(404).json({ error: "Utilizador não encontrado." });
    }
    stmt.free();

    const sets = [];
    const vals = [];
    if (nome != null) {
      sets.push("nome = ?");
      vals.push(String(nome).trim());
    }
    if (perfil != null) {
      sets.push("perfil = ?");
      vals.push(perfil === "administrador" || perfil === "admin" ? "admin" : "comprador");
    }
    if (status != null) {
      sets.push("status = ?");
      vals.push(status === "inativo" ? "inativo" : "ativo");
    }
    if (area != null) {
      sets.push("area = ?");
      vals.push(String(area));
    }
    if (telefone != null) {
      sets.push("telefone = ?");
      vals.push(String(telefone));
    }
    if (senha != null && String(senha).length > 0) {
      sets.push("password_hash = ?");
      vals.push(bcrypt.hashSync(String(senha), 10));
    }
    if (!sets.length) return res.json({ ok: true });
    vals.push(id);
    db.run(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`, vals);
    saveDb();
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor API rodando em http://localhost:${PORT}`);
});
