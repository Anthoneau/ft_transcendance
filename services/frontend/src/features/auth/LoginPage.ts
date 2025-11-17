// Login page

import { authService } from '../../services/authService.js';
import { router } from '../../router.js';

export class LoginPage {
  private container: HTMLElement | null = null;

  async loadTemplate(): Promise<string> {
    const response = await fetch('/src/templates/features/auth/login.html');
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
    
    const form = this.container.querySelector('#login-form');
    if (form) {
      form.addEventListener('submit', (e) => this.handleSubmit(e));
    }
  }

  private async handleSubmit(e: Event): Promise<void> {
    e.preventDefault();
    
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    
    const errorDiv = this.container?.querySelector('#error-message');
    if (errorDiv) {
      errorDiv.classList.add('hidden');
    }

    const result = await authService.login(email, password);

    if (result.success) {
      console.log('Login successful:', result.data);
      
      // Update navbar to reflect logged-in state
      const navbar = document.querySelector('nav');
      if (navbar && (navbar as any).__navbarInstance) {
        (navbar as any).__navbarInstance.refresh();
      }
      
      // Redirect to home or intended page
      await router.navigate('/');
    } else {
      if (errorDiv) {
        errorDiv.textContent = result.error || 'Login failed';
        errorDiv.classList.remove('hidden');
      }
      console.error('Login error:', result.error);
    }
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
