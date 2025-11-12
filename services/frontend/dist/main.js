// Main entry point
import { router } from './router.js';
import { Navbar } from './components/Navbar.js';
import { HomePage } from './features/home/HomePage.js';
import { LoginPage } from './features/auth/LoginPage.js';
import { RegisterPage } from './features/auth/RegisterPage.js';
import { ProfilePage } from './features/profile/ProfilePage.js';
import { GamePage } from './features/game/GamePage.js';
import { TournamentPage } from './features/tournament/TournamentPage.js';
// Mount navbar
const app = document.getElementById('app');
if (app) {
    const navbar = new Navbar();
    navbar.mount(app);
    // Create page container
    const pageContainer = document.createElement('div');
    pageContainer.id = 'page-container';
    app.appendChild(pageContainer);
}
// Setup routes
router.addRoute('/', HomePage);
router.addRoute('/login', LoginPage);
router.addRoute('/register', RegisterPage);
router.addRoute('/profile', ProfilePage);
router.addRoute('/game', GamePage);
router.addRoute('/tournament', TournamentPage);
// Start the application
router.start();
console.log('🚀 Transcendence started!');
