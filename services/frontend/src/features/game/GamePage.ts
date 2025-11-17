// Game page

export class GamePage {
  private container: HTMLElement | null = null;

  async loadTemplate(): Promise<string> {
    const response = await fetch('/src/templates/features/game/game.html');
    const html = await response.text();
    return html;
  }

  private async render(): Promise<HTMLElement> {
    const page = document.createElement('div');
    const html = await this.loadTemplate();
    page.innerHTML = html;
    this.container = page.firstElementChild as HTMLElement;
    return this.container;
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
