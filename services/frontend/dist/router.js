const routes = {
    home: { path: '/', template: 'home.html' },
    login: { path: '/login', template: 'login.html' },
    subscribe: { path: '/subscribe', template: 'subscribe.html' },
    game: { path: '/game', template: 'game.html' }
};
class Router {
    constructor(appElementId) {
        this.currentRoute = 'home';
        this.templateCache = new Map();
        const element = document.getElementById(appElementId);
        if (!element) {
            throw new Error(`Element with id "${appElementId}" not found`);
        }
        this.appElement = element;
        this.init();
    }
    init() {
        window.addEventListener('popstate', () => {
            this.handleRouteChange();
        });
        document.addEventListener('click', (e) => {
            const target = e.target;
            const routeButton = target.closest('[data-route]');
            if (routeButton) {
                e.preventDefault();
                const route = routeButton.getAttribute('data-route');
                this.navigateTo(route);
            }
        });
        this.handleRouteChange();
    }
    async loadTemplate(templateName) {
        if (this.templateCache.has(templateName)) {
            return this.templateCache.get(templateName);
        }
        try {
            const response = await fetch(`/src/templates/${templateName}`);
            if (!response.ok) {
                throw new Error(`Failed to load template: ${templateName}`);
            }
            const html = await response.text();
            this.templateCache.set(templateName, html);
            return html;
        }
        catch (error) {
            console.error('Error loading template:', error);
            return '<div class="p-8 text-center text-red-600">Error loading page</div>';
        }
    }
    handleRouteChange() {
        const path = window.location.pathname;
        const route = this.getRouteFromPath(path);
        this.render(route);
    }
    getRouteFromPath(path) {
        for (const [routeName, config] of Object.entries(routes)) {
            if (config.path === path) {
                return routeName;
            }
        }
        return 'home';
    }
    async navigateTo(route) {
        const config = routes[route];
        if (!config) {
            console.error(`Route "${route}" not found`);
            return;
        }
        window.history.pushState({}, '', config.path);
        await this.render(route);
    }
    async render(route) {
        this.currentRoute = route;
        const config = routes[route];
        const html = await this.loadTemplate(config.template);
        this.appElement.innerHTML = html;
        this.attachEventListeners();
    }
    attachEventListeners() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                console.log('Login:', Object.fromEntries(formData));
                this.navigateTo('game');
            });
        }
        const subscribeForm = document.getElementById('subscribeForm');
        if (subscribeForm) {
            subscribeForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                const data = Object.fromEntries(formData);
                if (data.password !== data.confirmPassword) {
                    alert('Passwords do not match!');
                    return;
                }
                console.log('Subscribe:', data);
                this.navigateTo('game');
            });
        }
    }
    getCurrentRoute() {
        return this.currentRoute;
    }
}
export default Router;
