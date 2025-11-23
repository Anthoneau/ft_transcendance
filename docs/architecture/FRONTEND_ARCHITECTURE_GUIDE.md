# Frontend Architecture Guide

**Principle:** HTML-first with reusable components (Web Components)

---

## Structure

```
src/
├── templates/           # HTML pages (structure + Tailwind)
│   ├── home.html
│   ├── login.html
│   └── game.html
├── components/          # Reusable components (Web Components)
│   ├── AppButton.ts
│   ├── AppInput.ts
│   └── AppCard.ts
├── services/            # API calls (optional, create when needed)
│   ├── auth.ts
│   └── token.ts
├── lib/
│   └── router.ts        # SPA Router (History API)
└── main.ts              # Entry point
```

**Rule:** HTML for structure, TypeScript for logic

---

## 1. Pages (HTML Templates)

Pages are `.html` files with Tailwind CSS, loaded dynamically by the router via `fetch()`.

**Benefits:**
- Pure HTML = native syntax highlighting
- Tailwind classes = fast styling
- Reusable components via Web Components
- Clear separation structure/logic

---

## 2. Web Components

Use **native Custom Elements** to create reusable components.

**Pattern:**
```typescript
class AppButton extends HTMLElement {
  connectedCallback() {
    // Get attributes
    const text = this.getAttribute('text') || 'Button';

    // Inject HTML
    this.innerHTML = `<button class="...">${text}</button>`;
  }
}

customElements.define('app-button', AppButton);
```

**Usage in templates:**
```html
<app-button text="Sign In" variant="primary"></app-button>
```

---

## 3. Router (SPA Navigation)

The router loads HTML templates and handles navigation.

**Features:**
- Fetch templates from `/src/templates/{route}.html`
- Inject into `#app` with `innerHTML`
- Navigation via `data-navigate` attribute
- History API support (back/forward)
- Route protection (optional)

**Navigation:**
```html
<a data-navigate="/profile">Go to Profile</a>
```

**Performance tip:** Add template caching to avoid repeated fetches:
```typescript
private templateCache = new Map<string, string>();

private async loadTemplate(route: string): Promise<void> {
  let html = this.templateCache.get(route);

  if (!html) {
    const response = await fetch(`/src/templates/${route}.html`);
    html = await response.text();
    this.templateCache.set(route, html);
  }

  this.appElement.innerHTML = html;
}
```

---

## 4. Services (API Calls) - Optional

Create services only when:
- Reusing the same API call in multiple places
- Logic exceeds 10 lines
- Centralizing auth/token management

Otherwise, keep API calls directly in event handlers.

**Pattern:**
```typescript
// services/auth.ts
export async function login(email: string, password: string): Promise<boolean>
export async function logout(): Promise<void>
export function isAuthenticated(): boolean
```

**Rule:** Create a service only when you're copy-pasting API code.

---

## 5. Workflow

### Create a new page

1. Create `src/templates/page-name.html` with Tailwind CSS
2. Router automatically detects `/page-name` → `page-name.html`
3. Add navigation with `data-navigate="/page-name"`

### Create a new component

1. Create `src/components/AppName.ts` (Web Component)
2. Import in `main.ts`: `import './components/AppName'`
3. Use in templates: `<app-name attribute="value"></app-name>`

**Rule:** Only add complexity when truly necessary.
