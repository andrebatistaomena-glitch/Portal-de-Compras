async function parseJsonError(res: Response): Promise<string> {
  try {
    const j = (await res.json()) as { error?: string };
    return j.error ?? res.statusText;
  } catch {
    return res.statusText;
  }
}

export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  const res = await fetch("/api/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim() }),
  });
  if (!res.ok) {
    throw new Error(await parseJsonError(res));
  }
  const body = (await res.json()) as { message?: string };
  return { message: body.message ?? "" };
}

export async function validateResetToken(token: string): Promise<boolean> {
  const q = encodeURIComponent(token);
  const res = await fetch(`/api/auth/reset-password/validate?token=${q}`);
  if (!res.ok) return false;
  const body = (await res.json()) as { valid?: boolean };
  return Boolean(body.valid);
}

export async function submitNewPassword(token: string, senha: string): Promise<void> {
  const res = await fetch("/api/auth/reset-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: token.trim(), senha }),
  });
  if (!res.ok) {
    throw new Error(await parseJsonError(res));
  }
}
