import crypto from "crypto";

export function hashToken(plain) {
  return crypto.createHash("sha256").update(String(plain), "utf8").digest("hex");
}

export function generateResetToken() {
  return crypto.randomBytes(32).toString("base64url");
}

/**
 * Remove tokens antigos do utilizador e insere um novo; devolve o token em texto claro (só para o e-mail).
 */
export function issueResetToken(database, userId) {
  const token = generateResetToken();
  const tokenHash = hashToken(token);
  const expiresAt = Date.now() + 60 * 60 * 1000;
  database.run(`DELETE FROM password_reset_tokens WHERE user_id = ?`, [userId]);
  database.run(
    `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)`,
    [userId, tokenHash, expiresAt],
  );
  return token;
}

export function findUserIdByToken(database, plainToken) {
  const tokenHash = hashToken(plainToken);
  const stmt = database.prepare(
    `SELECT user_id FROM password_reset_tokens WHERE token_hash = ? AND expires_at > ? LIMIT 1`,
  );
  stmt.bind([tokenHash, Date.now()]);
  let userId = null;
  if (stmt.step()) {
    const row = stmt.getAsObject();
    userId = row.user_id;
  }
  stmt.free();
  return userId;
}

export function deleteAllTokensForUser(database, userId) {
  database.run(`DELETE FROM password_reset_tokens WHERE user_id = ?`, [userId]);
}
