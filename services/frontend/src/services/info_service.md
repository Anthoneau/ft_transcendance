# services/ Directory - What's it for?

From the architecture guide:
- Create services only when:
- Reusing the same API call in multiple places
- Logic exceeds 10 lines
- Centralizing auth/token management

Future use cases for your project:
services/
├── auth.ts          # login(), register(), logout()
├── users.ts         # getUserProfile(), updateAvatar(), getFriends()
├── game.ts          # createGame(), getGameState(), submitScore()
└── tournament.ts    # createTournament(), getBracket(), etc.