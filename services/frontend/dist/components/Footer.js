"use strict";
// Footer Component
// Uses display: contents to make footer transparent in grid layout
// Footer becomes a direct child of parent grid
class Footer extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
      <div class="col-span-16 bg-black text-white p-5">
        <div class="flex justify-between items-center flex-wrap gap-4">
          <span class="font-mono text-sm uppercase tracking-wide">/transcendance</span>
          <span class="font-mono text-sm uppercase tracking-wide">42 SCHOOL PROJECT</span>
        </div>
      </div>
    `;
    }
}
customElements.define('app-footer', Footer);
