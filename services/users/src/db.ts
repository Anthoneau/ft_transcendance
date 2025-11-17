import sqlite3 from "sqlite3";
import { open } from "sqlite";

export async function openDb() {
  return open({
    filename: "./users.db",   // database file
    driver: sqlite3.Database
  });
}

export async function initDb() {
  const db = await openDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log("✅ Users table ready!!!");
}

export async function addUser(name: string, email: string, password: string) {
  const db = await openDb();
    const result = await db.run(
      "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
      [name, email, password]
    );
    console.log(`✅ User "${name}" added`);
}

export async function getUsers() {
  const db = await openDb();
  const users = await db.all("SELECT * FROM users");
  
  return users;
}
export async function getUserHashPassword(email: string | undefined) {
  const db = await openDb();
  const result = await db.get("SELECT password_hash FROM users WHERE email = ?", email);
  
  return result?.password_hash;
}
export async function getUserId(email: string):Promise<number|undefined>{
  const db = await openDb();
  const result = await db.get("SELECT id FROM users WHERE email = ?", email);
  
  return result ? result.id : undefined;
}
