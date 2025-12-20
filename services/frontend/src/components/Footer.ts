// Footer Component
// Uses display: contents to make footer transparent in grid layout
// Footer becomes a direct child of parent grid

class Footer extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div class="col-span-16 bg-black text-white p-5">
        <div class="flex justify-between items-center flex-wrap gap-4">
          <a data-navigate="/" class="font-mono text-sm uppercase tracking-wide hover:underline cursor-pointer">42/transcendance</a>
          <a data-navigate="/legal" class="font-mono text-sm uppercase tracking-wide hover:underline cursor-pointer">/LEGAL</a>
        </div>
      </div>
    `;
  }
}

customElements.define('app-footer', Footer);
