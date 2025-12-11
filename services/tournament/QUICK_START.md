# Quick Start Guide - Tournament Service

## 🚀 Starting the Service

```bash
# Navigate to services directory
cd services

# Start tournament and blockchain services
docker-compose up --build tournament blockchain

# Service will be running on http://localhost:3004
```

## 📋 Quick Test Commands

### 1. Create a Tournament
```bash
curl -X POST http://localhost:3004/tournaments \
  -H "Content-Type: application/json" \
  -d '{"name": "Winter Championship", "max_players": 8}'
  
# Response: {"id":1,"name":"Winter Championship",...}
```

### 2. Register Players
```bash
curl -X POST http://localhost:3004/tournaments/1/register \
  -H "Content-Type: application/json" \
  -d '{"player_alias": "Alice"}'

curl -X POST http://localhost:3004/tournaments/1/register \
  -H "Content-Type: application/json" \
  -d '{"player_alias": "Bob"}'
```

### 3. Start Tournament
```bash
curl -X POST http://localhost:3004/tournaments/1/start
# Generates brackets automatically
```

### 4. View Brackets
```bash
curl http://localhost:3004/tournaments/1/brackets | jq
```

### 5. Record Match Result
```bash
curl -X POST http://localhost:3004/tournaments/matches \
  -H "Content-Type: application/json" \
  -d '{
    "tournament_id": 1,
    "player_left_alias": "Alice",
    "player_right_alias": "Bob",
    "winner": "left",
    "score_left": 10,
    "score_right": 5
  }'
```

### 6. View Leaderboard
```bash
curl http://localhost:3004/tournaments/1/leaderboard | jq
```

## 🧪 Automated Testing

```bash
cd services/tournament
./test-api.sh
```

## 🔍 Troubleshooting

### Service won't start
```bash
# Check logs
docker logs tournament

# Rebuild container
docker-compose up --build tournament
```

### Can't connect to blockchain service
```bash
# Ensure blockchain service is running
docker ps | grep blockchain

# Check blockchain service logs
docker logs blockchain
```

### Database issues
```bash
# Database file location: services/tournament/tournament.db
# To reset, remove the file and restart
docker-compose restart tournament
```

## 📊 Monitoring

### Check service health
```bash
# View logs
docker logs -f tournament

# Check if service is responding
curl http://localhost:3004/tournaments
```

## 🔗 Integration Examples

### From Frontend (JavaScript/TypeScript)
```javascript
// Create tournament
const response = await fetch('http://localhost:3004/tournaments', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    name: 'Spring Tournament', 
    max_players: 8 
  })
});
const tournament = await response.json();

// Register player
await fetch(`http://localhost:3004/tournaments/${tournament.id}/register`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ player_alias: 'PlayerName' })
});
```

### From Game Service (After Match Ends)
```typescript
// Send match result to tournament service
async function recordTournamentMatch(
  tournamentId: number,
  player1: string,
  player2: string,
  winner: 'left' | 'right',
  score1: number,
  score2: number
) {
  const response = await fetch('http://tournament:3000/tournaments/matches', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tournament_id: tournamentId,
      player_left_alias: player1,
      player_right_alias: player2,
      winner: winner,
      score_left: score1,
      score_right: score2
    })
  });
  
  return await response.json();
}
```

## 📱 API Response Examples

### Tournament Object
```json
{
  "id": 1,
  "name": "Winter Championship",
  "status": "registration",
  "max_players": 8,
  "created_at": "2025-12-11T12:00:00.000Z"
}
```

### Bracket Object
```json
{
  "id": 1,
  "tournament_id": 1,
  "round": 1,
  "position": 0,
  "player1_alias": "Alice",
  "player2_alias": "Bob",
  "winner_alias": null,
  "match_id": null
}
```

### Match Object
```json
{
  "id": 1,
  "tournament_id": 1,
  "player_left_alias": "Alice",
  "player_right_alias": "Bob",
  "winner_alias": "Alice",
  "score_left": 10,
  "score_right": 5,
  "blockchain_tx_hash": "0x123...",
  "blockchain_verified": true,
  "created_at": "2025-12-11T12:30:00.000Z"
}
```

## ✅ Verification Checklist

- [ ] Service starts without errors
- [ ] Can create tournament
- [ ] Can register players
- [ ] Can start tournament
- [ ] Brackets are generated correctly
- [ ] Can record match results
- [ ] Brackets update after match
- [ ] Leaderboard calculates correctly
- [ ] Blockchain integration works (check logs for tx hash)

## 📚 Additional Documentation

- Full API reference: `README.md`
- Implementation details: `IMPLEMENTATION_COMPLETE.md`
- Blockchain guide: `BLOCKCHAIN_TOURNAMENT_INTEGRATION.md`
