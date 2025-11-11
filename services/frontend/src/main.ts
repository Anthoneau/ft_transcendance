// Main entry point
import { router } from './router.js';
import { HomePage } from './features/home/HomePage.js';

// Setup routes
router.addRoute('/', HomePage);

// Start the application
router.start();

console.log('🚀 Transcendence started!');
