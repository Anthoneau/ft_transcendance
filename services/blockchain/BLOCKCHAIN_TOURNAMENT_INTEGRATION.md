# Blockchain Tournament Integration Guide

**Created:** 2025-12-05  
**For:** Infinite Tournament System with Local Multiplayer

---

## 🎯 **What to Store on Blockchain for Your Tournament System**

Based on your **local multiplayer + infinite tournament** setup, here's what makes sense:

### **Store on Blockchain:**
```typescript
{
  tournamentID: number,      // Your ongoing tournament ID
  player1: string,           // Player 1 wallet address (derived from user ID)
  player2: string,           // Player 2 wallet address  
  scorePlayer1: number,      // Final score (e.g., 10)
  scorePlayer2: number,      // Final score (e.g., 2)
  timestamp: number          // Auto-added by smart contract
}
```

### **What This Represents:**
- Each **match result** in your infinite tournament
- The **point differential** is calculated client-side (10-2 = 8 points for player1)
- Blockchain stores **immutable proof** that this match happened
- Leaderboard is calculated by aggregating all matches for the tournament

---

## 🏗️ **Complete Architecture: How Services Interact**

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                             │
│  (Frontend - plays game locally, 2 players on same machine)    │
└────────────┬────────────────────────────────────────────────────┘
             │
             │ WebSocket (game state)
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    GAME SERVICE (port 7777)                     │
│  • Manages game logic via GameEngine                            │
│  • Receives inputs from both players                            │
│  • When game ends → triggers match result                       │
└────────────┬────────────────────────────────────────────────────┘
             │
             │ HTTP POST (match result)
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                  USERS SERVICE (local database)                 │
│  • Stores user profiles in users.db (SQLite)                   │
│  • Creates match_results table (NEW)                            │
│  • Saves: match_id, tournament_id, player1_id, player2_id,     │
│           score1, score2, points_earned, blockchain_tx_hash     │
└────────────┬────────────────────────────────────────────────────┘
             │
             │ HTTP POST (async)
             ▼
┌─────────────────────────────────────────────────────────────────┐
│              BLOCKCHAIN SERVICE (port 3003)                     │
│  • Express API server (server.ts)                               │
│  • Endpoints:                                                   │
│    POST /api/blockchain/scores - Store match                    │
│    GET  /api/blockchain/scores - Get all matches               │
│    GET  /api/blockchain/scores/:tournamentId - Get tournament   │
└────────────┬────────────────────────────────────────────────────┘
             │
             │ JSON-RPC (via ethers.js)
             ▼
┌─────────────────────────────────────────────────────────────────┐
│           AVALANCHE FUJI TESTNET (Public Blockchain)            │
│  • Smart Contract deployed at: 0x7E18...747D                    │
│  • Stores all tournament matches permanently                    │
│  • Anyone can verify scores                                     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 **Database Schema Updates Needed**

You need to add tournament tracking to your SQLite database:

### **1. Create Tournaments Table**
```sql
CREATE TABLE IF NOT EXISTS tournaments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'active',  -- 'active' or 'ended'
  started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ended_at DATETIME
);
```

### **2. Create Match Results Table**
```sql
CREATE TABLE IF NOT EXISTS match_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tournament_id INTEGER NOT NULL,
  player1_id INTEGER NOT NULL,
  player2_id INTEGER NOT NULL,
  player1_score INTEGER NOT NULL,
  player2_score INTEGER NOT NULL,
  player1_points INTEGER NOT NULL,  -- Score differential (8 in your example)
  player2_points INTEGER NOT NULL,  -- Negative or 0
  blockchain_tx_hash TEXT,          -- Hash of blockchain transaction
  blockchain_verified BOOLEAN DEFAULT 0,
  played_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id),
  FOREIGN KEY (player1_id) REFERENCES users(id),
  FOREIGN KEY (player2_id) REFERENCES users(id)
);
```

### **3. Add to `users/src/db.ts`:**
```typescript
export async function initDb() {
  const db = await openDb();
  
  // Existing users table...
  
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tournaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      ended_at DATETIME
    )
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS match_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id INTEGER NOT NULL,
      player1_id INTEGER NOT NULL,
      player2_id INTEGER NOT NULL,
      player1_score INTEGER NOT NULL,
      player2_score INTEGER NOT NULL,
      player1_points INTEGER NOT NULL,
      player2_points INTEGER NOT NULL,
      blockchain_tx_hash TEXT,
      blockchain_verified BOOLEAN DEFAULT 0,
      played_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id),
      FOREIGN KEY (player1_id) REFERENCES users(id),
      FOREIGN KEY (player2_id) REFERENCES users(id)
    )
  `);

  console.log("✅ All tables ready!");
}
```

---

## 🔄 **Step-by-Step Flow: Match End to Blockchain**

### **Step 1: Game Ends** (`game/src/server.ts`)

When game reaches final score, detect winner and send result:

```typescript
// In your WebSocket message handler
if (msg.type === 'game_end' && msg.payload) {
  const { player1Id, player2Id, score1, score2, tournamentId } = msg.payload;
  
  // Calculate points (score differential)
  const pointsDiff = score1 - score2;
  const player1Points = pointsDiff > 0 ? pointsDiff : 0;
  const player2Points = pointsDiff < 0 ? Math.abs(pointsDiff) : 0;
  
  // Send to users service to save
  await saveMatchResult({
    tournamentId,
    player1Id,
    player2Id,
    score1,
    score2,
    player1Points,
    player2Points
  });
}
```

### **Step 2: Save to Local DB** (`users/src/server.ts`)

Add new endpoint to save match and trigger blockchain:

```typescript
// New endpoint in users service
app.post('/api/matches', async (req, res) => {
  const { tournamentId, player1Id, player2Id, score1, score2, player1Points, player2Points } = req.body;
  
  const db = await openDb();
  
  // Save to local database FIRST
  const result = await db.run(`
    INSERT INTO match_results 
    (tournament_id, player1_id, player2_id, player1_score, player2_score, player1_points, player2_points)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [tournamentId, player1Id, player2Id, score1, score2, player1Points, player2Points]);
  
  const matchId = result.lastID;
  
  // Async: Send to blockchain (don't wait for it)
  storeOnBlockchain(matchId, tournamentId, player1Id, player2Id, score1, score2)
    .catch(err => console.error('Blockchain storage failed:', err));
  
  res.json({ success: true, matchId });
});
```

### **Step 3: Store on Blockchain** (`users/src/blockchainClient.ts`)

Create helper to call blockchain service:

```typescript
async function storeOnBlockchain(
  matchId: number,
  tournamentId: number, 
  player1Id: number,
  player2Id: number,
  score1: number,
  score2: number
) {
  // Generate wallet addresses from user IDs (deterministic)
  const player1Address = generateAddressFromUserId(player1Id);
  const player2Address = generateAddressFromUserId(player2Id);
  
  // Call blockchain service
  const response = await fetch('http://blockchain:3000/api/blockchain/scores', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tournamentID: tournamentId,
      player1: player1Address,
      player2: player2Address,
      scorePlayer1: score1,
      scorePlayer2: score2
    })
  });
  
  if (!response.ok) {
    throw new Error('Blockchain storage failed');
  }
  
  const data = await response.json();
  const txHash = data.transactionHash;
  
  // Update local DB with blockchain proof
  const db = await openDb();
  await db.run(`
    UPDATE match_results 
    SET blockchain_tx_hash = ?, blockchain_verified = 1
    WHERE id = ?
  `, [txHash, matchId]);
  
  console.log(`✅ Match ${matchId} verified on blockchain: ${txHash}`);
}

// Helper: Generate Ethereum address from user ID
function generateAddressFromUserId(userId: number): string {
  // Simple deterministic generation
  // In production, you might want to store these in DB
  const paddedId = userId.toString(16).padStart(40, '0');
  return `0x${paddedId}`;
}
```

---

## 🎨 **Frontend: Display Leaderboard with Blockchain Verification**

### **Query Tournament Leaderboard:**

```typescript
// Frontend: Get tournament standings
async function loadTournamentStandings(tournamentId: number) {
  // Get from local database (fast)
  const response = await fetch(`/api/tournaments/${tournamentId}/standings`);
  const standings = await response.json();
  
  // standings = [
  //   { userId: 1, username: "Alice", totalPoints: 42, matchesPlayed: 5, verified: true },
  //   { userId: 2, username: "Bob", totalPoints: 38, matchesPlayed: 4, verified: true },
  //   ...
  // ]
  
  displayLeaderboard(standings);
}

// Backend endpoint to calculate standings
app.get('/api/tournaments/:id/standings', async (req, res) => {
  const tournamentId = req.params.id;
  const db = await openDb();
  
  const standings = await db.all(`
    SELECT 
      u.id as userId,
      u.username,
      SUM(CASE WHEN m.player1_id = u.id THEN m.player1_points ELSE m.player2_points END) as totalPoints,
      COUNT(*) as matchesPlayed,
      MIN(m.blockchain_verified) as verified
    FROM users u
    JOIN match_results m ON (m.player1_id = u.id OR m.player2_id = u.id)
    WHERE m.tournament_id = ?
    GROUP BY u.id
    ORDER BY totalPoints DESC
  `, [tournamentId]);
  
  res.json(standings);
});
```

### **Display with Blockchain Badge:**

```html
<div class="leaderboard">
  <h2>Tournament Leaderboard</h2>
  <table>
    <tr>
      <th>Rank</th>
      <th>Player</th>
      <th>Points</th>
      <th>Matches</th>
      <th>Status</th>
    </tr>
    <tr *ngFor="let player of standings; let i = index">
      <td>{{ i + 1 }}</td>
      <td>{{ player.username }}</td>
      <td>{{ player.totalPoints }}</td>
      <td>{{ player.matchesPlayed }}</td>
      <td>
        <span *ngIf="player.verified" class="blockchain-badge">
          ✓ Blockchain Verified
        </span>
      </td>
    </tr>
  </table>
</div>
```

---

## 🎯 **What Gets Stored Where**

| Data | Local Database (SQLite) | Blockchain |
|------|------------------------|-----------|
| User profiles | ✅ | ❌ |
| Match results | ✅ | ✅ |
| Points calculation | ✅ | ❌ (calculated from scores) |
| Leaderboard | ✅ (computed) | ❌ (can be computed from blockchain) |
| Blockchain TX hash | ✅ | N/A |
| Game state/history | ✅ | ❌ |

**Why dual storage?**
- **Local DB:** Fast queries, always available, full control
- **Blockchain:** Immutable proof, public verification, transparency

---

## 🚀 **Implementation Checklist**

### Phase 1: Database Setup
- [ ] Add tournaments table to SQLite schema
- [ ] Add match_results table to SQLite schema
- [ ] Update `users/src/db.ts` initDb() function
- [ ] Run database migration/initialization

### Phase 2: Game Service Integration
- [ ] Add game end detection in `game/src/server.ts`
- [ ] Calculate point differential on match end
- [ ] Send match result to users service via HTTP POST

### Phase 3: Users Service Updates
- [ ] Create POST `/api/matches` endpoint
- [ ] Save match results to local database
- [ ] Create blockchain client helper
- [ ] Implement generateAddressFromUserId()
- [ ] Call blockchain service asynchronously

### Phase 4: Blockchain Service
- [ ] Ensure server.ts is running (already complete)
- [ ] Test POST `/api/blockchain/scores` endpoint
- [ ] Verify transactions on Snowtrace

### Phase 5: Frontend
- [ ] Create GET `/api/tournaments/:id/standings` endpoint
- [ ] Build leaderboard component
- [ ] Add blockchain verification badge UI
- [ ] Display Snowtrace links for transparency

### Phase 6: Testing
- [ ] Play full match and verify database storage
- [ ] Check blockchain transaction appears
- [ ] Verify leaderboard calculations are correct
- [ ] Test with multiple matches and players
- [ ] Check error handling (blockchain failures)

---

## ⚠️ **Important Notes**

### **Local Multiplayer Considerations:**
- Both players play on same machine/browser
- Game service receives inputs from both
- Need to identify both players (pass user IDs from frontend)
- Frontend must know which user is logged in AND who the invited player is

### **Async Blockchain Storage:**
- Don't block game flow waiting for blockchain
- Save to local DB first (fast, reliable)
- Blockchain call happens in background
- If blockchain fails, match is still recorded locally
- Can retry failed blockchain writes later

### **Address Generation:**
- Users don't have real crypto wallets
- Generate deterministic addresses from user IDs
- Could also use: username hash, email hash, or store generated addresses in DB
- Current implementation: `0x` + userId padded to 40 hex chars

### **Gas Costs:**
- Each match costs testnet AVAX (free from faucet)
- Monitor wallet balance
- For high-volume tournaments, consider batching multiple matches into single transaction

### **Error Handling:**
- Blockchain network can be slow or down
- Handle timeouts gracefully
- Log failures for manual review
- Consider retry queue for failed transactions

---

## 🔗 **Useful Resources**

- **Deployed Contract:** `0x7E1852e2b4ECE5Df9678B779c87e0aa0eaCB747D`
- **Snowtrace (view transactions):** https://testnet.snowtrace.io/
- **Fuji Faucet (get testnet AVAX):** https://faucet.avax.network/
- **Your Blockchain Integration Plan:** `BLOCKCHAIN_INTEGRATION_PLAN.md`

---

## 📝 **Summary**

**The blockchain stores match-level data, not aggregated leaderboard!**

The leaderboard is computed from all matches, either from your local DB (recommended for speed) or by querying all blockchain matches for a tournament and summing them up.

This gives you the best of both worlds:
- ⚡ Fast local queries
- 🔒 Immutable blockchain proof
- 🎮 Non-blocking user experience
- 🌐 Public verification via Snowtrace

Your tournament system will have **transparent, verifiable** scoring that can't be tampered with! 🎯⛓️
