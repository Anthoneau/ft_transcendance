// Main entry point
import { router } from './lib/router.js';
import './components/AppNavbar.js';

// Setup routes
router.addRoute('/', 'home');
router.addRoute('/login', 'login');
router.addRoute('/register', 'register');
router.addRoute('/profile', 'profile');
router.addRoute('/game', 'game');
router.addRoute('/tournament', 'tournament');

// Start the application
router.start();

console.log('🚀 Transcendence started!');
