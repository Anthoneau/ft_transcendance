import sqlite3 from "sqlite3";
import { open } from "sqlite";

export async function openDb() {
  return open({
    filename: "./auth.db",
    driver: sqlite3.Database
  });
}

export async function initDb() {
  const db = await openDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS auth_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      two_fa_code TEXT,
      two_fa_expires_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log("✅ Auth data table ready!");
}

export async function addAuthData(userId: number, email: string, passwordHash: string) {
  const db = await openDb();
  const result = await db.run(
    "INSERT INTO auth_data (user_id, email, password_hash) VALUES (?, ?, ?)",
    [userId, email, passwordHash]
  );
  console.log(`✅ Auth data for user ${userId} added`);
  await db.close();
}

export async function getPasswordHash(email: string): Promise<string | undefined> {
  const db = await openDb();
  const result = await db.get("SELECT password_hash FROM auth_data WHERE email = ?", email);
  await db.close();
  return result?.password_hash;
}

export async function getUserIdByEmail(email: string): Promise<number | undefined> {
  const db = await openDb();
  const result = await db.get("SELECT user_id FROM auth_data WHERE email = ?", email);
  await db.close();
  return result?.user_id;
}

export async function save2FACode(email: string, code: string, expiresAt: Date) {
  const db = await openDb();
  await db.run(
    "UPDATE auth_data SET two_fa_code = ?, two_fa_expires_at = ? WHERE email = ?",
    [code, expiresAt.toISOString(), email]
  );
  console.log(`✅ 2FA code saved for ${email}`);
  await db.close();
}

export async function verify2FACode(email: string, code: string): Promise<boolean> {
  const db = await openDb();
  const result = await db.get(
    "SELECT two_fa_code, two_fa_expires_at FROM auth_data WHERE email = ?",
    email
  );
  await db.close();

  if (!result || !result.two_fa_code || !result.two_fa_expires_at) {
    return false;
  }

  const expiresAt = new Date(result.two_fa_expires_at);
  const now = new Date();

  if (now > expiresAt) {
    return false;
  }

  return result.two_fa_code === code;
}

export async function clear2FACode(email: string) {
  const db = await openDb();
  await db.run(
    "UPDATE auth_data SET two_fa_code = NULL, two_fa_expires_at = NULL WHERE email = ?",
    [email]
  );
  await db.close();
}
