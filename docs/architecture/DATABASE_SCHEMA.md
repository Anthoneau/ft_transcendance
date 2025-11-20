# Database Schema (SQLite)

---

## Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ matches : plays
    users ||--o{ tournament_participants : participates
    users ||--o{ friendships : has
    users ||--o{ friend_requests : sends
    tournaments ||--o{ tournament_participants : contains
    tournaments ||--o{ matches : contains
    tournaments ||--o| blockchain_records : verified_by

    users {
        int id PK
        string username UK
        string email UK
        string password_hash
        string avatar_url
        string bio
        string two_factor_secret
        boolean two_factor_enabled
        datetime created_at
        datetime updated_at
    }

    matches {
        int id PK
        int player1_id FK
        int player2_id FK
        int score1
        int score2
        int winner_id FK
        int tournament_id FK "nullable"
        datetime created_at
    }

    tournaments {
        int id PK
        string name
        int created_by FK
        int max_players
        boolean is_public
        string status
        datetime created_at
        datetime started_at
        datetime completed_at
    }

    tournament_participants {
        int id PK
        int tournament_id FK
        int user_id FK "nullable"
        string alias
        boolean eliminated
        int placement
        datetime joined_at
    }

    friendships {
        int id PK
        int user_id FK
        int friend_id FK
        datetime created_at
    }

    friend_requests {
        int id PK
        int from_user_id FK
        int to_user_id FK
        string status
        datetime created_at
        datetime responded_at
    }

    blockchain_records {
        int id PK
        int tournament_id FK
        string tx_hash UK
        int block_number
        string explorer_url
        datetime verified_at
    }
```

---

## Tables Overview

### users
- User accounts with authentication
- Supports 2FA (two_factor_secret, two_factor_enabled)
- Unique constraints: username, email

### matches
- Game records between two players
- Can be standalone or part of a tournament (tournament_id nullable)
- Tracks scores and winner

### tournaments
- Tournament metadata
- max_players: 4, 8, or 16
- status: 'open', 'in_progress', 'completed'

### tournament_participants
- Links users to tournaments
- user_id nullable for anonymous participation (alias-only)
- Unique alias per tournament

### friendships
- Many-to-many relationship between users
- Users cannot friend themselves

### friend_requests
- Pending, accepted, or declined requests
- Users cannot send duplicate requests

### blockchain_records
- One-to-one with tournaments
- Stores transaction hash and block number
- Links to Avalanche explorer

---

## Key Constraints

### Unique Constraints
- users: username, email
- tournament_participants: (tournament_id, alias)
- blockchain_records: tournament_id, tx_hash

### Check Constraints
- tournaments.max_players: IN (4, 8, 16)
- tournaments.status: IN ('open', 'in_progress', 'completed')
- friend_requests.status: IN ('pending', 'accepted', 'declined')
- friendships: user_id != friend_id
- friend_requests: from_user_id != to_user_id

### Cascading Deletes
- Delete user → delete matches, participations, friendships, requests
- Delete tournament → delete participants, matches, blockchain records
- Delete user from participants → set user_id to NULL (preserve alias)

---

## Indexes

### Performance Indexes
- users: email, username
- matches: player1_id, player2_id, tournament_id, created_at
- tournaments: status, created_by
- tournament_participants: tournament_id, user_id
- friendships: user_id, friend_id
- friend_requests: to_user_id, status
- blockchain_records: tournament_id, tx_hash

---

## Important Notes

### Anonymous Tournament Support
- `tournament_participants.user_id` is nullable
- Allows non-registered users to join tournaments with an alias
- Preserves alias even if user account is deleted

### Password Security
- Store only hashed passwords (bcrypt/argon2)
- Never store plain text passwords

### 2FA
- `two_factor_secret` stores TOTP secret
- `two_factor_enabled` indicates if 2FA is active

### Blockchain Integration
- One tournament can have one blockchain record
- Stores Avalanche transaction hash and block number
