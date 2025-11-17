// Register page

import { router } from '../../router.js';

export class RegisterPage {
  private container: HTMLElement | null = null;

  async loadTemplate(): Promise<string> {
    const response = await fetch('/src/templates/features/auth/register.html');
    const html = await response.text();
    return html;
  }

  private async render(): Promise<HTMLElement> {
    const page = document.createElement('div');
    const html = await this.loadTemplate();
    page.innerHTML = html;
    this.container = page.firstElementChild as HTMLElement;
    this.attachEventListeners();
    return this.container;
  }

  private attachEventListeners(): void {
    if (!this.container) return;

    // Handle form submission
    const form = this.container.querySelector('#register-form');
    if (form) {
      form.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        
        const formElement = e.target as HTMLFormElement;
        const message = this.container?.querySelector('#register-message') as HTMLElement;
        
        if (!message) return;

        message.textContent = 'Creating account...';
        message.className = 'text-center text-sm mt-4 text-gray-600';

        const formData = new FormData(formElement);
        const data = {
          username: formData.get('username') as string,
          email: formData.get('email') as string,
          password: formData.get('password') as string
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
          } else {
            message.className = 'text-center text-sm mt-4 text-red-600 font-medium';
            message.textContent = `❌ ${result.message || result.error || 'Registration failed'}`;
          }
        } catch (error) {
          message.className = 'text-center text-sm mt-4 text-red-600 font-medium';
          message.textContent = '❌ Network error. Please try again.';
          console.error('Registration error:', error);
        }
      });
    }

    // Handle login link clicks
    this.container.addEventListener('click', async (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A' && target.dataset.path) {
        e.preventDefault();
        await router.navigate(target.dataset.path);
      }
    });
  }

  async mount(parent: HTMLElement): Promise<void> {
    if (!this.container) {
      await this.render();
    }
    if (this.container) {
      parent.appendChild(this.container);
    }
  }

  unmount(): void {
    if (this.container) {
      this.container.remove();
    }
  }
}
