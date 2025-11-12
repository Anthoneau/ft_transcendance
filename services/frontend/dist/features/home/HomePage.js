// Home page
export class HomePage {
    constructor() {
        this.container = this.render();
    }
    render() {
        const page = document.createElement('div');
        page.className = 'min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100';
        const content = document.createElement('div');
        content.className = 'text-center';
        const title = document.createElement('h1');
        title.className = 'text-6xl font-bold text-gray-800 mb-4';
        title.textContent = 'Transcendence';
        const subtitle = document.createElement('p');
        subtitle.className = 'text-xl text-gray-600 mb-8';
        subtitle.textContent = 'A modern Pong game';
        const status = document.createElement('div');
        status.className = 'inline-block px-6 py-3 bg-green-100 text-green-800 rounded-lg font-medium';
        status.textContent = '✅ Frontend architecture ready!';
        content.append(title, subtitle, status);
        page.appendChild(content);
        return page;
    }
    mount(parent) {
        parent.appendChild(this.container);
    }
    unmount() {
        this.container.remove();
    }
}
