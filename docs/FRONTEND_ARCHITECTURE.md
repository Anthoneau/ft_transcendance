# Architecture Frontend - Guide Technique

## Concepts de base

### Qu'est-ce que le DOM ?

**DOM** = **Document Object Model**

C'est la représentation en mémoire de votre page HTML que le navigateur utilise.

**Exemple concret** :
```html
<!-- Votre HTML (fichier statique) -->
<form id="loginForm">
  <input id="login-email" type="email">
  <button type="submit">Sign In</button>
</form>
```

Quand le navigateur charge cette page, il crée un **arbre d'objets JavaScript** :
```
document
  └─ form (id="loginForm")
      ├─ input (id="login-email")
      └─ button
```

**Manipuler le DOM** = modifier la page avec JavaScript :
```typescript
// Récupérer un élément du DOM
const form = document.getElementById('loginForm');

// Écouter un événement (clic, submit, etc.)
form.addEventListener('submit', (e) => {
    e.preventDefault(); // Empêche le rechargement de la page
    console.log('Form submitted!');
});

// Modifier le DOM
const errorDiv = document.getElementById('error');
errorDiv.textContent = 'Login failed'; // Change le texte
errorDiv.classList.remove('hidden');   // Affiche l'élément
```

### Listeners vs Services : La séparation des responsabilités

**Principe** : Ne mélangez jamais la manipulation du DOM et les appels API.

#### 📌 LISTENERS (`src/listeners/`) - "Je gère l'interface"

**Rôle** : Manipuler le DOM et gérer les événements utilisateur

**Responsabilités** :
- ✅ Récupérer des éléments HTML (`getElementById`, `querySelector`)
- ✅ Attacher des event listeners (`addEventListener`)
- ✅ Lire les valeurs des inputs (`FormData`)
- ✅ Afficher/masquer des éléments (`classList.add/remove`)
- ✅ Mettre à jour le texte (`textContent`)
- ❌ **JAMAIS** faire d'appels `fetch()` directement

**Exemple** : [login.ts](services/frontend/src/listeners/login.ts)
```typescript
export function loginListener(): void {
    // 1. Récupérer le formulaire du DOM
    const form = document.getElementById('loginForm');

    // 2. Écouter l'événement submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 3. Lire les valeurs des inputs
        const formData = new FormData(form);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        // 4. APPELER LE SERVICE (pas de fetch ici!)
        const result = await login(email, password);

        // 5. Afficher le résultat dans le DOM
        if (!result.success) {
            showError(result.error);
        }
    });
}

// Fonction helper pour manipuler le DOM
function showError(message: string): void {
    const errorDiv = document.getElementById('message_display');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}
```

#### 🌐 SERVICES (`src/services/`) - "Je communique avec le backend"

**Rôle** : Communiquer avec le backend et gérer l'état de l'application

**Responsabilités** :
- ✅ Faire des appels `fetch()` au backend
- ✅ Gérer les erreurs réseau
- ✅ Transformer les données (JSON)
- ✅ Mettre à jour l'état global (`authState`)
- ❌ **JAMAIS** manipuler le DOM (`getElementById`, `classList`, etc.)

**Exemple** : [auth.ts](services/frontend/src/services/auth.ts)
```typescript
export async function login(email: string, password: string) {
    try {
        // 1. Appel API au backend
        const response = await fetch('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email, password }),
        });

        // 2. Gérer les erreurs
        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            return { success: false, error: data.error || 'Login failed' };
        }

        // 3. Traiter les données
        const result = await response.json();

        // 4. Mettre à jour l'état global
        authState.setAuth(result.accessToken, user);

        // 5. Retourner le résultat (PAS de DOM!)
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Network error' };
    }
}
```

#### 🎯 Pourquoi cette séparation ?

| Aspect | Listener | Service |
|--------|----------|---------|
| **Préoccupation** | Interface utilisateur | Communication réseau |
| **Testabilité** | Difficile (nécessite un navigateur) | Facile (mock fetch) |
| **Réutilisabilité** | Spécifique à une page | Utilisable partout |
| **Exemple** | Afficher un message d'erreur | Appeler l'API login |

**Mauvais exemple** (tout mélangé) :
```typescript
// ❌ NE JAMAIS FAIRE ÇA
export function loginListener(): void {
    form.addEventListener('submit', async (e) => {
        // Mélange DOM + API = difficile à tester et maintenir
        const response = await fetch('/auth/login', {...});
        const errorDiv = document.getElementById('error');
        errorDiv.textContent = 'Error';
    });
}
```

**Bon exemple** (séparé) :
```typescript
// ✅ Listener : DOM seulement
export function loginListener(): void {
    form.addEventListener('submit', async (e) => {
        const result = await login(email, password); // Appelle le service
        showError(result.error); // Manipule le DOM
    });
}

// ✅ Service : API seulement
export async function login(email: string, password: string) {
    const response = await fetch('/auth/login', {...});
    return { success: response.ok };
}
```

---

## Vue d'ensemble de l'architecture

```
Template (HTML) → Listener (DOM) → Service (API) → Backend
```

### Flux complet avec exemple login

1. **Utilisateur** clique sur "Sign In"
2. **Template** : Le HTML contient `<form id="loginForm">`
3. **Listener** : Capture l'événement submit, lit les inputs, appelle `login(email, password)`
4. **Service** : Fait un `fetch('/auth/login')`, met à jour `authState`
5. **Backend** : Vérifie les credentials, retourne un token
6. **Service** : Retourne `{ success: true }`
7. **Listener** : Affiche un message de succès ou redirige
8. **Router** : Navigue vers la page `/profile`

---


## Ajouter une nouvelle fonctionnalité

### 1. Créer un template HTML

**Fichier** : `services/frontend/src/templates/mon-feature.html`

```html
<div class="col-span-16 bg-white p-20">
  <form id="myFeatureForm" class="space-y-6">
    <input id="my-input" name="field" type="text" required>
    <button type="submit">Submit</button>
  </form>
  <div id="my-error" class="hidden text-red-500"></div>
</div>
```

### 2. Créer le listener

**Fichier** : `services/frontend/src/listeners/mon-feature.ts`

```typescript
import { myServiceCall } from '../services/mon-service.js';
import { router } from '../lib/router.js';

export function monFeatureListener(): void {
    const form = document.getElementById('myFeatureForm') as HTMLFormElement;
    if (!form) return;

    form.addEventListener('submit', handleSubmit);
}

async function handleSubmit(e: Event): Promise<void> {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const field = formData.get('field') as string;

    // Appel au service
    const result = await myServiceCall(field);

    if (!result.success) {
        showError(result.error || 'Operation failed');
        return;
    }

    // Succès - redirection
    router.navigate('/success');
}

function showError(message: string): void {
    const errorDiv = document.getElementById('my-error');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
    }
}
```

### 3. Exporter le listener

**Fichier** : `services/frontend/src/listeners/index.ts`

```typescript
export { monFeatureListener } from './mon-feature.js';
```

### 4. Enregistrer dans le router

**Fichier** : `services/frontend/src/lib/router.ts:11`

```typescript
const listenerMap: Record<string, ListenerFunction> = {
    'login': loginListener,
    'mon-feature': monFeatureListener, // Ajouter ici
};
```

### 5. Ajouter la route

**Fichier** : `services/frontend/src/main.ts`

```typescript
router.addRoute('/mon-feature', 'mon-feature');
```

---

## Appels backend

### Option A : Routes publiques (auth, register)

**Fichier** : `services/frontend/src/services/mon-service.ts`

```typescript
export async function myServiceCall(data: string) {
    try {
        const response = await fetch('/mon-endpoint', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include', // Important pour les cookies
            body: JSON.stringify({ data }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            return { success: false, error: error.message || 'Failed' };
        }

        const result = await response.json();
        return { success: true, data: result };
    } catch (error) {
        return { success: false, error: 'Network error' };
    }
}
```

### Option B : Routes protégées (avec authentification)

**Utiliser les helpers** de [api.ts](services/frontend/src/services/api.ts)

```typescript
import { apiGet, apiPost, apiPatch, apiDelete } from './api.js';

// GET avec auto-refresh token
export async function getProfile() {
    const response = await apiGet('/users/me');
    if (!response.ok) {
        return { success: false };
    }
    const data = await response.json();
    return { success: true, data };
}

// POST avec auto-refresh token
export async function updateProfile(username: string) {
    const response = await apiPatch('/users/me', { username });
    if (!response.ok) {
        return { success: false };
    }
    return { success: true };
}
```

### Fonctionnalités de `apiFetch`

- ✅ Ajoute automatiquement `Authorization: Bearer <token>`
- ✅ Retry automatique avec refresh token sur 401
- ✅ Inclut `credentials: 'include'` pour les cookies
- ✅ Option `skipAuth: true` pour routes publiques

---

## Routes protégées

### Ajouter une route protégée

**Fichier** : `services/frontend/src/lib/router.ts:18`

```typescript
const protectedRoutes = new Set([
    'profile',
    'game',
    'mon-feature', // Ajouter ici
]);
```

**Comportement** :
- Redirect automatique vers `/login` si non authentifié
- Sauvegarde de la destination dans `sessionStorage`
- Tentative de refresh token avant redirect

### Routes "guest-only" (login/register)

**Fichier** : `services/frontend/src/lib/router.ts:21`

```typescript
const guestOnlyRoutes = new Set([
    'login',
    'register',
]);
```

**Comportement** :
- Redirect vers `/` si déjà authentifié

---

## Gestion d'état

### AuthState (singleton)

**Lecture** :
```typescript
import { authState } from '../lib/authState.js';

const token = authState.getAccessToken();
const user = authState.getUser();
const isAuth = authState.isAuthenticated();
```

**Écriture** :
```typescript
// Login complet
authState.setAuth(token, { id, email, username });

// Logout
authState.clearAuth();

// Update token uniquement (refresh)
authState.setAccessToken(newToken);
```

**Réactivité** (pour composants) :
```typescript
// S'abonner aux changements
const unsubscribe = authState.subscribe(() => {
    console.log('Auth state changed');
    updateUI();
});

// Se désabonner
unsubscribe();
```

---

## Checklist nouvelle feature

- [ ] Créer template HTML avec IDs uniques
- [ ] Créer listener TypeScript
- [ ] Créer service pour appels API
- [ ] Exporter listener dans `listeners/index.ts`
- [ ] Ajouter dans `listenerMap` du router
- [ ] Ajouter route dans `main.ts`
- [ ] Si protégée : ajouter dans `protectedRoutes`
- [ ] Compiler : `npm run build`
- [ ] Tester dans le navigateur

---

## Patterns à respecter

### ✅ FAIRE
- Séparer DOM (listener) et API (service)
- Utiliser `apiFetch` pour routes authentifiées
- Gérer les erreurs réseau
- Retourner `{ success, error?, data? }`
- Utiliser FormData pour extraire les champs

### ❌ ÉVITER
- Logique métier dans le listener
- Appels `fetch` directs dans listeners
- Modifier authState en dehors des services
- Oublier `credentials: 'include'`
- Hardcoder les tokens

---

## Endpoints backend disponibles

### Auth (`/auth`)
- `POST /auth/login` - Login (email, password)
- `POST /auth/verify-2fa` - Vérification 2FA (email, code)
- `POST /auth/send-email-code` - Renvoyer code 2FA
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Déconnexion

### Users (`/users`)
- `POST /users/register` - Création compte
- `GET /users/me` - Profil utilisateur (authentifié)
- `PATCH /users/me` - Update profil (authentifié)

---

## Debugging

### Vérifier l'état d'auth dans la console
```javascript
sessionStorage.getItem('access_token')
sessionStorage.getItem('user')
```

### Forcer un logout
```javascript
sessionStorage.clear()
location.reload()
```

### Voir les requêtes réseau
- Ouvrir DevTools → Network
- Filter: XHR/Fetch
- Vérifier headers `Authorization` et cookies
