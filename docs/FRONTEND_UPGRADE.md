# Frontend Architecture Upgrade - Summary

## Overview
The frontend has been upgraded to:
1. **Extract HTML into separate template files** - Cleaner separation of concerns
2. **Implement JWT-based authentication** - Secure route protection
3. **Maintain SPA architecture** - Single-page application using History API

## New Structure

### HTML Templates (in src/)
```
services/frontend/src/templates/
├── components/
│   └── navbar.html
└── features/
    ├── auth/
    │   ├── login.html
    │   └── register.html
    ├── home/
    │   └── home.html
    ├── profile/
    │   └── profile.html
    ├── game/
    │   └── game.html
    └── tournament/
        └── tournament.html
```

### TypeScript Services
```
services/frontend/src/
├── services/
│   └── authService.ts  - JWT token management and authentication
├── components/
│   └── Navbar.ts
├── features/
│   ├── auth/
│   │   ├── LoginPage.ts
│   │   └── RegisterPage.ts
│   ├── home/
│   │   └── HomePage.ts
│   ├── profile/
│   │   └── ProfilePage.ts
│   ├── game/
│   │   └── GamePage.ts
│   └── tournament/
│       └── TournamentPage.ts
├── router.ts
└── main.ts
```

## Key Features

### 1. Authentication Service (`authService.ts`)
- **checkAuth()**: Verifies JWT token validity via `/auth/jwt_check`
- **login(email, password)**: Authenticates user and stores JWT in httpOnly cookie
- **logout()**: Clears authentication state
- **isLoggedIn()**: Returns current auth status
- **getUser()**: Returns current user info

### 2. Protected Routes
Routes are now marked as protected or public:
- **Public routes**: `/`, `/login`, `/register`
- **Protected routes**: `/profile`, `/game`, `/tournament`

Protected routes automatically:
- Check JWT validity before rendering
- Redirect to `/login` if user is not authenticated
- Work with browser back/forward navigation

### 3. Router Enhancements
The router now:
- Checks authentication on app startup
- Validates JWT for protected routes before rendering
- Handles unauthorized access gracefully
- Supports async rendering for template loading

### 4. Component Updates
All components now:
- Load HTML from external template files via `fetch()`
- Use async `render()` and `mount()` methods
- Maintain separation between markup (HTML) and logic (TypeScript)
- Are compiled from TypeScript to JavaScript

### 5. Navbar Improvements
- Dynamic UI based on authentication state
- Shows/hides login/register/logout buttons
- Shows/hides protected route links
- Logout functionality integrated
- Updates UI after login/logout

## How JWT Authentication Works

1. **User logs in** via LoginPage
   - Credentials sent to `/auth/login`
   - Server validates and returns JWT in httpOnly cookie
   - AuthService updates state

2. **Accessing protected routes**
   - Router checks if route is protected
   - Calls `authService.checkAuth()` to verify JWT
   - If valid: renders page
   - If invalid: redirects to `/login`

3. **JWT verification**
   - Frontend calls `/auth/jwt_check` endpoint
   - Backend verifies JWT from cookie
   - Returns user info if valid, error if not

4. **Session persistence**
   - JWT stored in httpOnly cookie (secure, not accessible via JS)
   - Survives page refreshes
   - Expires after 15 minutes (configurable in auth service)

## Nginx Configuration
Updated to:
- Serve static files from `/src/` directory (templates)
- Serve compiled files from `/dist/` directory (JS)
- Support SPA routing (fallback to `index.html`)
- Proxy `/auth/` and `/users/` to backend services
- Enable proper CORS and caching headers

## Development Workflow

### Building the frontend
The TypeScript files are automatically compiled by the dev server:
```bash
npm run dev  # Watches TypeScript and Tailwind
```

Or build for production:
```bash
npm run build  # Compiles TypeScript and minifies CSS
```

### File organization
- **Source files**: `src/*.ts` - Edit these
- **Templates**: `src/templates/**/*.html` - Edit these
- **Compiled files**: `dist/*.js` - Auto-generated, don't edit

## Usage Example

### Protecting a new route
```typescript
// In main.ts
router.addRoute('/new-page', NewPage, true); // true = protected
```

### Creating a new page with template

1. Create HTML template: `src/templates/features/new/page.html`
```html
<div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
  <div class="text-center">
    <h1 class="text-4xl font-bold text-gray-800 mb-4">New Page</h1>
    <p class="text-lg text-gray-600">Content here</p>
  </div>
</div>
```

2. Create TypeScript component: `src/features/new/NewPage.ts`
```typescript
export class NewPage {
  private container: HTMLElement | null = null;

  async loadTemplate(): Promise<string> {
    const response = await fetch('/src/templates/features/new/page.html');
    return await response.text();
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
```

3. Register route in `main.ts`:
```typescript
import { NewPage } from './features/new/NewPage.js';
router.addRoute('/new', NewPage, true); // protected route
```

## Testing the Implementation

1. **Start the application**
   ```bash
   make up  # or docker-compose up
   ```

2. **Test public access**
   - Navigate to `/` - should work
   - Navigate to `/login` - should work

3. **Test protected routes without login**
   - Try to access `/profile` - should redirect to `/login`
   - Try to access `/game` - should redirect to `/login`

4. **Test authentication flow**
   - Login with valid credentials
   - Should redirect to home
   - Navbar should update (show logout, hide login/register)
   - Protected routes should now be accessible

5. **Test logout**
   - Click logout button
   - Should redirect to login
   - Navbar should update
   - Protected routes should be inaccessible again

## Benefits

1. **Better separation of concerns** - HTML in templates, logic in TypeScript
2. **Easier to maintain** - Update markup without touching TypeScript
3. **Type safety** - TypeScript provides compile-time checking
4. **Secure authentication** - JWT in httpOnly cookies
5. **Better UX** - Automatic redirects, persistent sessions
6. **SPA maintained** - No page reloads, smooth transitions
7. **Scalable** - Easy to add new pages and routes

## Migration Notes

- All components now use async `mount()` methods
- Templates are loaded dynamically from HTML files
- Router supports protected routes with JWT validation
- Authentication state is managed by `authService`
- Navbar updates dynamically based on auth state
