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
      two_fa_code TEXT,
      two_fa_expires_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
    console.log("✅ Auth data table ready!");
}
