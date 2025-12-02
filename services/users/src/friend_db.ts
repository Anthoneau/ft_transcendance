import sqlite3 from "sqlite3";
import {openDb} from "./db.js"

export async function friendsTable() {
  const db = await openDb();
  await db.exec(`
    CREATE TABLE IF NOT EXISTS friendships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      requester_id INTEGER NOT NULL,
      addressee_id INTEGER NOT NULL,
      status TEXT CHECK(status IN ('pending','accepted')) DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(requester_id, addressee_id)
    );
  `);
  await db.close();
}


export async function addFriendship(requester: number, addressee: number) {
  if (requester === addressee) {
    throw new Error("Cannot add yourself as friend");
  }

  const db = await openDb();

  // Vérifier si une relation existe déjà dans un sens
  const existing = await db.get(
    "SELECT * FROM friendships WHERE requester_id = ? AND addressee_id = ?",
    [requester, addressee]
  );

  if (existing) {
    throw new Error("Friend request already sent");
  }

  // Vérifier si une demande existe EN SENS INVERSE
  const reverse = await db.get(
    "SELECT * FROM friendships WHERE requester_id = ? AND addressee_id = ?",
    [addressee, requester]
  );

  if (reverse && reverse.status === "pending") {
    // Auto acceptation (logique moderne : Discord / Facebook)
    await db.run(
      "UPDATE friendships SET status = 'accepted' WHERE id = ?",
      [reverse.id]
    );
    await db.close();
    return { autoAccepted: true };
  }

  // Sinon créer une nouvelle demande
  await db.run(
    "INSERT INTO friendships (requester_id, addressee_id, status) VALUES (?, ?, 'pending')",
    [requester, addressee]
  );

  await db.close();
}


export async function updateStatus(requester: number, addressee: number, accepted: boolean) {
  const db = await openDb();

  if (accepted) {
    await db.run(
      "UPDATE friendships SET status = 'accepted' WHERE requester_id = ? AND addressee_id = ?",
      [requester, addressee]
    );
  } else {
    await db.run(
      "DELETE FROM friendships WHERE requester_id = ? AND addressee_id = ?",
      [requester, addressee]
    );
  }

  await db.close();
}

export async function getUserFriendships(userId: number) {
  const db = await openDb();

  const friendships = await db.all(
    `SELECT 
      id,
      CASE 
        WHEN requester_id = ? THEN addressee_id
        ELSE requester_id
      END as friend_id,
      status,
      requester_id = ? as is_requester,
      created_at,
      updated_at
    FROM friendships 
    WHERE (requester_id = ? OR addressee_id = ?)
    ORDER BY created_at DESC`,
    [userId, userId, userId, userId]
  );

  await db.close();
  return friendships;
}

