# Project Reorganization Plan

## Goal
Keep `services/` as parent directory. Merge code + Dockerfiles together in each service subdirectory.

## New Structure

```
tsd/
├── services/                       ← Keep as parent directory
│   ├── compose.yml                 ← Stay here
│   │
│   ├── nginx/
│   │   ├── Dockerfile
│   │   └── default.conf
│   │
│   ├── frontend/                   ← Merge volumes/www/ + rename webpage/
│   │   ├── Dockerfile              ← From services/webpage/Dockerfile
│   │   ├── package.json            ← From volumes/www/
│   │   ├── src/                    ← From volumes/www/src/
│   │   └── ...
│   │
│   ├── users/                      ← Merge volumes/users/ + services/users/
│   │   ├── Dockerfile              ← Already here
│   │   ├── package.json            ← From volumes/users/
│   │   └── src/                    ← From volumes/users/src/
│   │
│   ├── game/                       ← NEW for Anthony (Server-Side Pong)
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       └── GameEngine.ts
│   │
│   ├── elasticsearch/
│   │   └── Dockerfile
│   │
│   └── logstash/
│       ├── Dockerfile
│       └── logstash.conf
│
└── volumes/
    └── es_data/                    ← Keep (runtime data only)
```

## Migration Steps

### 1. Merge frontend (webpage → frontend)
```bash
mv services/webpage services/frontend
cp -r volumes/www/* services/frontend/
rm -rf volumes/www/
```

### 2. Merge users service
```bash
cp -r volumes/users/* services/users/
rm -rf volumes/users/
```

### 3. Create game service
```bash
mkdir -p services/game/src
# Create services/game/Dockerfile
# Create services/game/package.json
# Create services/game/tsconfig.json
```

### 4. Cleanup volumes
```bash
# Only keep es_data in volumes/
ls volumes/  # Should only show: es_data/
```

## compose.yml Updates

File stays at `services/compose.yml`

### Before
```yaml
nginx:
  build: nginx/.
  volumes:
    - ../volumes/www:/var/www/html

webpage:
  build: webpage/.
  volumes:
    - ../volumes/www/:/usr/src/app/

users:
  build: users/.
  volumes:
    - ../volumes/users/:/usr/src/app/
```

### After
```yaml
nginx:
  build: nginx/.
  volumes:
    - ./frontend:/var/www/html              # Changed path

frontend:                                     # Renamed from webpage
  build: frontend/.
  volumes:
    - ./frontend:/usr/src/app/                # Changed path

users:
  build: users/.
  volumes:
    - ./users:/usr/src/app/                   # Changed path

game:                                         # NEW service
  build: game/.
  container_name: game
  tty: true
  volumes:
    - ./game:/usr/src/app/
    - node_modules_game:/usr/src/app/node_modules
  networks:
    - transcendance

volumes:
  node_modules_webpage:                       # Rename to node_modules_frontend
  node_modules_users:
  node_modules_game:                          # NEW volume
```

## Makefile Updates

No changes needed (Makefile uses `services/compose.yml`).

## Benefits

- ✅ Keep `services/` parent directory (aligns with Microservices Architecture module)
- ✅ One directory per service (code + Dockerfile together)
- ✅ Anthony works independently in `services/game/`
- ✅ Ulysse works independently in `services/frontend/`
- ✅ No merge conflicts between team members
- ✅ Clear separation from docs, volumes, etc.
- ✅ Conventional microservices structure
