# Système 2FA - Guide d'utilisation

## Vue d'ensemble

Le système 2FA (authentification à deux facteurs) a été implémenté avec une base de données dédiée dans le service `auth` pour stocker les mots de passe et les codes de vérification.

## Architecture

### Service Auth (`services/auth`)
- **Base de données dédiée** : `auth.db` stocke les mots de passe hashés et les codes 2FA
- **Fichiers créés** :
  - `src/db.ts` : Gestion de la base de données auth
  - `src/authUtils.ts` : Utilitaires pour le hashing des mots de passe
  - `src/email.ts` : Envoi d'emails avec codes 2FA
  - `src/auth2FA.ts` : Routes pour le système 2FA

### Service Users (`services/users`)
- **Fichier créé** :
  - `src/register2FA.ts` : Route d'enregistrement qui coordonne la création de l'utilisateur et ses données d'auth

## Configuration

### 1. Configurer les variables d'environnement

Éditer le fichier `services/.env` :

```bash
# SMTP Configuration (exemple avec Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASS=votre-mot-de-passe-application
SMTP_FROM=votre-email@gmail.com
```

#### Pour Gmail :
1. Activer la vérification en 2 étapes sur votre compte Google
2. Générer un mot de passe d'application : https://myaccount.google.com/apppasswords
3. Utiliser ce mot de passe dans `SMTP_PASS`

#### Autres fournisseurs d'email :
- **Outlook/Hotmail** : `smtp.office365.com:587`
- **Yahoo** : `smtp.mail.yahoo.com:587`
- **Custom SMTP** : Configurer selon votre fournisseur

## Nouvelles Routes API

### 1. Enregistrement avec 2FA

**Endpoint** : `POST http://users:3000/register_2fa`

**Body** :
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Réponse** :
```json
{
  "message": "User registered successfully with 2FA enabled",
  "user_id": 1
}
```

### 2. Connexion avec 2FA (Étape 1 : Demande du code)

**Endpoint** : `POST http://auth:3000/auth/login_2fa`

**Body** :
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Réponse** :
```json
{
  "message": "2FA code sent to your email",
  "requires_2fa": true
}
```

Un email est envoyé avec un code à 6 chiffres (valide 5 minutes).

### 3. Vérification du code 2FA (Étape 2 : Obtenir les tokens)

**Endpoint** : `POST http://auth:3000/auth/verify_2fa`

**Body** :
```json
{
  "email": "john@example.com",
  "code": "123456"
}
```

**Réponse** :
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "2FA verification successful"
}
```

Le refresh token est automatiquement défini dans un cookie HTTP-only.

### 4. Renvoyer un code 2FA

**Endpoint** : `POST http://auth:3000/auth/resend_2fa`

**Body** :
```json
{
  "email": "john@example.com"
}
```

**Réponse** :
```json
{
  "message": "2FA code resent to your email"
}
```

### 5. Créer des données d'auth (usage interne)

**Endpoint** : `POST http://auth:3000/auth/create`

**Body** :
```json
{
  "user_id": 1,
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

## Flow d'authentification complet

### Inscription
```
1. Frontend → POST /register_2fa
   ├─ Crée l'utilisateur dans users.db
   ├─ Récupère l'ID utilisateur
   └─ Crée les données d'auth dans auth.db (avec mot de passe hashé)
```

### Connexion
```
1. Frontend → POST /auth/login_2fa
   ├─ Vérifie email/password dans auth.db
   ├─ Génère un code 2FA à 6 chiffres
   ├─ Stocke le code dans auth.db (expire dans 5 min)
   └─ Envoie le code par email

2. Frontend → POST /auth/verify_2fa
   ├─ Vérifie le code 2FA
   ├─ Efface le code après validation
   ├─ Récupère les infos utilisateur (id, token_version)
   ├─ Génère access_token et refresh_token
   └─ Retourne les tokens
```

## Base de données

### Table `auth_data` dans `auth.db`

```sql
CREATE TABLE auth_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  two_fa_code TEXT,
  two_fa_expires_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

## Sécurité

- ✅ Mots de passe hashés avec bcrypt (10 rounds)
- ✅ Codes 2FA stockés temporairement (5 minutes)
- ✅ Codes 2FA effacés après utilisation
- ✅ Tokens JWT avec expiration
- ✅ Refresh token dans cookie HTTP-only
- ✅ Base de données dédiée pour les données sensibles

## Exemple d'utilisation Frontend

```javascript
// 1. Inscription
async function register() {
  const response = await fetch('http://localhost:8080/users/register_2fa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'john_doe',
      email: 'john@example.com',
      password: 'SecurePassword123'
    })
  });
  const data = await response.json();
  console.log(data);
}

// 2. Connexion - Étape 1
async function login() {
  const response = await fetch('http://localhost:8080/auth/login_2fa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'john@example.com',
      password: 'SecurePassword123'
    })
  });
  const data = await response.json();
  // Afficher un formulaire pour entrer le code 2FA
}

// 3. Connexion - Étape 2
async function verify2FA(code) {
  const response = await fetch('http://localhost:8080/auth/verify_2fa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'john@example.com',
      code: code
    })
  });
  const data = await response.json();
  // Stocker l'access_token
  localStorage.setItem('access_token', data.access_token);
}
```

## Notes importantes

- Les **routes existantes ne sont PAS modifiées** - elles continuent de fonctionner normalement
- Les nouvelles routes utilisent le préfixe `/auth/` ou des noms distincts (`/register_2fa`)
- Le système est **totalement indépendant** des routes d'authentification existantes
- Vous pouvez utiliser l'ancien système OU le nouveau système 2FA selon vos besoins

## Dépannage

### Email non reçu
- Vérifier les paramètres SMTP dans `.env`
- Vérifier les logs du service auth
- Vérifier le dossier spam
- Tester avec un autre fournisseur d'email

### Code expiré
- Les codes expirent après 5 minutes
- Utiliser `/auth/resend_2fa` pour obtenir un nouveau code

### Erreur de base de données
- La base de données `auth.db` est créée automatiquement au démarrage
- Vérifier les logs pour les erreurs d'initialisation
