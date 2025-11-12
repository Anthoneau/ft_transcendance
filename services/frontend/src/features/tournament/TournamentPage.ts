// Tournament page

export class TournamentPage {
  private container: HTMLElement;

  constructor() {
    this.container = this.render();
  }

  private render(): HTMLElement {
    const page = document.createElement('div');
    page.className = 'min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100';

    const content = document.createElement('div');
    content.className = 'text-center';

    const title = document.createElement('h1');
    title.className = 'text-4xl font-bold text-gray-800 mb-4';
    title.textContent = 'Tournament';

    const subtitle = document.createElement('p');
    subtitle.className = 'text-lg text-gray-600';
    subtitle.textContent = 'Tournament creation, list, and bracket visualization';

    content.append(title, subtitle);
    page.appendChild(content);

    return page;
  }

  mount(parent: HTMLElement): void {
    parent.appendChild(this.container);
  }

  unmount(): void {
    this.container.remove();
  }
}
