import { sendLoginData } from './login.js';
import { sendRegisterData } from './subscribe.js';
import { checktoken } from './token.js';
import { logout } from './logout.js';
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
    async navigate(route) {
        this.currentRoute = route;
        window.history.pushState({ route }, '', `/${route}`);
        this.handleRoute();
    }
    async handleRoute() {
        var route = window.location.pathname.slice(1) || 'home';
        //check the validity of the jwt 
        if ((route !== "login" && route !== "subscribe") && (await checktoken() == false)) {
            console.warn("User not logged → redirecting to login");
            route = "login";
        }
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
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(loginForm);
                const data = {
                    email: formData.get('email'),
                    password: formData.get('password')
                };
                console.log('Login data', formData);
                console.log('Login data', data);
                await sendLoginData(data);
                this.navigate('game');
            });
        }
        const subscribeForm = document.getElementById('subscribeForm');
        if (subscribeForm) {
            subscribeForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(subscribeForm);
                const data = {
                    username: formData.get('username'),
                    email: formData.get('email'),
                    password: formData.get('password'),
                    confirmPassword: formData.get('confirmPassword')
                };
                if (data.password != data.confirmPassword)
                    return console.log('password not corresponding');
                console.log('Subscribe data', data);
                await sendRegisterData(data);
                // TODO: Add sendSubscribeData function similar to sendLoginData
                this.navigate('login');
            });
        }
        const logoutButton = document.getElementById('logout');
        if (logoutButton) {
            logoutButton.addEventListener('click', async (e) => {
                await logout();
                this.navigate('home');
            });
        }
    }
}
const router = new Router();
console.log('Transcendence SPA initialized');
