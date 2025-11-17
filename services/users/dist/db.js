"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openDb = openDb;
exports.initDb = initDb;
exports.addUser = addUser;
exports.getUsers = getUsers;
exports.getUserHashPassword = getUserHashPassword;
exports.getUserId = getUserId;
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
async function getUsers() {
    const db = await openDb();
    const users = await db.all("SELECT * FROM users");
    return users;
}
async function getUserHashPassword(email) {
    const db = await openDb();
    const result = await db.get("SELECT password_hash FROM users WHERE email = ?", email);
    return result?.password_hash;
}
async function getUserId(email) {
    const db = await openDb();
    const result = await db.get("SELECT id FROM users WHERE email = ?", email);
    return result ? result.id : undefined;
}
