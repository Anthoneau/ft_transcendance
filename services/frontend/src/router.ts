import { authService } from './services/authService.js';

// Simple client-side router using History API with JWT protection

type PageClass = { new(): Page };

interface Page {
  mount: (parent: HTMLElement) => void | Promise<void>;
  unmount: () => void;
}

class Router {
  private routes = new Map<string, PageClass>();
  private protectedRoutes = new Set<string>();
  private currentPage: Page | null = null;
  private publicRoutes: string[] = ['/', '/login', '/register'];

  addRoute(path: string, Page: PageClass, isProtected: boolean = false): void {
    this.routes.set(path, Page);
    if (isProtected) {
      this.protectedRoutes.add(path);
    }
  }

  async navigate(path: string): Promise<void> {
    // Check if route is protected and user is not authenticated
    if (this.protectedRoutes.has(path)) {
      const isAuth = await authService.checkAuth();
      if (!isAuth) {
        console.log('Access denied. Redirecting to login...');
        path = '/login';
        window.history.pushState({}, '', path);
      } else {
        window.history.pushState({}, '', path);
      }
    } else {
      window.history.pushState({}, '', path);
    }
    
    await this.render();
  }

  private async render(): Promise<void> {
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

  async start(): Promise<void> {
    // Check auth status on app start
    await authService.checkAuth();
    
    // Handle back/forward navigation
    window.addEventListener('popstate', () => this.render());

    // Initial render
    await this.render();
  }
}

export const router = new Router();
