# Transcendence - Roadmap

**Timeline:** 27 Oct 2025 → 31 Dec 2025 | **Evaluation:** Early January 2026

**Target:** 15 points (1 margin) - see [NEW_SUBJECT.md](NEW_SUBJECT.md) for modules

---

## Completed

### Weeks 1-2 (Oct 27 - Nov 9): Setup
- [x] Architecture planning, API contracts, database schema design
- [x] Frontend routing & basic page structure

### Week 3 (Nov 10 - Nov 16): RUSH + Infrastructure
- [x] Frontend scaffolding (routing, layouts, navigation)
- [x] SQLite database & migrations
- [x] User service endpoints (CRUD)
- [x] Base UI components (navbar, forms, layouts)
- [x] Microservices communication tested

### Week 4 (Nov 17 - Nov 23): User System
- [x] User registration & login with bcrypt
- [x] Session management
- [x] Login/register UI forms
- [x] Auth state management, API service layer
- [x] Logout functionality

### Week 5 (Nov 24 - Nov 30): Core Pong
- [x] Basic Pong game logic (ball physics, paddle controls, scoring)
- [x] Canvas rendering
- [x] Game UI integration
- [x] Basic gameplay tested (1v1, same keyboard)

### Week 7 (Dec 8 - Dec 14): Authentication
- [x] JWT token generation & validation
- [x] 2FA implementation (email-based)
- [x] Protected API routes with JWT middleware
- [x] User profile endpoints (/me GET/PATCH)

---

## In Progress

### Week 8 (Dec 15 - Dec 21): Current Sprint

**Blockchain (margaux) - DONE:**
- [x] Solidity contracts (Score.sol)
- [x] Deployed to Avalanche testnet (`0xAB0c1850...`)
- [x] API endpoints (`/api/blockchain/scores`)
- [x] Tournament integration (blockchainClient.ts)

**Tournament (margaux) - Backend ~90% complete:**
- [x] Tournament CRUD API
- [x] Player registration system
- [x] Bracket generation (single elimination)
- [x] Match recording with blockchain hooks
- [x] Leaderboard queries
- [ ] Integration testing
- [ ] Edge case handling

**Frontend (ulysse):**
- [ ] 2FA setup UI flow
- [ ] Profile page UI (display/edit user data)
- [ ] Tournament UI (bracket visualization)
- [ ] Display blockchain-verified scores
- [ ] Footer component

**Game (anthony):**
- [x] Game physics implementation (on `antho` branch, not merged)

---

## Remaining Work

### Week 8-9 (Dec 15 - Dec 28): Integration & Polish

**New Modules:**
- [ ] Game statistics UI (ulysse) - backend done, need frontend
- [ ] Game customization (anthony) - power-ups, themes, settings
- [ ] Additional browsers testing (anthony, margaux) - Firefox + 1

**User Features:**
- [ ] User profile CRUD (display name, avatar upload)
- [ ] Friends system - backend done on `qalpesse` branch (quentin), needs merge + frontend UI

**Testing & Security:**
- [ ] End-to-end testing of all modules
- [ ] HTTPS/SSL configuration
- [ ] UI/UX polish

### Week 10 (Dec 29 - Jan 4): Final Prep

- [ ] Final bug fixes
- [ ] Privacy Policy & Terms of Service pages (margaux)
- [ ] README documentation (margaux)
- [ ] Demo scenarios
- [ ] Docker-compose deployment test
- [ ] Defense presentation

---

## Notes

- **Antony's branch:** `antho` has game physics work completed but not merged
- **Custom design system:** Already ~done (ulysse)
