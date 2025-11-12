// Navbar component
import { router } from '../router.js';
export class Navbar {
    constructor() {
        this.container = this.render();
        this.attachEventListeners();
    }
    render() {
        const nav = document.createElement('nav');
        nav.className = 'bg-white shadow-md';
        const navContainer = document.createElement('div');
        navContainer.className = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';
        const navContent = document.createElement('div');
        navContent.className = 'flex justify-between h-16';
        const navLinks = document.createElement('div');
        navLinks.className = 'flex space-x-8 items-center';
        const links = [
            { path: '/', label: 'Home' },
            { path: '/game', label: 'Game' },
            { path: '/tournament', label: 'Tournament' },
            { path: '/profile', label: 'Profile' },
            { path: '/login', label: 'Login' },
            { path: '/register', label: 'Register' }
        ];
        links.forEach(link => {
            const anchor = document.createElement('a');
            anchor.href = link.path;
            anchor.textContent = link.label;
            anchor.className = 'text-gray-700 hover:text-indigo-600 px-3 py-2 text-sm font-medium transition-colors';
            anchor.dataset.path = link.path;
            navLinks.appendChild(anchor);
        });
        navContent.appendChild(navLinks);
        navContainer.appendChild(navContent);
        nav.appendChild(navContainer);
        return nav;
    }
    attachEventListeners() {
        this.container.addEventListener('click', (e) => {
            const target = e.target;
            if (target.tagName === 'A' && target.dataset.path) {
                e.preventDefault();
                router.navigate(target.dataset.path);
            }
        });
    }
    mount(parent) {
        parent.appendChild(this.container);
    }
    unmount() {
        this.container.remove();
    }
}
