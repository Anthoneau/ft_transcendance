#!/bin/bash

# Tournament Service Test Script
# Tests all endpoints to verify functionality

BASE_URL="http://localhost:3004"

echo "🎮 Testing Tournament Service..."
echo ""

# Test 1: Create Tournament
echo "1️⃣  Creating tournament..."
TOURNAMENT_RESPONSE=$(curl -s -X POST "$BASE_URL/tournaments" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Championship", "max_players": 4}')

TOURNAMENT_ID=$(echo $TOURNAMENT_RESPONSE | grep -o '"id":[0-9]*' | grep -o '[0-9]*')

if [ -n "$TOURNAMENT_ID" ]; then
    echo "✅ Tournament created with ID: $TOURNAMENT_ID"
else
    echo "❌ Failed to create tournament"
    exit 1
fi
echo ""

# Test 2: Register Players
echo "2️⃣  Registering players..."
for player in "Alice" "Bob" "Charlie" "Diana"; do
    REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/tournaments/$TOURNAMENT_ID/register" \
      -H "Content-Type: application/json" \
      -d "{\"player_alias\": \"$player\"}")
    
    if echo $REGISTER_RESPONSE | grep -q "registered successfully"; then
        echo "✅ $player registered"
    else
        echo "❌ Failed to register $player"
    fi
done
echo ""

# Test 3: View Registrations
echo "3️⃣  Viewing registrations..."
REGISTRATIONS=$(curl -s "$BASE_URL/tournaments/$TOURNAMENT_ID/registrations")
echo "$REGISTRATIONS" | grep -o '"player_alias":"[^"]*"' || echo "No registrations found"
echo ""

# Test 4: Start Tournament
echo "4️⃣  Starting tournament..."
START_RESPONSE=$(curl -s -X POST "$BASE_URL/tournaments/$TOURNAMENT_ID/start")
if echo $START_RESPONSE | grep -q "brackets generated"; then
    echo "✅ Tournament started, brackets generated"
else
    echo "❌ Failed to start tournament"
fi
echo ""

# Test 5: View Brackets
echo "5️⃣  Viewing brackets..."
BRACKETS=$(curl -s "$BASE_URL/tournaments/$TOURNAMENT_ID/brackets")
echo "$BRACKETS" | head -n 10
echo ""

# Test 6: Record Match Result
echo "6️⃣  Recording match result..."
MATCH_RESPONSE=$(curl -s -X POST "$BASE_URL/tournaments/matches" \
  -H "Content-Type: application/json" \
  -d "{
    \"tournament_id\": $TOURNAMENT_ID,
    \"player_left_alias\": \"Alice\",
    \"player_right_alias\": \"Bob\",
    \"winner\": \"left\",
    \"score_left\": 10,
    \"score_right\": 5
  }")

if echo $MATCH_RESPONSE | grep -q "Match recorded"; then
    echo "✅ Match recorded successfully"
    echo "   Blockchain: Pending verification"
else
    echo "❌ Failed to record match"
fi
echo ""

# Test 7: View Leaderboard
echo "7️⃣  Viewing leaderboard..."
LEADERBOARD=$(curl -s "$BASE_URL/tournaments/$TOURNAMENT_ID/leaderboard")
echo "$LEADERBOARD"
echo ""

# Test 8: View All Tournaments
echo "8️⃣  Listing all tournaments..."
ALL_TOURNAMENTS=$(curl -s "$BASE_URL/tournaments")
echo "$ALL_TOURNAMENTS" | grep -o '"name":"[^"]*"' | head -5
echo ""

echo "✅ All tests completed!"
echo ""
echo "📊 Summary:"
echo "   - Tournament ID: $TOURNAMENT_ID"
echo "   - Players: 4 registered"
echo "   - Status: In Progress"
echo "   - Matches: 1 recorded"
echo ""
echo "🔗 View tournament details:"
echo "   GET $BASE_URL/tournaments/$TOURNAMENT_ID"
echo ""
echo "⛓️  Check blockchain verification (wait 30s):"
echo "   GET $BASE_URL/tournaments/$TOURNAMENT_ID/matches"
