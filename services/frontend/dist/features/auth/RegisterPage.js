// Register page
import { router } from '../../router.js';
export class RegisterPage {
    constructor() {
        this.container = null;
    }
    async loadTemplate() {
        const response = await fetch('/src/templates/features/auth/register.html');
        const html = await response.text();
        return html;
    }
    async render() {
        const page = document.createElement('div');
        const html = await this.loadTemplate();
        page.innerHTML = html;
        this.container = page.firstElementChild;
        this.attachEventListeners();
        return this.container;
    }
    attachEventListeners() {
        if (!this.container)
            return;
        // Handle form submission
        const form = this.container.querySelector('#register-form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const formElement = e.target;
                const message = this.container?.querySelector('#register-message');
                if (!message)
                    return;
                message.textContent = 'Creating account...';
                message.className = 'text-center text-sm mt-4 text-gray-600';
                const formData = new FormData(formElement);
                const data = {
                    username: formData.get('username'),
                    email: formData.get('email'),
                    password: formData.get('password')
                };
                try {
                    const response = await fetch('/users/register', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(data)
                    });
                    const result = await response.json();
                    if (response.ok) {
                        message.className = 'text-center text-sm mt-4 text-green-600 font-medium';
                        message.textContent = '✅ Registration successful!';
                        formElement.reset();
                    }
                    else {
                        message.className = 'text-center text-sm mt-4 text-red-600 font-medium';
                        message.textContent = `❌ ${result.message || result.error || 'Registration failed'}`;
                    }
                }
                catch (error) {
                    message.className = 'text-center text-sm mt-4 text-red-600 font-medium';
                    message.textContent = '❌ Network error. Please try again.';
                    console.error('Registration error:', error);
                }
            });
        }
        // Handle login link clicks
        this.container.addEventListener('click', async (e) => {
            const target = e.target;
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
}
