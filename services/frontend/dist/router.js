// Simple client-side router using History API
class Router {
    constructor() {
        this.routes = new Map();
        this.currentPage = null;
    }
    addRoute(path, Page) {
        this.routes.set(path, Page);
    }
    async navigate(path) {
        window.history.pushState({}, '', path);
        await this.render();
    }
    async render() {
        const path = window.location.pathname;
        const PageClass = this.routes.get(path);
        if (!PageClass) {
            console.error('Route not found:', path);
            return;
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
        this.currentPage.mount(pageContainer);
    }
    start() {
        // Handle back/forward navigation
        window.addEventListener('popstate', () => this.render());
        // Initial render
        this.render();
    }
}
export const router = new Router();
