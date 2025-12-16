# Roles & Modules - Transcendence Project

**7 major modules required for 100% completion (70 points total)**

## Selected Modules

| Module | Points | Owner(s) |
|--------|--------|----------|
| 🐳 **Microservices Arch.** | 10 | quentin |
| 🗄️ **Database** (SQLite) | 5 | All |
| ✅ **Backend Framework** (Fastify) | 10 | All |
| 🔐 **Auth. & User Management** | 10 | quentin |
| 🔑 **2FA and JWT** | 10 | quentin |
| ⛓️ **Tournament & Blockchain** | 10 | margaux |
| 🎨 **Frontend Toolkit** (Tailwind) | 5 | ulysse |
| 🎲 **Server-Side Pong + API** | 10 | anthony |
| **Total Points:** | **70** | |

## Modules To Be Assigned

**Alternative Modules:**

- 🌐 **Gameplay CLI-API** (10 points)
  - *needed for AI Opponent module ?*
- *Status:* Alternative option

- 🤖 **AI Opponent** (10 points)
  - *Status:* ulysse interested if time permits

- 🔑 **OAuth 2.0** (10 points)
  - *Status:* Alternative option

- 🎮 **Advanced 3D Pong** (10 points)
  - *Status:* margaux interested

Other easy modules :
- Monitoring (service, dashboard, alert)
- User and Game Stats Dashboards

---

## Team Roles & Responsibilities

### Quentin (qalpesse) - Backend Lead & Security
**Primary Modules:**
- Microservices Architecture (10 pts)
- Authentication & User Management (10 pts)
- 2FA + JWT (10 pts)

**Key Responsibilities:**
- Microservices communication setup (REST/message queue)
- User service endpoints (CRUD operations)
- Game service endpoints (score tracking, match creation)
- User registration & login with bcrypt password hashing
- Session management
- JWT token generation & validation
- 2FA implementation (TOTP with authenticator apps)
- Protected API routes with JWT middleware
- Friends system (add/remove, online status)
- Match history tracking

**Timeline:**
- Weeks 1-2: Microservices setup & user service
- Week 4: Basic authentication
- Weeks 7-8: JWT + 2FA implementation

---

### Margaux (marlonco) - Tournament & Blockchain Lead
**Primary Modules:**
- Tournament & Blockchain (10 pts)

**Key Responsibilities:**
- Tournament service endpoints (basic structure)
- Tournament creation & management backend
- Tournament bracket generation (single-elimination)
- Tournament matchmaking system
- Player alias registration for tournaments
- Tournament match flow (who plays next)
- Tournament notifications/announcements
- Avalanche testnet research & setup
- Solidity smart contract development (store/retrieve scores)
- Deploy to Avalanche testnet
- Backend integration with blockchain

**Timeline:**
- Week 2: Tournament service structure
- Week 3: Avalanche testnet research
- Weeks 5-6: Tournament system implementation
- Week 8: Blockchain integration

---

### Anthony - Core Game Developer
**Primary Modules:**
- Core Pong Game (Mandatory)

**Key Responsibilities:**
- Implement basic Pong game logic
  - Ball physics
  - Paddle controls (same keyboard 2 players)
  - Scoring system
  - Game loop
- Canvas/WebGL rendering
- Test basic gameplay (1v1, same keyboard)
- Ensure original 1972 Pong essence is maintained

**Timeline:**
- Week 5: Core Pong game implementation

---

### Ulysse (ugerkens) - Frontend Lead
**Primary Modules:**
- Frontend Toolkit (Tailwind CSS + TypeScript) (5 pts)

**Key Responsibilities:**
- Frontend routing & page structure
- Base UI components (navbar, forms, layouts)
- Frontend scaffolding (routing, layouts, navigation)
- Login/register UI forms
- User profile UI (display name, avatar upload, profile updates)
- Game UI integration with Tailwind
- Tournament setup UI
- Tournament bracket visualization UI
- 2FA setup UI flow
- Display blockchain-verified scores in UI
- UI/UX polish
---

### All Team - Shared Responsibilities
**Shared Modules:**
- Database (SQLite) (5 pts)
- Backend Framework (Fastify) (10 pts)

**Collective Tasks:**
- Database schema design (users, games/matches, tournament, friendships)
- API contracts definition between services
- Integration testing between services
- User profile CRUD operations
- Tournament integration with user accounts
- End-to-end testing of all modules
- Security testing (SQL injection, XSS, HTTPS)
- Performance optimization
- Cross-browser testing (Firefox required)
- Bug fixes
- Documentation
- Evaluation preparation

---

## Dependencies & Parallel Work

### Sequential Dependencies (must be done in order)
1. Database schema → User management → Basic auth
2. Core Pong (mandatory) → Tournament system (mandatory)
3. Tournament system → Blockchain integration (bonus module)
4. Basic auth → JWT → 2FA

### Parallel Workstreams
- **quentin**: Auth pipeline (Week 4: Basic auth → Weeks 7-8: JWT + 2FA)
- **margaux**: Tournament (Weeks 5-6) → Blockchain (Week 8)
- **anthony**: Core Pong game (Week 5)
- **ulysse**: Frontend (parallel with backend development throughout)