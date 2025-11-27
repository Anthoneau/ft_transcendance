# Blockchain Integration Plan

## 🎯 Quick Reminder: How Your Blockchain System Works

### Architecture Overview
Your blockchain system stores tournament scores immutably on the Avalanche Fuji testnet (test environment).

**Components:**
1. **Smart Contract (Scores.sol)** - Deployed on Avalanche Fuji testnet
   - Stores tournament scores with player addresses, scores, and timestamps
   - Only contract owner can add scores (security measure)
   - Anyone can read/query scores (free operations)
   - Events emitted for each score addition (for frontend listening)

2. **TypeScript Service Layer (blockchain.ts)** - Node.js backend
   - Connects to Avalanche testnet via JSON-RPC
   - Uses ethers.js library to interact with the smart contract
   - Reads deployment info (contract address + ABI) from deployment-info.json
   - Three main functions:
     - `addScore()` - Writes to blockchain (costs gas, owner only)
     - `getAllScores()` - Reads all scores (free)
     - `getScoresForTournament()` - Reads specific tournament (free)

3. **Deployment Scripts (deploy.ts)** - Hardhat deployment
   - Deploys the smart contract to Fuji testnet
   - Saves contract address + ABI to deployment-info.json
   - Uses private key from .env for deployment

**Flow:**
Tournament End → Backend calls `addScore()` → Transaction sent to Avalanche → Mined & stored forever → Frontend can query anytime

---

## 📋 Integration Checklist

### ✅ PHASE 1: Environment & Configuration (Week 8 - Days 1-2)

#### 1.1 Environment Variables Setup
- [ ] Create `.env` file in `services/blockhain/` with:
  ```env
  FUJI_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc
  PRIVATE_KEY=your_wallet_private_key_here
  AVALANCHE_FUJI_URL=https://api.avax-test.network/ext/bc/C/rpc
  ```
  **Note:** Typo exists in hardhat.config.ts (line 27) - uses `AVALANCHE_FUJI_URL` but blockchain.ts uses `FUJI_RPC_URL`
  
- [ ] Add `.env` to `.gitignore` to prevent committing secrets
- [ ] Get testnet AVAX tokens from [Avalanche Fuji Faucet](https://faucet.avax.network/)
- [ ] Document the wallet address being used (for team reference)

#### 1.2 Docker Compose Integration
- [ ] Add blockchain service to `services/compose.yml`:
  ```yaml
  blockchain:
    build: blockhain/.
    container_name: blockchain
    tty: true
    volumes:
      - ./blockhain:/usr/src/app/blockchain
      - node_modules_blockchain:/usr/src/app/blockchain/node_modules
    env_file:
      - blockhain/.env
    networks:
      - transcendance
    ports:
      - "3003:3000"  # Avoid conflicts with other services
  ```
  
- [ ] Add blockchain volume to volumes section:
  ```yaml
  volumes:
    node_modules_blockchain:
  ```

#### 1.3 Fix Dockerfile & Startup
- [ ] Fix `services/blockhain/Dockerfile`:
  - Typo: "bulsseye" → "bullseye"
  - WORKDIR path issue: `/usr/src/app/blockchain` doesn't match COPY
  - Should install dependencies during build, not just at startup
  
- [ ] Fix `services/blockhain/startup.sh`:
  - Currently only does `npm install`
  - Needs to start the Express API server
  - Add: `npm run start` or `node dist/server.js`

---

### ✅ PHASE 2: Backend API Service (Week 8 - Days 3-4)

#### 2.1 Create Express API Server
**File: `services/blockhain/srcs/server.ts`** (NEEDS CREATION)

Your blockchain service needs an HTTP API so other services can interact with it:

```typescript
import express from 'express';
import { addScore, getAllScores, getScoresForTournament } from './blockchain.js';

const app = express();
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Add tournament score to blockchain
app.post('/api/blockchain/scores', async (req, res) => {
  try {
    const { tournamentID, player1, player2, scorePlayer1, scorePlayer2 } = req.body;
    
    // Validation
    if (!tournamentID || !player1 || !player2 || 
        scorePlayer1 === undefined || scorePlayer2 === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const tx = await addScore({
      tournamentID,
      player1,
      player2,
      scorePlayer1,
      scorePlayer2
    });
    
    res.json({ 
      success: true, 
      transactionHash: tx.hash,
      message: 'Score added to blockchain'
    });
  } catch (error: any) {
    console.error('Error adding score:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all scores
app.get('/api/blockchain/scores', async (req, res) => {
  try {
    const scores = await getAllScores();
    res.json({ scores });
  } catch (error: any) {
    console.error('Error fetching scores:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get scores for specific tournament
app.get('/api/blockchain/scores/:tournamentId', async (req, res) => {
  try {
    const tournamentId = parseInt(req.params.tournamentId);
    const scores = await getScoresForTournament(tournamentId);
    res.json({ scores });
  } catch (error: any) {
    console.error('Error fetching tournament scores:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Blockchain service listening on port ${PORT}`);
});
```

- [ ] Create `services/blockhain/srcs/server.ts`
- [ ] Add build script to `package.json`: `"start": "node dist/server.js"`
- [ ] Test endpoints with curl/Postman

#### 2.2 Fix Existing Issues
- [ ] **deployment-info.json typo** (line 25 of deploy.ts): `adress` → `address`
- [ ] **blockchain.ts typo** (line 30): `contractAdress` → `contractAddress`
- [ ] **Environment variable mismatch**: Standardize to `FUJI_RPC_URL` everywhere

---

### ✅ PHASE 3: Tournament Service Integration (Week 8 - Days 4-5)

#### 3.1 Add Blockchain Client to Game/Tournament Service
**File: `services/game/src/blockchainClient.ts`** (NEEDS CREATION)

```typescript
// HTTP client to communicate with blockchain service
export class BlockchainClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.BLOCKCHAIN_SERVICE_URL || 'http://blockchain:3000';
  }

  async storeScore(data: {
    tournamentID: number;
    player1: string;
    player2: string;
    scorePlayer1: number;
    scorePlayer2: number;
  }): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/blockchain/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`Failed to store score on blockchain: ${response.statusText}`);
    }

    return response.json();
  }

  async getTournamentScores(tournamentId: number) {
    const response = await fetch(
      `${this.baseUrl}/api/blockchain/scores/${tournamentId}`
    );
    
    if (!response.ok) {
      throw new Error(`Failed to fetch tournament scores: ${response.statusText}`);
    }

    return response.json();
  }
}
```

- [ ] Create blockchain client in game service
- [ ] Install `node-fetch` or use native fetch (Node 18+)

#### 3.2 Integrate with Tournament Logic
**Where to add blockchain calls:**

In your tournament end logic (likely in `services/game/src/GameEngine.ts` or tournament service):

```typescript
// After tournament match completes
async function onTournamentMatchEnd(matchData) {
  // Save to local database first
  await saveMatchToDatabase(matchData);
  
  // Then store on blockchain
  try {
    const blockchainClient = new BlockchainClient();
    await blockchainClient.storeScore({
      tournamentID: matchData.tournamentId,
      player1: matchData.player1Address, // Wallet address or generated
      player2: matchData.player2Address,
      scorePlayer1: matchData.score1,
      scorePlayer2: matchData.score2
    });
    console.log('Score stored on blockchain successfully');
  } catch (error) {
    // Log error but don't fail the match
    console.error('Failed to store on blockchain:', error);
    // Consider adding retry logic or queue
  }
}
```

**Key Integration Points:**
- [ ] Identify where tournament matches end in your code
- [ ] Add blockchain score storage call
- [ ] Handle errors gracefully (blockchain call should not break game flow)
- [ ] Consider adding async queue for blockchain writes (optional)

#### 3.3 Player Address Management
**Challenge:** Blockchain requires Ethereum addresses, but your users don't have wallets.

**Solutions:**
1. **Generate deterministic addresses** (recommended for testing):
   ```typescript
   import { ethers } from 'ethers';
   
   function generatePlayerAddress(userId: number): string {
     // Generate deterministic address from user ID
     const wallet = ethers.Wallet.fromPhrase(
       `player ${userId} seed phrase`
     );
     return wallet.address;
   }
   ```

2. **Use single placeholder addresses** (simplest):
   - Player 1: `0x1111111111111111111111111111111111111111`
   - Player 2: `0x2222222222222222222222222222222222222222`

- [ ] Decide on address generation strategy
- [ ] Implement address generation/mapping
- [ ] Store mapping in database (user_id → wallet_address)

---

### ✅ PHASE 4: Frontend Integration (Week 8 - Day 6)

#### 4.1 Display Blockchain Scores
**File: `services/frontend/src/templates/tournament.html`**

Add blockchain verification badge to tournament results:

```html
<div class="tournament-result">
  <div class="score-display">
    <span>Player 1: {{ score1 }}</span>
    <span>Player 2: {{ score2 }}</span>
  </div>
  
  <!-- Blockchain verification badge -->
  <div class="blockchain-verified" *ngIf="isOnBlockchain">
    <svg><!-- Checkmark icon --></svg>
    <span>Verified on Blockchain</span>
    <a [href]="snowtraceUrl" target="_blank">View on Snowtrace</a>
  </div>
</div>
```

#### 4.2 Query Blockchain Scores
Add TypeScript component to fetch blockchain scores:

```typescript
// services/frontend/src/components/tournament.component.ts
async loadBlockchainScores(tournamentId: number) {
  try {
    const response = await fetch(
      `http://localhost:3003/api/blockchain/scores/${tournamentId}`
    );
    const data = await response.json();
    this.blockchainScores = data.scores;
    this.isOnBlockchain = true;
  } catch (error) {
    console.error('Failed to load blockchain scores:', error);
    this.isOnBlockchain = false;
  }
}
```

#### 4.3 Snowtrace Links
Show links to view transactions on Avalanche explorer:

```typescript
getSnowtraceUrl(txHash: string): string {
  return `https://testnet.snowtrace.io/tx/${txHash}`;
}
```

- [ ] Add blockchain score display to tournament page
- [ ] Add verification badge UI
- [ ] Add Snowtrace links for transparency
- [ ] Test with real blockchain data

---

### ✅ PHASE 5: Deployment & Testing (Week 8 - Day 7)

#### 5.1 Deploy Smart Contract
```bash
cd services/blockhain
npm install
npx hardhat compile
npx hardhat run scripts/deploy.ts --network fuji
```

- [ ] Compile smart contract
- [ ] Deploy to Fuji testnet
- [ ] Verify deployment-info.json is generated
- [ ] Save contract address for reference
- [ ] View contract on Snowtrace

#### 5.2 Testing Checklist
- [ ] **Unit Tests:**
  - Blockchain service endpoints respond correctly
  - Score validation works
  - Error handling works
  
- [ ] **Integration Tests:**
  - Tournament end triggers blockchain call
  - Scores are stored correctly
  - Frontend can query and display scores
  
- [ ] **End-to-End Test:**
  - Play full tournament
  - Verify score appears on blockchain
  - Check Snowtrace for transaction
  - Confirm frontend displays blockchain badge

#### 5.3 Documentation
- [ ] Add blockchain setup instructions to README
- [ ] Document API endpoints
- [ ] Create deployment guide
- [ ] Add troubleshooting section

---

## 🔧 Technical Issues to Fix

### Critical Bugs Found:
1. **Typo in Dockerfile**: `FROM node:20-bulsseye` → `bullseye`
2. **Typo in deploy.ts** (line 25): `adress` → `address`
3. **Typo in blockchain.ts** (line 30): `contractAdress` → `contractAddress`
4. **Environment variable mismatch**: `FUJI_RPC_URL` vs `AVALANCHE_FUJI_URL`
5. **Missing server.ts**: No HTTP API to interact with blockchain service
6. **Incomplete startup.sh**: Only installs deps, doesn't start server
7. **WORKDIR mismatch in Dockerfile**: Path doesn't match COPY destination

---

## 🚀 Dependencies & Requirements

### External Dependencies:
- **Avalanche Fuji Testnet** - Must be online (it's a public testnet)
- **Testnet AVAX** - Free from faucet, needed for gas fees
- **Wallet Private Key** - Keep secret, don't commit to git

### Inter-service Dependencies:
1. **Tournament Service** → **Blockchain Service** (HTTP calls)
2. **Frontend** → **Blockchain Service** (REST API queries)
3. **Blockchain Service** → **Avalanche Fuji RPC** (external)

### Data Flow:
```
Tournament Ends
    ↓
Game Service detects end
    ↓
HTTP POST to Blockchain Service
    ↓
Blockchain Service calls smart contract
    ↓
Transaction sent to Avalanche Fuji
    ↓
Mined & stored on blockchain
    ↓
Frontend queries blockchain service
    ↓
Display verified badge to user
```

---

## 📊 Database Considerations

### Should you store blockchain data locally too?
**Recommendation: YES** - Dual storage approach:

1. **Local Database (SQLite)**
   - Fast queries
   - No network dependency
   - Historical data always available
   - Add column: `blockchain_tx_hash` (nullable)

2. **Blockchain**
   - Immutable proof
   - Transparent verification
   - Trust layer
   - Cannot be deleted/modified

**Schema Addition:**
```sql
ALTER TABLE tournament_matches 
ADD COLUMN blockchain_tx_hash TEXT;
ADD COLUMN blockchain_verified BOOLEAN DEFAULT 0;
```

- [ ] Add blockchain columns to existing tables
- [ ] Store transaction hash after successful blockchain write
- [ ] Add retry mechanism for failed blockchain writes

---

## 🎯 Success Criteria

Your blockchain integration is complete when:

✅ Smart contract deployed on Avalanche Fuji testnet
✅ Tournament scores automatically stored on blockchain
✅ Frontend displays "Verified on Blockchain" badge
✅ Users can click to view transaction on Snowtrace
✅ System handles blockchain failures gracefully
✅ All scores queryable via API
✅ Docker compose includes blockchain service
✅ Documentation complete
✅ Tested end-to-end

---

## ⚠️ Important Notes

### Security:
- **NEVER commit private keys** to git
- Use `.env` for secrets
- Contract owner controls who can add scores

### Gas Costs:
- Each `addScore()` call costs testnet AVAX (free from faucet)
- Reading is always free
- Monitor wallet balance

### Error Handling:
- Blockchain calls can fail (network issues, out of gas, etc.)
- Don't let blockchain failures break your app
- Consider retry queue or manual re-sync

### Testing Environment:
- Fuji testnet is perfect for this project
- Mainnet would cost real money (not needed)
- Testnet can occasionally be slow or congested

---

## 📅 Timeline Estimate

- **Day 1-2:** Environment setup, Docker integration, fix bugs
- **Day 3-4:** Create API server, fix existing code issues
- **Day 5:** Integrate with tournament service, test writes
- **Day 6:** Frontend integration, UI for verification
- **Day 7:** End-to-end testing, documentation, polish

**Total: 7 days** (matches your Week 8 plan in ROADMAP.md)

---

## 🆘 Troubleshooting Guide

### "Deployment info file not found"
→ Run deployment script first: `npx hardhat run scripts/deploy.ts --network fuji`

### "Insufficient funds"
→ Get testnet AVAX from faucet: https://faucet.avax.network/

### "Cannot connect to blockchain"
→ Check FUJI_RPC_URL in .env, verify internet connection

### "Transaction failed"
→ Check gas limits in hardhat config, verify wallet has AVAX

### "Contract call reverted"
→ Only owner can add scores, check deployer address matches signer

---

## 🔗 Useful Links

- Avalanche Fuji Faucet: https://faucet.avax.network/
- Snowtrace (Testnet Explorer): https://testnet.snowtrace.io/
- Hardhat Docs: https://hardhat.org/docs
- Ethers.js Docs: https://docs.ethers.org/
- OpenZeppelin Contracts: https://docs.openzeppelin.com/

---

**Good luck with the integration! Your blockchain code is solid, it just needs to be wired up to the rest of your app. 🚀**
