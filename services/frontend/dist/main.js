import { sendLoginData } from './login.js';
class Router {
    constructor() {
        this.currentRoute = 'home';
        this.appElement = document.getElementById('app');
        this.init();
    }
    init() {
        window.addEventListener('popstate', () => this.handleRoute());
        document.addEventListener('click', (e) => this.handleClick(e));
        this.handleRoute();
    }
    handleClick(e) {
        const target = e.target;
        const routeButton = target.closest('[data-route]');
        if (routeButton) {
            e.preventDefault();
            const route = routeButton.getAttribute('data-route');
            if (route) {
                this.navigate(route);
            }
        }
    }
    navigate(route) {
        this.currentRoute = route;
        window.history.pushState({ route }, '', `/${route}`);
        this.handleRoute();
    }
    async handleRoute() {
        const route = window.location.pathname.slice(1) || 'home';
        this.currentRoute = route;
        await this.loadTemplate(route);
    }
    async loadTemplate(route) {
        if (!this.appElement)
            return;
        try {
            const response = await fetch(`/src/templates/${route}.html`);
            if (!response.ok)
                throw new Error(`Template not found: ${route}`);
            const html = await response.text();
            this.appElement.innerHTML = html;
            this.attachEventListeners();
        }
        catch (error) {
            console.error('Error loading template:', error);
            if (route !== 'home') {
                this.navigate('home');
            }
        }
    }
    attachEventListeners() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(loginForm);
                const data = {
                    email: formData.get('email'),
                    password: formData.get('password')
                };
                console.log('Login data', formData);
                console.log('Login data', data);
                sendLoginData(data);
                this.navigate('game');
            });
        }
        const subscribeForm = document.getElementById('subscribeForm');
        if (subscribeForm) {
            subscribeForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Subscribe form submitted');
                this.navigate('login');
            });
        }
    }
}
const router = new Router();
console.log('Transcendence SPA initialized');
