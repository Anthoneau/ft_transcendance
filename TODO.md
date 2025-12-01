
# Transcendence To-Do List

### Objectives
- Project completion: December 31, 2024
- Final polish: Early January 2025
- Evaluation: Early January 2025

## Meeting 1 - 29 September
- [x] roles
- [x] extra feature selection
- [x] calendar and roadmap
- [x] define architecture choices and files structure
- [x] project management tools : markdown is enough

## Meeting 2 - ?? October
- [x] margaux: confirm module : blockchain and tournament
- [x] anthony: confirm module : core pong game
- [x] all : understand its module and roadmap (deadline 20 oct)
- [x] all: Create database schema proposal

## Roadmap

**See [ROADMAP.md](ROADMAP.md) for detailed timeline.**

## Architecture and technical choices

- TypeScript for backend and frontend
- `docs/architecture/file_structure.md`


---

"Le container webpage actuel utilise sleep infinity pour rester actif. Pour la prochaine fois, tu devrais modifier le Dockerfile pour qu'il installe automatiquement les dépendances au build. Je peux t'aider avec ça si tu veux ! Vas-y, teste dans ton navigateur ! "

## 🔧 Useful Commands

### Get 2FA code for testing:
```bash
docker logs auth 2>&1 | grep "📧 \[DEV\] 2FA Code" | tail -1
```