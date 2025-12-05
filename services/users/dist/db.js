"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openDb = openDb;
exports.initDb = initDb;
exports.addUser = addUser;
exports.getUserById = getUserById;
exports.getUserByEmail = getUserByEmail;
exports.getUserHashPassword = getUserHashPassword;
exports.getUserTokenVersion = getUserTokenVersion;
exports.getUserTwoFa = getUserTwoFa;
exports.getUserIdAndToken = getUserIdAndToken;
exports.ModifyUserTokenVersion = ModifyUserTokenVersion;
exports.updateUser = updateUser;
const sqlite3_1 = __importDefault(require("sqlite3"));
const sqlite_1 = require("sqlite");
async function openDb() {
    return (0, sqlite_1.open)({
        filename: "./users.db", // database file
        driver: sqlite3_1.default.Database
    });
}
async function initDb() {
    const db = await openDb();
    await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      token_version INTEGER DEFAULT 1,
      twoFa INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
    console.log("✅ Users table ready!!!");
}
async function addUser(name, email, password) {
    const db = await openDb();
    const result = await db.run("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)", [name, email, password]);
    console.log(`✅ User "${name}" added`);
}
//for rest api
async function getUserById(id) {
    const db = await openDb();
    const data = await db.get("SELECT * FROM users WHERE id = ?", [id]);
    await db.close();
    return data;
}
async function getUserByEmail(email) {
    const db = await openDb();
    const data = await db.get("SELECT * FROM users WHERE email = ?", [email]);
    await db.close();
    return data;
}
/////////////////////////////////////
async function getUserHashPassword(email) {
    const db = await openDb();
    const result = await db.get("SELECT password_hash FROM users WHERE email = ?", email);
    await db.close();
    return result?.password_hash;
}
async function getUserTokenVersion(id) {
    const db = await openDb();
    const result = await db.get("SELECT  token_version FROM users WHERE id = ?", id);
    await db.close();
    return result ? result.token_version : undefined;
}
async function getUserTwoFa(id) {
    const db = await openDb();
    const result = await db.get("SELECT  twoFa FROM users WHERE id = ?", id);
    await db.close();
    return result ? result.twoFa : undefined;
}
async function getUserIdAndToken(email) {
    const db = await openDb();
    const result = await db.get("SELECT id, token_version FROM users WHERE email = ?", email);
    await db.close();
    return result ? [result.id, result.token_version] : undefined;
}
async function ModifyUserTokenVersion(id) {
    const db = await openDb();
    await db.run("UPDATE users SET token_version = token_version + 1 WHERE id = ?", id);
    console.log("token version modified");
    await db.close();
}
async function updateUser(userId, updates) {
    const db = await openDb();
    // Build dynamic SQL depending on fields provided
    const fields = [];
    const values = [];
    if (updates.username) {
        fields.push("username = ?");
        values.push(updates.username);
    }
    if (updates.email) {
        fields.push("email = ?");
        values.push(updates.email);
    }
    if (fields.length === 0) {
        await db.close();
        throw new Error("No fields to update");
    }
    // Add the WHERE id = ?
    values.push(userId);
    const sql = `
    UPDATE users
    SET ${fields.join(", ")},
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
    try {
        await db.run(sql, values);
        // Return updated user
        const updatedUser = await db.get("SELECT * FROM users WHERE id = ?", [
            userId,
        ]);
        await db.close();
        return updatedUser;
    }
    catch (err) {
        await db.close();
        throw err;
    }
}
