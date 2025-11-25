// Main entry point
import { router } from './lib/router.js';
import './components/Navbar.js';
import './components/Footer.js';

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

