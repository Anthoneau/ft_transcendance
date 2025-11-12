# Data Storage Strategy

## Current State (Phase 1 - Development)

**Status**: ✅ Optimal for development

- Source code: `services/` (bind-mounted for live editing)
- Dependencies: Docker named volumes (node_modules isolation)
- No database yet

## Phase 2: Database Module Implementation

**When**: Week 11+ (SQLite module start)

### Required Changes

**1. Create volume structure**
```bash
mkdir -p volumes/db_data
touch volumes/db_data/.gitkeep
```

**2. Update compose.yml**
```yaml
users:
  volumes:
    - ./users:/usr/src/app/
    - node_modules_users:/usr/src/app/node_modules
    - ../volumes/db_data:/usr/src/app/db_data  # NEW
```

**3. Update .gitignore**
```gitignore
# Replace:
volumes/*
!volumes/.gitkeep

# With:
volumes/*
!volumes/.gitkeep
!volumes/db_data/
volumes/db_data/*.sqlite
volumes/db_data/*.db
```

**4. Expected database files**
```
volumes/db_data/
├── users.sqlite      # Accounts, profiles, friends
├── matches.sqlite    # Match history
└── .gitkeep
```

## Phase 3: Production Deployment

**When**: Week 17+ (Pre-deployment)

### Required Changes

**1. Create production compose file**
```bash
cp services/compose.yml services/compose.prod.yml
```

**2. Remove development bind mounts**
```yaml
# Remove from all services:
- ./frontend:/usr/src/app/  # DELETE
- ./users:/usr/src/app/     # DELETE
- ./game:/usr/src/app/      # DELETE
```

**3. Add production volumes**
```yaml
nginx:
  volumes:
    - ./nginx/certs:/etc/nginx/certs:ro
    - ../volumes/logs/nginx:/var/log/nginx

users:
  volumes:
    - ../volumes/db_data:/usr/src/app/db_data
    - ../volumes/uploads:/usr/src/app/uploads
    - ../volumes/logs/users:/usr/src/app/logs

game:
  volumes:
    - ../volumes/logs/game:/usr/src/app/logs
```

**4. Production volume structure**
```
volumes/
├── db_data/          # SQLite databases
├── uploads/          # User avatars, tournament logos
├── logs/             # Application logs
│   ├── nginx/
│   ├── users/
│   └── game/
└── certs/            # SSL certificates (if not using Let's Encrypt)
```

**5. Update Dockerfile CMD**
```dockerfile
# Development
CMD ["npm", "run", "dev"]

# Production
CMD ["npm", "start"]
```

## Data Lifecycle Reference

| Type | Location | Persists | Git | Phase |
|------|----------|----------|-----|-------|
| Source code | `services/*/src/` | ✅ | ✅ | Dev only |
| Dependencies | Docker volumes | Until clean | ❌ | All |
| Build output | `services/*/dist/` | ❌ | ❌ | All |
| Database | `volumes/db_data/` | ✅ | ❌ | 2+ |
| Uploads | `volumes/uploads/` | ✅ | ❌ | Prod |
| Logs | `volumes/logs/` | ⚠️ | ❌ | Prod |
| Secrets | `.env` | ✅ | ❌ | All |
