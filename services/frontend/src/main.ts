// Main entry point
import { router } from './lib/router.js';
import { refreshSession } from './services/auth.js';
import './components/Navbar.js';
import './components/Footer.js';

// Initialize the application
async function initApp(): Promise<void> {
    console.log('🚀 Initializing Transcendence...');

    // Try to restore session from refresh token cookie
    // This handles page refreshes when user is already logged in
    await refreshSession();

    // Setup routes
    router.addRoute('/', 'home');
    router.addRoute('/game', 'game');
    router.addRoute('/history', 'history');
    router.addRoute('/leaderboard', 'leaderboard');
    router.addRoute('/friends', 'friends');
    router.addRoute('/tournament', 'tournament');
    router.addRoute('/design', 'design');
    router.addRoute('/profile', 'profile');
    router.addRoute('/login', 'login');
    router.addRoute('/register', 'register');

    // Start the application
    router.start();

    console.log('🚀 Transcendence started!');
}

// Start the app
initApp();
