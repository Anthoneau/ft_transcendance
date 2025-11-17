// Main entry point
import { router } from './router.js';
import { Navbar } from './components/Navbar.js';
import { HomePage } from './features/home/HomePage.js';
import { LoginPage } from './features/auth/LoginPage.js';
import { RegisterPage } from './features/auth/RegisterPage.js';
import { ProfilePage } from './features/profile/ProfilePage.js';
import { GamePage } from './features/game/GamePage.js';
import { TournamentPage } from './features/tournament/TournamentPage.js';
// Initialize the app
async function initApp() {
    const app = document.getElementById('app');
    if (app) {
        const navbar = new Navbar();
        await navbar.mount(app);
        // Store navbar instance for access from other components
        const navElement = app.querySelector('nav');
        if (navElement) {
            navElement.__navbarInstance = navbar;
        }
        // Create page container
        const pageContainer = document.createElement('div');
        pageContainer.id = 'page-container';
        app.appendChild(pageContainer);
    }
    // Setup routes (second parameter: isProtected)
    router.addRoute('/', HomePage, false);
    router.addRoute('/login', LoginPage, false);
    router.addRoute('/register', RegisterPage, false);
    router.addRoute('/profile', ProfilePage, true);
    router.addRoute('/game', GamePage, true);
    router.addRoute('/tournament', TournamentPage, true);
    // Start the application
    await router.start();
    console.log('🚀 Transcendence started!');
}
initApp();
