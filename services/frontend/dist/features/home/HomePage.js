// Home page
export class HomePage {
    constructor() {
        this.container = null;
    }
    async loadTemplate() {
        const response = await fetch('/src/templates/features/home/home.html');
        const html = await response.text();
        return html;
    }
    async render() {
        const page = document.createElement('div');
        const html = await this.loadTemplate();
        page.innerHTML = html;
        this.container = page.firstElementChild;
        return this.container;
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
