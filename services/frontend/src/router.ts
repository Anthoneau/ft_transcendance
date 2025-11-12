// Simple client-side router using History API

type PageClass = { new(): Page };

interface Page {
  mount: (parent: HTMLElement) => void;
  unmount: () => void;
}

class Router {
  private routes = new Map<string, PageClass>();
  private currentPage: Page | null = null;

  addRoute(path: string, Page: PageClass): void {
    this.routes.set(path, Page);
  }

  async navigate(path: string): Promise<void> {
    window.history.pushState({}, '', path);
    await this.render();
  }

  private async render(): Promise<void> {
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

  start(): void {
    // Handle back/forward navigation
    window.addEventListener('popstate', () => this.render());

    // Initial render
    this.render();
  }
}

export const router = new Router();
