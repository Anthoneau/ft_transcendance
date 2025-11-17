import { authService } from './services/authService.js';
class Router {
    constructor() {
        this.routes = new Map();
        this.protectedRoutes = new Set();
        this.currentPage = null;
        this.publicRoutes = ['/', '/login', '/register'];
    }
    addRoute(path, Page, isProtected = false) {
        this.routes.set(path, Page);
        if (isProtected) {
            this.protectedRoutes.add(path);
        }
    }
    async navigate(path) {
        // Check if route is protected and user is not authenticated
        if (this.protectedRoutes.has(path)) {
            const isAuth = await authService.checkAuth();
            if (!isAuth) {
                console.log('Access denied. Redirecting to login...');
                path = '/login';
                window.history.pushState({}, '', path);
            }
            else {
                window.history.pushState({}, '', path);
            }
        }
        else {
            window.history.pushState({}, '', path);
        }
        await this.render();
    }
    async render() {
        const path = window.location.pathname;
        const PageClass = this.routes.get(path);
        if (!PageClass) {
            console.error('Route not found:', path);
            return;
        }
        // Check authentication for protected routes
        if (this.protectedRoutes.has(path)) {
            const isAuth = await authService.checkAuth();
            if (!isAuth) {
                console.log('Unauthorized access. Redirecting to login...');
                window.history.replaceState({}, '', '/login');
                await this.render();
                return;
            }
        }
        // Unmount current page
        if (this.currentPage?.unmount) {
            this.currentPage.unmount();
        }
        // Mount new page
        const pageContainer = document.getElementById('page-container');
        if (!pageContainer) {
            console.error('Page container not found');
            return;
        }
        pageContainer.innerHTML = '';
        this.currentPage = new PageClass();
        await this.currentPage.mount(pageContainer);
    }
    async start() {
        // Check auth status on app start
        await authService.checkAuth();
        // Handle back/forward navigation
        window.addEventListener('popstate', () => this.render());
        // Initial render
        await this.render();
    }
}
export const router = new Router();
