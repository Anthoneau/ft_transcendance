// Navbar component
import { router } from '../router.js';
import { authService } from '../services/authService.js';
export class Navbar {
    constructor() {
        this.container = null;
    }
    async loadTemplate() {
        const response = await fetch('/src/templates/components/navbar.html');
        const html = await response.text();
        return html;
    }
    async render() {
        const nav = document.createElement('div');
        const html = await this.loadTemplate();
        nav.innerHTML = html;
        this.container = nav.firstElementChild;
        this.updateAuthUI();
        this.attachEventListeners();
        return this.container;
    }
    updateAuthUI() {
        if (!this.container)
            return;
        const loginLink = this.container.querySelector('#login-link');
        const registerLink = this.container.querySelector('#register-link');
        const logoutBtn = this.container.querySelector('#logout-btn');
        const protectedLinks = this.container.querySelectorAll('.protected-link');
        if (authService.isLoggedIn()) {
            // Hide login/register, show logout and protected links
            if (loginLink)
                loginLink.classList.add('hidden');
            if (registerLink)
                registerLink.classList.add('hidden');
            if (logoutBtn)
                logoutBtn.classList.remove('hidden');
            protectedLinks.forEach(link => link.classList.remove('hidden'));
        }
        else {
            // Show login/register, hide logout and protected links
            if (loginLink)
                loginLink.classList.remove('hidden');
            if (registerLink)
                registerLink.classList.remove('hidden');
            if (logoutBtn)
                logoutBtn.classList.add('hidden');
            protectedLinks.forEach(link => link.classList.add('hidden'));
        }
    }
    attachEventListeners() {
        if (!this.container)
            return;
        this.container.addEventListener('click', async (e) => {
            const target = e.target;
            // Handle logout
            if (target.id === 'logout-btn') {
                e.preventDefault();
                authService.logout();
                this.updateAuthUI();
                await router.navigate('/login');
                return;
            }
            // Handle navigation links
            if (target.tagName === 'A' && target.dataset.path) {
                e.preventDefault();
                await router.navigate(target.dataset.path);
            }
        });
    }
    async mount(parent) {
        if (!this.container) {
            await this.render();
        }
        if (this.container) {
            parent.appendChild(this.container);
        }
    }
    unmount() {
        if (this.container) {
            this.container.remove();
        }
    }
    // Call this method after login/logout to update the UI
    refresh() {
        this.updateAuthUI();
    }
}
