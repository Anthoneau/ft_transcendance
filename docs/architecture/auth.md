# 🔒 Récapitulatif : Sécurité Web et Architectures Modernes

Ce document résume les concepts clés des attaques XSS, du flux d'authentification JWT avec Refresh Token, et de l'architecture d'authentification en microservices.

---

## 1. L'attaque XSS (Cross-Site Scripting)

Une attaque XSS vise à injecter du code malveillant (généralement du JavaScript) dans un site web, qui sera ensuite exécuté par le navigateur d'une victime.

### Schéma : Attaque XSS Stockée (Stored XSS)

C'est le scénario le plus dangereux, où le script malveillant est sauvegardé de manière permanente sur le serveur.

```mermaid
sequenceDiagram
    participant Pirate
    participant Site Web (Serveur)
    participant Victime (Navigateur)

    Pirate->>Site Web (Serveur): 1. Envoie un script malveillant (ex: dans un commentaire)
    Note right of Pirate: <script>volerCookie()</script>
    Site Web (Serveur)->>Site Web (Serveur): 2. Stocke le script (ex: BDD) sans le nettoyer
    
    Note over Site Web (Serveur),Victime (Navigateur): Un peu plus tard...
    
    Victime (Navigateur)->>Site Web (Serveur): 3. Demande la page (ex: lit les commentaires)
    Site Web (Serveur)-->>Victime (Navigateur): 4. Envoie la page HTML + le script malveillant
    Victime (Navigateur)->>Victime (Navigateur): 5. Exécute le script (le navigateur pense qu'il est légitime)
    Victime (Navigateur)-->>Pirate: 6. Le script envoie les données (ex: cookie) au pirate
```

---

## 2. Le Système de Refresh Token avec JWT

Cette stratégie utilise deux jetons pour maintenir la sécurité (jetons d'accès à courte vie) tout en assurant une bonne expérience utilisateur (pas besoin de se reconnecter sans cesse).

* **Access Token (JWT) :** Durée de vie courte (ex: 15 min). Utilisé pour accéder aux ressources.
* **Refresh Token :** Durée de vie longue (ex: 7 jours). Utilisé *uniquement* pour obtenir un nouvel Access Token.

### Schéma : Flux de rafraîchissement d'un jeton

```mermaid
sequenceDiagram
    participant Client (Navigateur)
    participant Serveur (API)

    Note over Client,Serveur: Étape 1 : Connexion
    Client->>Serveur: POST /login (user, pass)
    Serveur-->>Client: { AccessToken (15min), RefreshToken (7j) }
    
    Note over Client,Serveur: Étape 2 : Accès normal (l'Access Token est valide)
    Client->>Serveur: GET /data (Header: Bearer AccessToken)
    Serveur-->>Client: { ...données... }

    Note over Client,Serveur: Étape 3 : Expiration de l'Access Token (ex: 20 min plus tard)
    Client->>Serveur: GET /data (Header: Bearer AccessToken EXPIRÉ)
    Serveur-->>Client: 401 Unauthorized
    
    Note over Client,Serveur: Étape 4 : Rafraîchissement (géré en coulisses)
    Client->>Serveur: POST /refresh (Body: { RefreshToken })
    Serveur-->>Client: { new AccessToken (15min) }
    
    Note over Client,Serveur: Étape 5 : Nouvel essai (automatique)
    Client->>Serveur: GET /data (Header: Bearer new AccessToken)
    Serveur-->>Client: { ...données... }
```

---

## 3. Architecture d'Authentification en Microservices

Dans une architecture microservice, il est crucial de centraliser la gestion de l'authentification. On utilise deux composants principaux :

1.  **Service d'Authentification :** Le "bureau des passeports". Crée, signe et gère les jetons (login, register, refresh).
2.  **API Gateway :** Le "vigile". Point d'entrée unique. Valide les jetons *avant* de transmettre les requêtes aux services internes.

### Schéma d'Architecture (Le "Qui fait quoi")

Ce diagramme montre comment les responsabilités sont séparées.

```mermaid
graph TD
    subgraph "Internet (Client)"
        Client[Navigateur / App Mobile]
    end

    subgraph "Périmètre Sécurisé (Votre Infrastructure)"
        Gateway[API Gateway (Le Vigile)]
        
        subgraph "Services Internes (inaccessibles de l'extérieur)"
            AuthSvc[Service d'Authentification]
            UserSvc[Service Utilisateurs]
            ProductSvc[Service Produits]
            OrderSvc[Service Commandes]
        end
    end
    
    Client --> Gateway
    
    Gateway -- "Requêtes /auth/**" --> AuthSvc
    Gateway -- "Requêtes /users/**" --> UserSvc
    Gateway -- "Requêtes /products/**" --> ProductSvc
    Gateway -- "Requêtes /orders/**" --> OrderSvc
    
    style Gateway fill:#f9d,stroke:#333,stroke-width:2px
    style AuthSvc fill:#d9f,stroke:#333,stroke-width:2px
```

### Schéma de Séquence (L'interaction)

Ce diagramme montre le flux des requêtes dans cette architecture.

```mermaid
sequenceDiagram
    participant Client
    participant API Gateway
    participant Service d'Auth
    participant Service Métier (ex: Produits)

    Note over Client,Service Métier (ex: Produits): Cas 1 : Connexion
    Client->>API Gateway: POST /auth/login (user, pass)
    API Gateway->>Service d'Auth: POST /login (user, pass)
    Service d'Auth-->>API Gateway: { AccessToken, RefreshToken }
    API Gateway-->>Client: { AccessToken, RefreshToken }

    Note over Client,Service Métier (ex: Produits): Cas 2 : Accès à une ressource protégée
    Client->>API Gateway: GET /products (Header: AccessToken)
    API Gateway->>API Gateway: 1. Valide le JWT (Signature, Expiration)
    
    alt Jeton Invalide
        API Gateway-->>Client: 401 Unauthorized
    else Jeton Valide
        API Gateway->>Service Métier (ex: Produits): GET /products (en faisant confiance)
        Note right of API Gateway: Le Service Métier n'a PAS à valider le JWT.
        Service Métier (ex: Produits)-->>API Gateway: { ...liste de produits... }
        API Gateway-->>Client: { ...liste de produits... }
    end
```