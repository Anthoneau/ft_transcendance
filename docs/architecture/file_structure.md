# 📁 File Structure

```
transcendence/
├── Makefile
├── .gitignore
│
├── docs/
│   ├── architecture/
│   │   ├── system_architecture.md
│   │   ├── API_CONTRACT.md
│   │   ├── DATABASE_SCHEMA.md
│   │   └── file_structure.md
│   ├── subject/
│   └── roadmap/
│
├── services/
│   ├── compose.yml
│   ├── nginx/
│   │   ├── Dockerfile
│   │   └── nginx.conf
│   ├── webpage/
│   │   └── Dockerfile
│   ├── users/
│   │   └── Dockerfile
│   ├── elasticSearch/
│   │   └── Dockerfile
│   └── logstash/
│       └── Dockerfile
│
└── volumes/
    ├── www/
    │   ├── package.json
    │   ├── tailwind.config.js
    │   ├── tsconfig.json
    │   ├── index.html
    │   ├── src/
    │   │   ├── styles/
    │   │   ├── ts/
    │   │   ├── components/
    │   │   ├── pages/
    │   │   ├── game/
    │   │   ├── auth/
    │   │   ├── tournament/
    │   │   └── utils/
    │   ├── dist/
    │   └── public/
    │
    ├── users/
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/
    │       ├── index.ts
    │       ├── routes/
    │       ├── models/
    │       ├── middleware/
    │       ├── database/
    │       ├── services/
    │       ├── blockchain/
    │       ├── utils/
    │       └── tests/
    │
    └── es_data/
```
