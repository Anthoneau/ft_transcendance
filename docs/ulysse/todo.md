# Roadmap Ulysse - Frontend

**Modules:** Custom design system (1pt) + Game statistics UI (1pt)

---

## Done

- [x] Architecture & routing SPA
- [x] Composants UI de base (Button, Input, Card, etc.)
- [x] Charte graphique (couleurs, typo, espacements)
- [x] Login/Register forms + API integration
- [x] Auth state management (authState.ts)
- [x] Protected routes + logout
- [x] Service API (api.ts, auth.ts)
- [x] Navbar component

---

## Current Sprint (Dec 16-28)

`Please refactore the profile.html page with the new graphic style, component system and grid rules described in docs/design/design_system.md`

### Priority 1 - Core Features
- [x] Add 'deco component': Decorative giant numbers + Encircled dates/elements/numbers
- [ ] Profile page UI (display/edit user data, avatar upload)
- [ ] 2FA setup UI flow
- [x] Footer component
- [x] Privacy Policy page
- [x] Terms of Service page
- [ ] Custom design system (need 10+ reusable components, not just CSS classes)

### Priority 2 - Tournament & Game
- [ ] Tournament UI (bracket visualization)
- [ ] Game page integration (canvas layout, pre/in/post game UI)
- [ ] Display blockchain-verified scores (badge + links)
- [ ] Game statistics UI (wins/losses, match history, leaderboard per user)

### Social
- [ ] Friends list UI (backend done on qalpesse branch)
- [ ] Online/offline status display

## Other
- "GAME OVER" screen popup appear on other pages (game dont stop when user quit the page, also put a warning before aborting a match)
- add min width to play the game  if not display funny message about mobile gaming
- add slight entropy to ball movement to avoid infinite loops

---

## Final Week (Dec 29 - Jan 4)

- [ ] Firefox testing (all pages)
- [ ] Input validation & XSS prevention
- [ ] Responsive design (desktop, tablet, mobile)
- [ ] Loading states & error handling
- [ ] Demo preparation

---

## API Endpoints to Integrate

**Profile:**
- `GET/PATCH /me` - user profile

**2FA:**
- `POST /auth/2fa/setup` - generate QR
- `POST /auth/2fa/verify` - verify code

**Tournament:**
- `GET /tournaments` - list
- `GET /tournaments/:id` - detail
- `GET /tournaments/:id/brackets` - bracket data
- `POST /tournaments/:id/register` - join

**Friends (qalpesse branch):**
- `GET /friends` - list
- `POST /friends/request` - send request
- `POST /friends/accept` - accept/reject

**Blockchain:**
- `GET /api/blockchain/scores/:tournamentId` - verified scores

**Game stats:**
- Leaderboard: `GET /tournaments/:id/leaderboard`
- Match history: `GET /tournaments/:id/matches`
