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
- **margaux**: Tournament system (Weeks 2-7, focus majeur) → Blockchain integration (Week 8, déjà maîtrisé)
- **anthony**: Core Pong game (Week 5)
- **ulysse**: Frontend (parallel with backend development)

---

## Detailed Weekly Plan

### Week 1 (Oct 27 - Nov 2): Architecture Planning

- [x] **all**: Define API contracts between services
- [x] **all**: Database schema design (users, games/matches, tournament, friendships tables)

**Milestone**: Architecture & planning complete

**Note**: Semaine légère, peu de disponibilité

---

### Week 2 (Nov 3 - Nov 9): Preparation

- [ ] **quentin**: Setup microservices communication (REST/message queue)
- [x] **ulysse**: Frontend routing & basic page structure

**Milestone**: Infrastructure ready for rush

**Note**: Semaine légère, peu de disponibilité

---

### Week 3 (Nov 10 - Nov 16): RUSH WEEKEND + Integration

**RUSH 10-11 Novembre (tous ensemble):**
- [x] **ulysse**: Frontend scaffolding (routing, layouts, navigation)
- [x] **ulysse**: Polished microservices architecture & file structure

**Reste de la semaine (12-16 Nov):**
- [ ] **all**: Setup SQLite database & migrations
- [ ] **quentin**: User service endpoints (CRUD operations)
- [ ] **quentin**: Game service endpoints (score tracking, match creation)
- [ ] **quentin**: Finalize user service integration with database
- [ ] **margaux**: Tournament service endpoints (basic structure)
- [ ] **margaux**: Tournament data models & database schema implementation
- [ ] **margaux**: Start tournament business logic (bracket generation algorithms)
- [ ] **ulysse**: Base UI components (navbar, forms, layouts)
- [ ] **all**: End-to-end test of microservices communication
- [ ] **all**: First team demo (backend + frontend skeleton)
- [ ] **all**: Integration testing between services

**Milestone**: Backend services operational, frontend scaffolding ready, database integrated

**Note**: Le rush du 10-11 novembre permet de rattraper le retard des deux premières semaines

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
- [ ] **margaux**: Continue tournament backend logic (bracket generation, matchmaking)
- [ ] **all**: Test basic gameplay (1v1, same keyboard)

**Milestone**: Playable local Pong game

---

### Week 6 (Dec 1 - Dec 7): Tournament System Integration

- [ ] **margaux**: Finalize tournament creation & management API
- [ ] **margaux**: Player alias registration for tournaments
- [ ] **margaux**: Tournament match flow & state management
- [ ] **margaux**: Tournament progression logic (who plays next, winners advancement)
- [ ] **ulysse**: Tournament setup UI
- [ ] **ulysse**: Tournament bracket visualization UI
- [ ] **all**: Tournament notifications/announcements
- [ ] **all**: Test full tournament cycle (local, turn-based)

**Milestone**: Working tournament system (mandatory requirement complete)

---

### Week 7 (Dec 8 - Dec 14): 2FA & JWT + Tournament Polish

- [ ] **quentin**: JWT token generation & validation
- [ ] **quentin**: 2FA implementation (TOTP with authenticator apps)
- [ ] **quentin**: Protected API routes with JWT middleware
- [ ] **ulysse**: 2FA setup UI flow
- [ ] **margaux**: Tournament bug fixes & edge cases handling
- [ ] **margaux**: Tournament data validation & error handling
- [ ] **all**: Friends system (add/remove friends, online status)
- [ ] **all**: Match history tracking
- [ ] **all**: Integration tournament with user accounts

**Milestone**: Complete authentication (2FA + JWT modules), tournament system stable

---

### Week 8 (Dec 15 - Dec 21): Blockchain Integration

- [ ] **margaux**: Adapt existing Solidity smart contracts for tournament scores (already experienced from previous project)
- [ ] **margaux**: Deploy contracts to Avalanche testnet
- [ ] **margaux**: Backend service integration with blockchain (web3.js/ethers.js)
- [ ] **margaux**: API endpoints for blockchain score storage/retrieval
- [ ] **all**: Test blockchain score storage
- [ ] **ulysse**: Display blockchain-verified scores in UI

**Milestone**: Blockchain integration complete

**Note**: Margaux a déjà l'expérience blockchain d'un projet précédent, cette semaine devrait être plus rapide que prévu.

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