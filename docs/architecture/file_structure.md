
## 📁 **File Structure: Service-Based Structure**

Suggested file structure.

```
transcendence/
├── docker-compose.yml
├── Makefile
├── docs/
│   ├── API.md
│   ├── SETUP.md
│   └── MODULES.md
├── services/
│   ├── nginx/
│   │   ├── Dockerfile
│   │   ├── nginx.conf
│   │   └── ssl/
│   ├── frontend/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── game/
│   │   │   ├── auth/
│   │   │   └── chat/
│   │   └── public/
│   ├── api/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   ├── models/
│   │   │   ├── middleware/
│   │   │   └── database/
│   │   └── tests/
│   ├── blockchain/
│   │   ├── Dockerfile  
│   │   ├── contracts/
│   │   ├── migrations/
│   │   └── scripts/
│   ├── chat/
│   │   ├── Dockerfile
│   │   ├── src/socket-server.js
│   │   └── tests/
│   └── ai/
│       ├── Dockerfile
│       ├── models/
│       └── training/
├── shared/
│   ├── types/
│   ├── utils/
│   └── constants/
└── scripts/
    ├── setup.sh
    ├── test.sh
    └── deploy.sh
```
