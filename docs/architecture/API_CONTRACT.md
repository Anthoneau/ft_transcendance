# API Contract

**Base URL**: `/api`

---

## Authentication

### POST /auth/register
**Request:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully"
}
```

**Errors:**
- `400` - Missing fields / Invalid email format / Password too weak
- `409` - Email or username already exists

---

### POST /auth/login
**Request:**
```json
{
  "email": "string",
  "password": "string",
  "twoFactorCode": "string?" // Optional, required if 2FA enabled
}
```

**Response (200):**
```json
{
  "token": "string",
  "user": {
    "id": "number",
    "username": "string",
    "email": "string",
    "avatar": "string?",
    "twoFactorEnabled": "boolean"
  }
}
```

**Errors:**
- `400` - Missing fields
- `401` - Invalid credentials / Invalid 2FA code
- `403` - 2FA code required

---

### POST /auth/logout
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

## Users

### GET /users/:id
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "avatar": "string?",
  "createdAt": "string (ISO 8601)",
  "stats": {
    "wins": "number",
    "losses": "number",
    "tournamentsWon": "number"
  }
}
```

**Errors:**
- `401` - Unauthorized
- `404` - User not found

---

### PUT /users/:id
**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "username": "string?",
  "bio": "string?"
}
```

**Response (200):**
```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "avatar": "string?",
  "bio": "string?"
}
```

**Errors:**
- `401` - Unauthorized
- `403` - Cannot edit other user's profile
- `409` - Username already taken

---

### POST /users/:id/avatar
**Headers:**
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Request:**
```
file: <image file>
```

**Response (200):**
```json
{
  "avatar": "string (URL)"
}
```

**Errors:**
- `401` - Unauthorized
- `400` - Invalid file format / File too large
- `403` - Cannot edit other user's avatar

---

### GET /users/search?q=<query>
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "users": [
    {
      "id": "number",
      "username": "string",
      "avatar": "string?"
    }
  ]
}
```

---

## Friends

### GET /users/:id/friends
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "friends": [
    {
      "id": "number",
      "username": "string",
      "avatar": "string?",
      "status": "online | offline"
    }
  ]
}
```

---

### POST /users/:id/friends
**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "friendId": "number"
}
```

**Response (201):**
```json
{
  "message": "Friend request sent"
}
```

**Errors:**
- `400` - Already friends / Request already sent
- `404` - User not found

---

### GET /users/:id/friend-requests
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "requests": [
    {
      "id": "number",
      "userId": "number",
      "username": "string",
      "avatar": "string?",
      "createdAt": "string (ISO 8601)"
    }
  ]
}
```

---

### POST /users/:id/friend-requests/:requestId/accept
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "Friend request accepted"
}
```

---

### DELETE /users/:id/friend-requests/:requestId
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "Friend request declined"
}
```

---

### DELETE /users/:id/friends/:friendId
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "Friend removed"
}
```

---

## 2FA

### POST /users/:id/2fa/setup
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "qrCode": "string (data URL)",
  "secret": "string"
}
```

---

### POST /users/:id/2fa/verify
**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "code": "string"
}
```

**Response (200):**
```json
{
  "message": "2FA enabled successfully"
}
```

**Errors:**
- `400` - Invalid code

---

### DELETE /users/:id/2fa
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "2FA disabled successfully"
}
```

---

## Games / Matches

### GET /users/:id/matches
**Headers:** `Authorization: Bearer <token>`

**Query params:** `?limit=20&offset=0`

**Response (200):**
```json
{
  "matches": [
    {
      "id": "number",
      "player1": {
        "id": "number",
        "username": "string",
        "avatar": "string?"
      },
      "player2": {
        "id": "number",
        "username": "string",
        "avatar": "string?"
      },
      "score1": "number",
      "score2": "number",
      "winner": "number (player id)",
      "createdAt": "string (ISO 8601)",
      "tournamentId": "number?" // null if not part of tournament
    }
  ],
  "total": "number"
}
```

---

### POST /matches
**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "player1Id": "number",
  "player2Id": "number",
  "score1": "number",
  "score2": "number",
  "tournamentId": "number?" // Optional
}
```

**Response (201):**
```json
{
  "id": "number",
  "player1Id": "number",
  "player2Id": "number",
  "score1": "number",
  "score2": "number",
  "winner": "number",
  "createdAt": "string (ISO 8601)"
}
```

---

## Tournaments

### GET /tournaments
**Query params:** `?status=open|in_progress|completed`

**Response (200):**
```json
{
  "tournaments": [
    {
      "id": "number",
      "name": "string",
      "status": "open | in_progress | completed",
      "maxPlayers": "number",
      "currentPlayers": "number",
      "createdAt": "string (ISO 8601)",
      "createdBy": {
        "id": "number",
        "username": "string"
      }
    }
  ]
}
```

---

### POST /tournaments
**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "string",
  "maxPlayers": "number (4, 8, or 16)",
  "isPublic": "boolean"
}
```

**Response (201):**
```json
{
  "id": "number",
  "name": "string",
  "status": "open",
  "maxPlayers": "number",
  "createdAt": "string (ISO 8601)"
}
```

**Errors:**
- `400` - Invalid maxPlayers value
- `401` - Unauthorized

---

### GET /tournaments/:id
**Response (200):**
```json
{
  "id": "number",
  "name": "string",
  "status": "open | in_progress | completed",
  "maxPlayers": "number",
  "participants": [
    {
      "id": "number",
      "userId": "number?",
      "alias": "string",
      "avatar": "string?",
      "eliminated": "boolean"
    }
  ],
  "createdAt": "string (ISO 8601)",
  "createdBy": {
    "id": "number",
    "username": "string"
  }
}
```

---

### POST /tournaments/:id/join
**Headers:** `Authorization: Bearer <token>` (optional if alias-only)

**Request:**
```json
{
  "alias": "string"
}
```

**Response (200):**
```json
{
  "message": "Joined tournament successfully",
  "participantId": "number"
}
```

**Errors:**
- `400` - Tournament full / Already joined
- `409` - Alias already taken in this tournament

---

### GET /tournaments/:id/bracket
**Response (200):**
```json
{
  "rounds": [
    {
      "round": "number",
      "matches": [
        {
          "id": "number",
          "player1": {
            "id": "number",
            "alias": "string",
            "avatar": "string?"
          },
          "player2": {
            "id": "number",
            "alias": "string",
            "avatar": "string?"
          },
          "score1": "number?",
          "score2": "number?",
          "winner": "number?",
          "status": "pending | in_progress | completed"
        }
      ]
    }
  ]
}
```

---

### POST /tournaments/:id/start
**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "Tournament started"
}
```

**Errors:**
- `400` - Not enough players
- `403` - Only creator can start tournament

---

## Blockchain

### GET /blockchain/tournaments
**Response (200):**
```json
{
  "tournaments": [
    {
      "id": "number",
      "name": "string",
      "winner": {
        "id": "number",
        "alias": "string"
      },
      "txHash": "string",
      "blockNumber": "number",
      "verifiedAt": "string (ISO 8601)"
    }
  ]
}
```

---

### GET /blockchain/tournaments/:id
**Response (200):**
```json
{
  "tournamentId": "number",
  "txHash": "string",
  "blockNumber": "number",
  "explorerUrl": "string",
  "verifiedAt": "string (ISO 8601)",
  "data": {
    "winner": "string",
    "participants": "number",
    "timestamp": "number"
  }
}
```

---

## Common Error Responses

All endpoints may return:

**401 Unauthorized:**
```json
{
  "error": "Unauthorized",
  "message": "Invalid or missing token"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

---

## WebSocket Events (Optional - for real-time updates)

### Connection
**URL:** `wss://<host>/ws`

**Auth:** Send token in first message or query param `?token=<jwt>`

### Events

**Client → Server:**
```json
{
  "type": "subscribe",
  "channel": "tournament:<tournamentId>"
}
```

**Server → Client:**
```json
{
  "type": "tournament:update",
  "tournamentId": "number",
  "data": {
    "status": "in_progress",
    "currentMatch": {...}
  }
}
```

```json
{
  "type": "friend:online",
  "userId": "number"
}
```

```json
{
  "type": "friend:request",
  "request": {...}
}
```
