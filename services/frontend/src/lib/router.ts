// SPA Router using History API
// Loads HTML templates dynamically and handles navigation
import {loginListener} from '../utils/login.js'
import {registerListener} from '../utils/register.js'
import {profileListener} from '../utils/profile.js'
class Router {
    private routes = new Map<string, string>();
    private appElement: HTMLElement | null;
    private templateCache = new Map<string, string>();

    constructor() {
        this.appElement = document.getElementById('app');
    }

    addRoute(path: string, templateName: string): void {
        this.routes.set(path, templateName);
    }

    async navigate(path: string): Promise<void> {
        window.history.pushState({}, '', path);
        await this.render();
    }

    private async loadTemplate(templateName: string): Promise<string> {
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

    private async render(): Promise<void> {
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
            if (navbar && typeof (navbar as any).updateActiveLink === 'function') {
                (navbar as any).updateActiveLink();
            }
            //set up the listeners
            await registerListener();
            await loginListener();
            await profileListener();
            
            
        } catch (error) {
            console.error('Failed to load template:', error);
        }
    }

    start(): void {
        // Handle back/forward navigation
        window.addEventListener('popstate', () => this.render());

        // Handle navigation via data-navigate attribute
        document.addEventListener('click', (e: Event) => {
            const target = e.target as HTMLElement;
            const link = target.closest('[data-navigate]') as HTMLElement;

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
