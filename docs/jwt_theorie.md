
# Authentication JWT — Théorie Complète

## 1. Principe de base
Quand un utilisateur se connecte :
1. Le client envoie ses identifiants.
2. Le serveur vérifie leur validité.
3. Le serveur renvoie un **JWT (access token)** qui sera utilisé pour authentifier les prochaines requêtes.

Cependant, le JWT seul ne permet pas :
- un vrai **logout**,
- une **session persistante** sans déconnexion automatique.

JWT est un système **stateless**, donc le serveur ne peut pas invalider un token déjà distribué.

---

## 2. Architecture recommandée : Access Token + Refresh Token

### Access Token
- Durée : **5–15 minutes**
- Contient les informations essentielles (ex: userId)
- Utilisé pour chaque requête authentifiée
- Stocké côté client (en mémoire, React state, etc.)

### Refresh Token
- Durée : **1 semaine à 3 mois**
- Permet de générer de nouveaux access tokens
- Doit être stocké dans un **cookie HttpOnly**, inaccessible en JavaScript

Cette architecture permet une session longue durée sans sacrifier la sécurité.

---

## 3. Workflow complet

### 3.1 Login
1. Le client envoie email + mot de passe.
2. Le serveur renvoie :
   - un **access token**
   - un **refresh token** dans un cookie httpOnly
3. Le client utilise l'access token pour chaque requête.

---

### 3.2 Requêtes Authentifiées

Chaque requête envoie :
```
Authorization: Bearer <accessToken>
```

Si l'access token est expiré ➜ voir étape suivante.

---

### 3.3 Rafraîchissement du token (refresh)
Lorsque l'access token expire :
1. Le client appelle `/auth/refresh` en envoyant le refresh token via cookie.
2. Le serveur vérifie le refresh token.
3. Le serveur renvoie un **nouveau access token**.

➡️ La session reste active sans déconnexion.

---

## 4. Comment faire un vrai logout ?

JWT seul ne permet pas de logout.  
Avec refresh tokens, on peut faire :

### Option A : Stocker les refresh tokens en base (recommandé)
Lors du logout :
- Supprimer le refresh token en base
- Envoyer un cookie vide pour effacer le côté client

L'access token expirera bientôt → l'utilisateur sera déconnecté.

### Option B : Blacklist / Denylist
Stocker les tokens invalidés.  
Moins scalable, moins utilisé.

---

## 5. Endpoints nécessaires

- `POST /auth/login` → génère access & refresh tokens
- `POST /auth/refresh` → renvoie un nouveau access token
- `POST /auth/logout` → supprime le refresh token (DB + cookie)

---

## 6. Résumé

| Élément | Durée | Stockage |
|--------|--------|-----------|
| **Access Token** | 5–15 min | Mémoire JS |
| **Refresh Token** | 1–12 semaines | Cookie httpOnly |

### Avantages :
✔️ Logout fonctionnel  
✔️ Session persistante  
✔️ Access tokens courts = meilleure sécurité  
✔️ Refresh token protégé en cookie httpOnly  

---

## 7. Conclusion
Le duo *access token + refresh token* est la façon la plus propre et sécurisée de gérer :
- les sessions persistantes
- le logout
- la sécurité moderne
