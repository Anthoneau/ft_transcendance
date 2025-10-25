# Transcendence - Roadmap

**Timeline: 27 October 2025 → 31 December 2025 (10 weeks)**

**Evaluation: Early January 2026**

---

## Dependencies

### Sequential Dependencies (must be done in order)
1. Database schema → User management → Basic auth
2. Core Pong (mandatory) → Tournament system (mandatory)
3. Tournament system → Blockchain integration (bonus module)
4. Basic auth → JWT → 2FA

### Parallel Workstreams
- **quentin**: Auth pipeline (Week 4: Basic auth → Weeks 7-8: JWT + 2FA)
- **margaux**: Tournament (Weeks 5-6) → Blockchain (Week 8)
- **anthony**: Core Pong game (Week 5)
- **ulysse**: Frontend (parallel with backend development)

---

## Detailed Weekly Plan

### Week 1 (Oct 27 - Nov 2): Architecture & Database

- [ ] **all**: Finalize microservices architecture
- [ ] **all**: Setup SQLite database schema (users, games/matches, tournament, friendships tables)
- [ ] **all**: Define API contracts between services
- [ ] **quentin**: Setup microservices communication (REST/message queue)
- [ ] **ulysse**: Frontend routing & page structure

**Milestone**: Architecture defined, database ready

---

### Week 2 (Nov 3 - Nov 9): Backend Services

- [ ] **quentin**: User service endpoints (CRUD operations)
- [ ] **quentin**: Game service endpoints (score tracking, match creation)
- [ ] **margaux**: Tournament service endpoints (basic structure)
- [ ] **ulysse**: Base UI components (navbar, forms, layouts)
- [ ] **all**: Integration testing between services

**Milestone**: Backend services operational

---

### Week 3 (Nov 10 - Nov 16): Service Integration & Blockchain Research

- [ ] **quentin**: Finalize user service integration with database
- [ ] **margaux**: Research Avalanche testnet setup
- [ ] **ulysse**: Frontend scaffolding complete (routing, layouts, navigation)
- [ ] **all**: End-to-end test of microservices communication
- [ ] **all**: First team demo (backend + frontend skeleton)

**Milestone**: All services communicating, frontend scaffolding ready

---

### Week 4 (Nov 17 - Nov 23): User System

- [ ] **quentin**: User registration & login (backend with password hashing via bcrypt)
- [ ] **quentin**: Session management
- [ ] **ulysse**: Login/register UI forms
- [ ] **all**: User profile CRUD operations (display name, avatar upload, profile updates)

**Milestone**: Basic user authentication working

---

### Week 5 (Nov 24 - Nov 30): Core Pong Game (Mandatory)

- [ ] **anthony**: Implement basic Pong game logic (ball physics, paddle controls for same keyboard 2 players, scoring system, game loop)
- [ ] **anthony**: Canvas/WebGL rendering
- [ ] **ulysse**: Game UI integration with Tailwind
- [ ] **margaux**: Start tournament backend logic (parallel)
- [ ] **all**: Test basic gameplay (1v1, same keyboard)

**Milestone**: Playable local Pong game

---

### Week 6 (Dec 1 - Dec 7): Tournament System

- [ ] **margaux**: Tournament creation & management backend
- [ ] **margaux**: Tournament bracket generation (single-elimination)
- [ ] **margaux**: Tournament matchmaking system
- [ ] **margaux**: Player alias registration for tournaments
- [ ] **margaux**: Tournament match flow (who plays next)
- [ ] **ulysse**: Tournament setup UI
- [ ] **ulysse**: Tournament bracket visualization UI
- [ ] **all**: Tournament notifications/announcements
- [ ] **all**: Test full tournament cycle (local, turn-based)

**Milestone**: Working tournament system (mandatory requirement complete)

---

### Week 7 (Dec 8 - Dec 14): 2FA & JWT

- [ ] **quentin**: JWT token generation & validation
- [ ] **quentin**: 2FA implementation (TOTP with authenticator apps)
- [ ] **quentin**: Protected API routes with JWT middleware
- [ ] **ulysse**: 2FA setup UI flow
- [ ] **all**: Friends system (add/remove friends, online status)
- [ ] **all**: Match history tracking
- [ ] **all**: Integration tournament with user accounts

**Milestone**: Complete authentication (2FA + JWT modules)

---

### Week 8 (Dec 15 - Dec 21): Blockchain Integration

- [ ] **margaux**: Solidity smart contract development (store/retrieve tournament scores and history)
- [ ] **margaux**: Deploy to Avalanche testnet
- [ ] **margaux**: Backend integration with blockchain
- [ ] **all**: Test blockchain score storage
- [ ] **ulysse**: Display blockchain-verified scores in UI

**Milestone**: Blockchain integration complete

---

### Week 9 (Dec 22 - Dec 28): Testing & Bug Fixes

- [ ] **all**: End-to-end testing of all modules
- [ ] **all**: Security testing (SQL injection, XSS, HTTPS)
- [ ] **all**: Performance optimization
- [ ] **all**: UI/UX polish
- [ ] **all**: Cross-browser testing (Firefox required)
- [ ] **all**: Fix critical bugs

**Milestone**: All modules functional and tested

---

### Week 10 (Dec 29 - Jan 4): Post-Christmas Buffer & Final Prep

Light work only, no new features

---

- [ ] **all**: Final bug fixes
- [ ] **all**: Write evaluation documentation
- [ ] **all**: Prepare demo scenarios
- [ ] **all**: Test docker-compose deployment from scratch
- [ ] **all**: Prepare defense presentation

**Final Milestone**: Project ready for evaluation (Dec 31)

---