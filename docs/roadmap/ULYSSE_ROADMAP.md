# Roadmap Personnelle - Ulysse (Frontend)

**Timeline: 27 octobre 2025 → 31 décembre 2025 (10 semaines)**

**Module: Frontend (Tailwind CSS + TypeScript) - 5 points**

---

## Vue d'ensemble

Responsabilités frontend :
- Architecture et routing de l'application single-page
- Composants UI avec Tailwind CSS
- Intégration TypeScript avec les services backend
- Expérience utilisateur et compatibilité Firefox

---

## Semaine 1 (27 oct - 2 nov): Architecture & Routing

### Objectifs
Structure de base de l'application single-page avec routing client-side.

### Tâches
- [x] Organiser l'arborescence du projet
- [x] Implémenter le router client-side (History API, routes principales)
- [x] Créer `index.html` et configurer Tailwind
- [x] Tester le workflow de développement (`npm run dev`)
- [x] Créer les pages squelettes (Home, Login, Register, Profile, Game, Tournament)
- [x] Créer la navbar basique (liens simples sans composants)

### Livrable
✅ Navigation fonctionnelle entre toutes les pages

---

## Semaine 2 (3 nov - 9 nov): Composants UI

### Objectifs
Bibliothèque de composants réutilisables.

### Tâches
- [x] Définir la charte graphique (couleurs, typographie, espacements)
- [x] Créer les composants de base (Button, Input, Card, Modal, Alert)
- [x] Créer les composants de formulaires (Form Group, Select, Checkbox/Radio)
- [x] Créer les composants de layout (Container, Grid/Flex)
- [x] Intégrer les composants de navigation dans la navbar (logo, menu utilisateur)
- [ ] Documenter les composants créés

### Livrable
✅ Bibliothèque de composants réutilisables et documentés

---

## Semaine 3 (10 nov - 16 nov): Scaffolding Complet

### Objectifs
Design complet de toutes les pages.

### Tâches
- [🟡] Compléter la page d'accueil (Hero, Features, Footer) - DESIGN IN PROGRESS
- [x] Créer les formulaires Login/Register avec validation client-side
- [🟡] Designer la page Profile (avatar, infos, stats, friends, match history) - IN PROGRESS
- [ ] Designer la page Game (canvas, scores, contrôles)
- [ ] Designer la page Tournament (création, liste, bracket)
- [x] Préparer le service API (`src/services/api.ts`) avec les types TypeScript
- [x] Démo interne avec l'équipe

### Livrable
✅ Toutes les pages ont un design complet
✅ Service API structuré

---

## Semaine 4 (17 nov - 23 nov): Authentification

### Objectifs
Intégration des formulaires d'authentification avec le backend.

### Tâches
- [x] Connecter Login à l'API (gestion session/token)
- [x] Connecter Register à l'API
- [x] Implémenter la gestion de l'état utilisateur (authState.ts)
- [x] Protéger les routes (redirection si non authentifié)
- [x] Ajouter le logout
- [x] Créer les listeners (login.ts, register.ts, profile.ts)
- [x] Créer le service d'authentification (auth.ts)
- [🟡] Afficher et éditer le profil utilisateur - IN PROGRESS
- [ ] Implémenter l'upload d'avatar
- [x] Gérer les erreurs et loading states

### Livrable
✅ Authentification complète et fonctionnelle

---

## Semaine 5 (24 nov - 30 nov): Intégration Pong

### Objectifs
Intégrer le jeu Pong dans l'interface.

### Tâches
- [ ] Créer le layout pour le canvas de jeu
- [ ] Collaborer avec Anthony pour intégrer le code du jeu
- [ ] Créer les UI pre-game, in-game, post-game
- [ ] Styliser avec Tailwind (cohérence visuelle)
- [ ] Afficher les instructions de contrôle
- [ ] Tester dans différentes résolutions et sur Firefox

### Livrable
✅ Jeu Pong jouable dans l'interface

---

## Semaine 6 (1 déc - 7 déc): Système de Tournoi

### Objectifs
Interface complète pour les tournois.

### Tâches
- [ ] Créer le formulaire de création de tournoi
- [ ] Afficher la liste des tournois (avec filtres/recherche)
- [ ] Créer la page de détail d'un tournoi
- [ ] Implémenter l'inscription avec alias
- [ ] Créer la visualisation du bracket (CSS/Tailwind)
- [ ] Gérer le flow participant/spectateur
- [ ] Connecter aux endpoints API de Margaux
- [ ] Implémenter les updates en temps réel (polling ou WebSocket)

### Livrable
✅ Interface de tournoi complète avec bracket visuel

---

## Semaine 7 (8 déc - 14 déc): 2FA & Social

### Objectifs
2FA et fonctionnalités sociales (amis, historique).

### Tâches
- [ ] Créer la page de setup 2FA (QR code, activation)
- [ ] Modifier le login pour gérer 2FA
- [ ] Implémenter le système d'amis (liste, recherche, ajout, suppression)
- [ ] Gérer les demandes d'ami (accept/decline)
- [ ] Afficher l'historique des matches
- [ ] Connecter aux endpoints API
- [ ] Intégrer les tournois avec les comptes utilisateurs

### Livrable
✅ 2FA fonctionnel
✅ Système d'amis et historique opérationnels

---

## Semaine 8 (15 déc - 21 déc): Blockchain

### Objectifs
Affichage des scores vérifiés par blockchain.

### Tâches
- [ ] Collaborer avec Margaux pour comprendre l'intégration
- [ ] Créer le composant "Verified Badge"
- [ ] Ajouter les badges dans les résultats de tournois
- [ ] Créer la page dédiée aux scores blockchain
- [ ] Ajouter les liens vers l'explorateur Avalanche
- [ ] Afficher les achievements blockchain dans les profils
- [ ] Gérer les loading/error states blockchain

### Livrable
✅ Scores blockchain clairement identifiés

---

## Semaine 9 (22 déc - 28 déc): Tests & Polish

### Objectifs
Tests, sécurité, et amélioration UX.

### Tâches
- [ ] Tester sur Firefox (toutes les pages, jeu, formulaires)
- [ ] Valider et sanitizer tous les inputs (XSS prevention)
- [ ] Vérifier HTTPS/WSS et sécurité des tokens
- [ ] Tester le responsive design (desktop, tablet, mobile)
- [ ] Ajouter loading states, animations, notifications
- [ ] Gérer les empty states
- [ ] Optimiser les images et performances
- [ ] Fixer les bugs critiques et majeurs

### Livrable
✅ Application testée, sécurisée et polie

---

## Semaine 10 (29 déc - 4 jan): Buffer & Évaluation

### Objectifs
Buffer pour imprévus et préparation de l'évaluation.

### Tâches
- [ ] Mettre à jour la documentation
- [ ] Tests de bout en bout (scénarios utilisateurs complets)
- [ ] Préparer le script de démo
- [ ] Préparer les comptes et données de test
- [ ] Tester le déploiement Docker complet
- [ ] Derniers ajustements UX
- [ ] Préparer les réponses aux questions d'évaluation
- [ ] Réviser tout le code

### Livrable
✅ Application prête pour évaluation

---

## Ressources

### Documentation
- Tailwind CSS: https://tailwindcss.com/docs
- TypeScript: https://www.typescriptlang.org/docs

### Inspiration
- Tailwind UI (exemples gratuits): https://tailwindui.com/components
- Dribbble: "game dashboard", "tournament bracket"
- CodePen: exemples de brackets CSS
