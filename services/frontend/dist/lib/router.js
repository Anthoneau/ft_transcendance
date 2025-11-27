// SPA Router using History API
// Loads HTML templates dynamically and handles navigation
import { loginListener } from '../utils/login.js';
import { registerListener } from '../utils/register.js';
import { profileListener } from '../utils/profile.js';
class Router {
    constructor() {
        this.routes = new Map();
        this.templateCache = new Map();
        this.appElement = document.getElementById('app');
    }
    addRoute(path, templateName) {
        this.routes.set(path, templateName);
    }
    async navigate(path) {
        window.history.pushState({}, '', path);
        await this.render();
    }
    async loadTemplate(templateName) {
        // Check cache first
        let html = this.templateCache.get(templateName);
        if (!html) {
            const response = await fetch(`/src/templates/${templateName}.html`);
            if (!response.ok) {
                throw new Error(`Template not found: ${templateName}`);
            }
            html = await response.text();
            this.templateCache.set(templateName, html);
        }
        return html;
    }
    async render() {
        if (!this.appElement) {
            console.error('App element not found');
            return;
        }
        const path = window.location.pathname;
        const templateName = this.routes.get(path);
        if (!templateName) {
            console.error('Route not found:', path);
            // Fallback to home
            this.navigate('/');
            return;
        }
        try {
            const html = await this.loadTemplate(templateName);
            // Find page container or use app element
            const pageContainer = document.getElementById('page-container');
            const target = pageContainer || this.appElement;
            target.innerHTML = html;
            // Update active link in navbar
            const navbar = document.querySelector('app-navbar');
            if (navbar && typeof navbar.updateActiveLink === 'function') {
                navbar.updateActiveLink();
            }
            //set up the listeners
            await registerListener();
            await loginListener();
            await profileListener();
        }
        catch (error) {
            console.error('Failed to load template:', error);
        }
    }
    start() {
        // Handle back/forward navigation
        window.addEventListener('popstate', () => this.render());
        // Handle navigation via data-navigate attribute
        document.addEventListener('click', (e) => {
            const target = e.target;
            const link = target.closest('[data-navigate]');
            if (link) {
                e.preventDefault();
                const path = link.getAttribute('data-navigate');
                if (path) {
                    this.navigate(path);
                }
            }
        });
        // Initial render
        this.render();
    }
}
export const router = new Router();
