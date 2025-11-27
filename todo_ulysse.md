# To-Do Ulysse

## 🔥 Priority (Week 4-5: Nov 27 - Nov 30)

### Authentication & Profile (Week 4 - Almost Done!)
- [🟡] **Profile page completion**
  - [ ] Complete profile editing functionality (display name updates)
  - [ ] Implement avatar upload
  - [ ] Display user stats (matches played, wins, etc.)
  - [ ] Show friends list
  - [ ] Show match history
- [ ] **2FA UI Flow**
  - [ ] Create 2FA setup page
  - [ ] Add 2FA input to login form
  - [ ] Handle 2FA validation errors

### UI/UX Improvements
- [ ] merge LOGIN and REGISTER pages (single auth form?)
- [ ] replace page name : FRIEND → SOCIAL
- [ ] Navigation state persistence: clicking SOCIAL when not logged in → redirected to login → after login redirect to SOCIAL
- [ ] click on h1 invert color on the whole block
- [ ] **Complete homepage implementation** (Hero, Features, Footer)

---

## 🔧 Useful Commands

### Get 2FA code for testing:
```bash
docker logs auth 2>&1 | grep "2FA Code" | tail -1
```

