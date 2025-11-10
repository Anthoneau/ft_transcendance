# Frontend Architecture - Guide Minimal

**Principe:** Keep it simple - Ajouter de la complexité uniquement quand nécessaire

---

## Structure

```
src/
├── main.ts             # Point d'entrée
├── router.ts           # Router (History API)
├── components/         # Composants réutilisables (Button, Input, etc.)
├── utils/              # Fonctions utilitaires
└── features/           # Features métier
    ├── home/
    ├── auth/
    │   ├── LoginPage.ts
    │   └── auth.ts     # Logic (fonctions simples)
    ├── game/
    ├── tournament/
    └── profile/
```

**Règle:** Une feature = un dossier. Pas de sous-dossiers complexes au début.

---

## Patterns

### Component
```typescript
export class Button {
  private element: HTMLButtonElement;

  constructor(private props: { text: string; onClick?: () => void }) {
    this.element = this.render();
    this.attachEvents();
  }

  private render(): HTMLButtonElement {
    const button = document.createElement('button');
    button.textContent = this.props.text;
    button.className = 'px-4 py-2 bg-blue-500 text-white rounded-lg';
    return button;
  }

  private attachEvents(): void {
    if (this.props.onClick) {
      this.element.addEventListener('click', this.props.onClick);
    }
  }

  mount(parent: HTMLElement): void {
    parent.appendChild(this.element);
  }

  unmount(): void {
    this.element.remove();
  }
}
```

### Page
```typescript
export class LoginPage {
  private container: HTMLElement;

  constructor() {
    this.container = this.render();
  }

  private render(): HTMLElement {
    const page = document.createElement('div');
    page.className = 'min-h-screen flex items-center justify-center';
    // ... build UI
    return page;
  }

  mount(parent: HTMLElement): void {
    parent.appendChild(this.container);
  }

  unmount(): void {
    this.container.remove();
  }
}
```

---

## Tailwind

- **Utility-first:** Classes directement dans les composants
- **Pas de CSS custom** sauf si vraiment nécessaire
- Helper pour combiner des classes:

```typescript
// utils/cn.ts
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

// Usage:
const classes = cn(
  'px-4 py-2 rounded-lg',
  isPrimary && 'bg-blue-500',
  isDisabled && 'opacity-50'
);
```

---

## Points clés

- **Feature-based:** Chaque fonctionnalité dans son dossier
- **Classes:** Pour composants et pages
- **Fonctions:** Pour la logique métier simple
- **Évolution:** Ajouter stores/services plus tard si besoin

---
