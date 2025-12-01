# Stratégie de Merge: Ulysse ↔ Quentin

**Date:** 2025-12-01
**Branches:** `ulysse` → `qalpesse`
**Base commune:** `9d59ef1` (Update home.html)

## 📊 Vue d'ensemble

**Statistiques:**
- 40 fichiers modifiés
- 1096 insertions, 1392 suppressions
- 8 fichiers en conflit

**Focus des branches:**
- **Ulysse:** Frontend (login, design, route guards, auth state management)
- **Quentin:** Backend (2FA, sécurité nginx, refactoring frontend vers utils/)

---

## 🔴 Conflits identifiés

### 1. **services/.env_exemple** (add/add)
- Les deux branches ont créé ce fichier indépendamment
- **Action:** Fusionner manuellement les variables d'environnement des deux versions

### 2. **services/auth/src/server.ts** (conflit majeur)
- **Ulysse:** Structure d'origine avec indentation 4 espaces
- **Quentin:** Refactoring 2FA complet avec indentation 2 espaces
- **Action:** Garder la version de Quentin (2FA fonctionnel) car c'est une amélioration majeure

### 3. **services/frontend/src/lib/router.ts** (conflit architectural)
- **Ulysse:**
  - Route guards (protected/guest-only routes)
  - Listener map conditionnel
  - Import depuis `listeners/`
  - Fonction `renderTemplate()` séparée

- **Quentin:**
  - Pas de route guards
  - Tous les listeners appelés à chaque render
  - Import depuis `utils/`
  - Logique simplifiée

- **Action:** **Hybride** - Garder l'architecture de Quentin (utils/) MAIS réintégrer les route guards d'Ulysse

### 4. **services/frontend/src/main.ts** (conflit de structure)
- **Ulysse:** Fonction async `initApp()` avec `refreshSession()` avant démarrage
- **Quentin:** Démarrage direct sans async
- **Action:** Garder la version d'Ulysse (meilleure gestion de session)

### 5. **services/nginx/default.conf** (conflit de sécurité)
- **Ulysse:** Route `/users/register` publique (pas d'auth)
- **Quentin:** Toutes les routes `/users/` passent par jwt_check
- **Action:** Garder la version d'Ulysse (register DOIT être public)

### 6. **services/auth/dist/server.js** (conflit dérivé)
- Fichier compilé, sera résolu après résolution de `src/server.ts`
- **Action:** Recompiler après merge

### 7. **services/auth/package-lock.json** (conflit de dépendances)
- **Action:** Régénérer avec `npm install` après merge

### 8. **services/users/users.db** (fichier binaire)
- **Action:** Utiliser la version la plus récente (Quentin) ou régénérer

---

## ✅ Stratégie de merge recommandée

### Approche: **Merge avec résolution manuelle**

```bash
# 1. Créer une branche de merge
git checkout ulysse
git checkout -b merge-ulysse-qalpesse

# 2. Merger la branche de Quentin
git merge qalpesse

# 3. Résoudre les conflits dans cet ordre:
```

### Ordre de résolution:

#### **Phase 1: Configuration et dépendances**
1. ✅ **services/.env_exemple** → Fusionner manuellement
2. ✅ **services/auth/package.json** → Garder version Quentin
3. ⏭️ **services/auth/package-lock.json** → Résoudre plus tard (npm install)

#### **Phase 2: Backend (Quentin a priorité)**
4. ✅ **services/auth/src/server.ts** → **GARDER QUENTIN** (2FA)
5. ⏭️ **services/auth/dist/server.js** → Recompiler après

#### **Phase 3: Frontend (Hybride)**
6. ✅ **services/frontend/src/main.ts** → **GARDER ULYSSE** (initApp async)
7. ✅ **services/frontend/src/lib/router.ts** → **HYBRIDE:**
   - Base de Quentin (imports depuis utils/)
   - + Route guards d'Ulysse
   - + Listener map conditionnel d'Ulysse
   - + Fonction renderTemplate séparée d'Ulysse

#### **Phase 4: Infrastructure**
8. ✅ **services/nginx/default.conf** → **GARDER ULYSSE** (/users/register public)
9. ✅ **services/users/users.db** → Garder Quentin ou régénérer

#### **Phase 5: Vérification**
10. Supprimer les fichiers devenus obsolètes:
    - `services/frontend/src/listeners/*` (remplacés par utils/)
    - `services/frontend/src/services/api.ts` (si obsolète)
    - `services/frontend/src/services/auth.ts` (si remplacé)
    - `services/frontend/src/lib/authState.ts` (si remplacé)

11. Recompiler et tester:
```bash
cd services/frontend && npm run build
cd ../auth && npm run dev
cd ../users && npm run dev
```

---

## 🎯 Résultat attendu

### Architecture finale:
```
services/
├── frontend/
│   ├── src/
│   │   ├── utils/          ← De Quentin (login, register, profile, tokens, logout)
│   │   ├── lib/
│   │   │   └── router.ts   ← HYBRIDE (base Quentin + guards Ulysse)
│   │   ├── main.ts         ← D'Ulysse (async initApp)
│   │   └── components/     ← Commun
│   └── ...
├── auth/
│   └── src/
│       └── server.ts       ← De Quentin (2FA complet)
└── nginx/
    └── default.conf        ← D'Ulysse (/users/register public)
```

### Fonctionnalités combinées:
✅ 2FA fonctionnel (Quentin)
✅ Route guards frontend (Ulysse)
✅ Session refresh au démarrage (Ulysse)
✅ Sécurité nginx (Quentin)
✅ Register endpoint public (Ulysse)
✅ Architecture utils/ (Quentin)

---

## ⚠️ Points d'attention

### Après le merge:
1. **Tester le flow complet:**
   - Register → Login → 2FA → Profile
   - Route guards (accès pages protégées)
   - Session refresh après F5

2. **Vérifier les imports:**
   - Tous les imports `listeners/` → `utils/`
   - Vérifier que authState est bien géré

3. **Rebuild complet:**
```bash
make down
make clean
make all
```

4. **Vérifier les logs:**
   - Pas d'erreurs TypeScript
   - Pas d'erreurs 404 sur les imports
   - 2FA fonctionne
   - Guards fonctionnent

---

## 📝 Checklist de merge

- [ ] Créer branche `merge-ulysse-qalpesse`
- [ ] Merger `qalpesse` dans la nouvelle branche
- [ ] Résoudre `.env_exemple`
- [ ] Résoudre `auth/src/server.ts` (QUENTIN)
- [ ] Résoudre `frontend/src/main.ts` (ULYSSE)
- [ ] Résoudre `frontend/src/lib/router.ts` (HYBRIDE)
- [ ] Résoudre `nginx/default.conf` (ULYSSE)
- [ ] Résoudre `users/users.db`
- [ ] Supprimer fichiers obsolètes
- [ ] `npm install` dans auth/
- [ ] `npm run build` dans frontend/
- [ ] `make re` pour rebuild complet
- [ ] Tester register
- [ ] Tester login
- [ ] Tester 2FA
- [ ] Tester route guards
- [ ] Tester session refresh
- [ ] Commit le merge
- [ ] Push et créer PR

---

## 🤝 Recommandation

**Option recommandée:** Faire le merge en **session de pair programming avec Quentin**

**Pourquoi:**
- Conflits architecturaux significatifs (router.ts)
- Besoin de comprendre les choix de Quentin sur 2FA
- Vérifier ensemble que les route guards ne cassent pas la 2FA
- S'assurer que la logique d'authentification est cohérente

**Alternative:** Si merge solo, bien documenter les choix et faire review par Quentin avant de merger dans main.
