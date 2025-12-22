// Brutalist Modal Web Component
// Attributes: size (sm|md|lg), open
// Slots: title, content

import type { ModalSize } from '../types.js';

class AppModal extends HTMLElement {
    static get observedAttributes(): string[] {
        return ['size', 'open'];
    }

    private get size(): ModalSize {
        return (this.getAttribute('size') as ModalSize) || 'md';
    }

    private get isOpen(): boolean {
        return this.hasAttribute('open');
    }

    private titleContent: string = '';
    private bodyContent: string = '';

    connectedCallback(): void {
        // Capture slot content BEFORE first render
        const titleSlot = this.querySelector('[slot="title"]');
        const contentSlot = this.querySelector('[slot="content"]');
        this.titleContent = titleSlot?.textContent?.trim() || 'Modal Title';
        this.bodyContent = contentSlot?.innerHTML || '<p>No content</p>';
        
        this.render();
        this.setupEventListeners();
    }

    attributeChangedCallback(): void {
        this.render();
        this.setupEventListeners();
    }

    private setupEventListeners(): void {
        // Close on backdrop click
        const backdrop = this.querySelector('[data-backdrop]');
        backdrop?.addEventListener('click', (e: Event) => {
            if (e.target === backdrop) {
                this.close();
            }
        });

        // Close on Escape key
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        };
        document.addEventListener('keydown', handleEscape);

        // Close button
        const closeBtn = this.querySelector('[data-close]');
        closeBtn?.addEventListener('click', () => this.close());
    }

    private getSizeClasses(): string {
        const sizes: Record<ModalSize, string> = {
            sm: 'max-w-sm',
            md: 'max-w-md',
            lg: 'max-w-2xl'
        };
        return sizes[this.size];
    }

    open(): void {
        this.setAttribute('open', '');
        document.body.style.overflow = 'hidden';
        this.dispatchEvent(new CustomEvent('app-modal-open', { bubbles: true }));
    }

    close(): void {
        this.removeAttribute('open');
        document.body.style.overflow = '';
        this.dispatchEvent(new CustomEvent('app-modal-close', { bubbles: true }));
    }

    private render(): void {
        const sizeClasses = this.getSizeClasses();
        const displayClass = this.isOpen ? 'flex' : 'hidden';

        this.innerHTML = `
            <div
                data-backdrop
                class="${displayClass} fixed inset-0 z-50 items-center justify-center bg-black/50"
            >
                <div class="bg-white border-2 border-black w-full mx-4 ${sizeClasses}">
                    <!-- Header -->
                    <div class="flex items-stretch border-b-2 border-black">
                        <div class="flex-1 p-4 flex items-center">
                            <h2 class="title-black-bg-small">${this.titleContent}</h2>
                        </div>
                        <button
                            data-close
                            class="flex-shrink-0 w-16 border-l-2 border-black hover:bg-black hover:text-white transition-colors flex items-center justify-center"
                            aria-label="Close modal"
                        >
                            <span class="symbol-brutalist">&times;</span>
                        </button>
                    </div>
                    <!-- Content -->
                    <div class="p-6">
                        ${this.bodyContent}
                    </div>
                </div>
            </div>
        `;
    }
}

customElements.define('app-modal', AppModal);
