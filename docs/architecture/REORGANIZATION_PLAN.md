# Project Reorganization Plan

## Goal
Move to conventional structure: each service contains its code + Docker config together.

## New Structure

```
tsd/
├── docker-compose.yml              ← Move from services/compose.yml
├── nginx/
│   ├── service/
│   │   ├── Dockerfile              ← From services/nginx/Dockerfile
│   │   └── default.conf            ← From services/nginx/default.conf
│
├── frontend/                       ← Rename from volumes/www/
│   ├── service/
│   │   └── Dockerfile              ← From services/webpage/Dockerfile
│   ├── package.json
│   ├── src/
│   └── ...
│
├── users/                          ← Merge volumes/users/ + services/users/
│   ├── service/
│   │   └── Dockerfile              ← From services/users/Dockerfile
│   ├── package.json
│   └── src/
│
├── game/                           ← NEW for Anthony
│   ├── service/
│   │   └── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       └── GameEngine.ts
│
├── elasticsearch/
│   └── service/
│       └── Dockerfile              ← From services/elasticSearch/Dockerfile
│
├── logstash/
│   └── service/
│       ├── Dockerfile              ← From services/logstash/Dockerfile
│       └── logstash.conf           ← From services/logstash/logstash.conf
│
└── volumes/
    └── es_data/                    ← Keep (runtime data only)
```

## Migration Steps

### 1. Move Docker Compose
```bash
mv services/compose.yml docker-compose.yml
```

### 2. Reorganize nginx
```bash
mkdir -p nginx/service
mv services/nginx/* nginx/service/
```

### 3. Reorganize frontend
```bash
mkdir -p frontend/service
mv services/webpage/Dockerfile frontend/service/
mv volumes/www/* frontend/
```

### 4. Reorganize users
```bash
mkdir -p users/service
mv services/users/Dockerfile users/service/
mv volumes/users/* users/
```

### 5. Create game service
```bash
mkdir -p game/service
# Create game/service/Dockerfile
# Create game/package.json
# Create game/src/
```

### 6. Reorganize ELK
```bash
mkdir -p elasticsearch/service logstash/service
mv services/elasticSearch/* elasticsearch/service/
mv services/logstash/* logstash/service/
```

### 7. Cleanup
```bash
rm -rf services/
rmdir volumes/www/ volumes/users/
```

## docker-compose.yml Updates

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
  build: ./nginx/service
  volumes:
    - ./frontend:/var/www/html

frontend:
  build: ./frontend/service
  volumes:
    - ./frontend:/usr/src/app/

users:
  build: ./users/service
  volumes:
    - ./users:/usr/src/app/

game:
  build: ./game/service
  volumes:
    - ./game:/usr/src/app/
  networks:
    - transcendance
```

## Makefile Updates

Update paths in Makefile if needed (likely no changes needed).

## Benefits

- ✅ One directory per service (conventional)
- ✅ Clear separation: `service/` = Docker, root = code
- ✅ Easy to find all game code in `game/`
- ✅ Anthony works independently in `game/`
- ✅ True microservices architecture
