# Architecture Générale du Projet Transcendence

## Diagramme d'Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Browser["🌐 Browser<br/>(Firefox)<br/>Port: 8080"]
    end

    subgraph "Docker Network: transcendance"
        subgraph "Gateway Layer"
            Nginx["🔀 Nginx<br/>Reverse Proxy<br/>Port: 80"]
        end

        subgraph "Application Layer"
            Frontend["⚛️ Frontend Service<br/>(webpage)<br/>TypeScript + Tailwind CSS"]
            Backend["🚀 Backend Service<br/>(users)<br/>Fastify + Node.js"]
        end

        subgraph "Logging Stack (Disabled)"
            Elasticsearch["🔍 Elasticsearch<br/>Port: 9200<br/>(commented out)"]
            Logstash["📊 Logstash<br/>GELF UDP: 12201<br/>(commented out)"]
            Kibana["📈 Kibana<br/>Port: 5601<br/>(commented out)"]
        end
    end

    subgraph "Persistent Storage"
        WWW["📂 volumes/www/<br/>Static Files + Frontend Code"]
        Users["📂 volumes/users/<br/>Backend Code"]
        ESData["📂 volumes/es_data/<br/>Elasticsearch Data<br/>(unused)"]
    end

    subgraph "Build System"
        Makefile["⚙️ Makefile<br/>Orchestration"]
        Compose["🐳 Docker Compose<br/>(services/compose.yml)"]
    end

    %% Client connections
    Browser -->|HTTP/HTTPS| Nginx

    %% Nginx routing
    Nginx -->|Serve Static Files| WWW
    Nginx -.->|Proxy API Requests| Backend

    %% Volume mounts
    Frontend -->|Mount| WWW
    Backend -->|Mount| Users

    %% Logging (disabled)
    Nginx -.->|GELF Logs| Logstash
    Frontend -.->|GELF Logs| Logstash
    Backend -.->|GELF Logs| Logstash
    Logstash -.->|Index| Elasticsearch
    Elasticsearch -.->|Data Storage| ESData
    Kibana -.->|Query| Elasticsearch

    %% Build system
    Makefile -->|Execute| Compose
    Compose -->|Build & Run| Nginx
    Compose -->|Build & Run| Frontend
    Compose -->|Build & Run| Backend
    Compose -.->|Build & Run| Elasticsearch
    Compose -.->|Build & Run| Logstash
    Compose -.->|Build & Run| Kibana

    %% Styling
    classDef active fill:#4CAF50,stroke:#2E7D32,stroke-width:2px,color:#fff
    classDef inactive fill:#9E9E9E,stroke:#616161,stroke-width:2px,color:#fff,stroke-dasharray: 5 5
    classDef storage fill:#2196F3,stroke:#1565C0,stroke-width:2px,color:#fff
    classDef build fill:#FF9800,stroke:#E65100,stroke-width:2px,color:#fff

    class Nginx,Frontend,Backend active
    class Elasticsearch,Logstash,Kibana inactive
    class WWW,Users,ESData storage
    class Makefile,Compose build
```

## Stack Technique

| Catégorie | Technologie | Description | Status |
|-----------|-------------|-------------|--------|
| **Frontend** | | | |
| ✨ Framework | TypeScript | Langage typé pour JavaScript | ✅ Actif |
| 🎨 Styling | Tailwind CSS | Framework CSS utility-first | ✅ Actif |
| 🌈 UI/UX | HTML5 + CSS3 | Structure et présentation | ✅ Actif |
| 🎮 Game Engine | Canvas/WebGL | Rendu graphique du jeu Pong | 🔜 À venir |
| **Backend** | | | |
| ⚡ Framework | Fastify | Framework Node.js performant | ✅ Actif |
| 💚 Runtime | Node.js | Environnement JavaScript serveur | ✅ Actif |
| 🗄️ Database | SQLite | Base de données embarquée | 🔜 À venir |
| 🔐 Auth | bcrypt | Hashage de mots de passe | 🔜 À venir |
| 🔑 Tokens | JWT | JSON Web Tokens | 🔜 À venir |
| 🛡️ 2FA | TOTP | Authentification à deux facteurs | 🔜 À venir |
| **Infrastructure** | | | |
| 🐳 Container | Docker | Conteneurisation des services | ✅ Actif |
| 🔀 Reverse Proxy | Nginx | Gateway et serveur statique | ✅ Actif |
| 🌉 Orchestration | Docker Compose | Gestion multi-conteneurs | ✅ Actif |
| 🔧 Build | Makefile | Automatisation des commandes | ✅ Actif |
| **Blockchain** | | | |
| ⛓️ Network | Avalanche | Blockchain pour scores | 🔜 À venir |
| 📜 Smart Contracts | Solidity | Langage de contrats intelligents | 🔜 À venir |
| **Logging (Désactivé)** | | | |
| 🔍 Search | Elasticsearch | Indexation et recherche de logs | ⏸️ Commenté |
| 📊 Processing | Logstash | Collecte et traitement de logs | ⏸️ Commenté |
| 📈 Visualization | Kibana | Interface de visualisation | ⏸️ Commenté |
| **Security** | | | |
| 🔒 Protocol | HTTPS/WSS | Connexions sécurisées | 🔜 Production |
| 🛡️ Validation | Input Sanitization | Protection XSS/SQL injection | 🔜 À venir |
| 🔐 Secrets | .env files | Variables d'environnement | ✅ Actif |
