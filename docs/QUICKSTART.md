# Frontend Upgrade - Quick Start Guide

## What Changed

Your frontend has been upgraded with:
1. **HTML Templates** - Extracted to separate `.html` files
2. **JWT Authentication** - Secure route protection with automatic redirects
3. **Auth Service** - Centralized authentication management
4. **Protected Routes** - Profile, Game, and Tournament pages require login

## Structure

```
src/
├── services/authService.ts        # JWT authentication logic
├── templates/                      # HTML templates (extracted)
│   ├── components/navbar.html
│   └── features/
│       ├── auth/login.html
│       ├── auth/register.html
│       ├── home/home.html
│       ├── profile/profile.html
│       ├── game/game.html
│       └── tournament/tournament.html
├── components/Navbar.ts            # Loads navbar.html
├── features/                       # All pages load from HTML templates
│   ├── auth/LoginPage.ts          # Integrates with authService
│   ├── auth/RegisterPage.ts
│   ├── home/HomePage.ts
│   ├── profile/ProfilePage.ts     # Protected
│   ├── game/GamePage.ts           # Protected
│   └── tournament/TournamentPage.ts # Protected
├── router.ts                       # JWT-aware routing
└── main.ts                         # App initialization
```

## How It Works

### Authentication Flow
1. User navigates to protected route (e.g., `/profile`)
2. Router checks JWT validity via `authService.checkAuth()`
3. If valid → page renders
4. If invalid → redirects to `/login`

### Login Process
1. User submits credentials on `/login`
2. `authService.login()` sends request to `/auth/login`
3. Server validates and sets JWT in httpOnly cookie
4. User redirected to home page
5. Navbar updates to show "Logout" button

### Protected Routes
- `/profile` - User profile page
- `/game` - Game canvas
- `/tournament` - Tournament management

### Public Routes
- `/` - Home page
- `/login` - Login form
- `/register` - Registration form

## Key Features

### authService
```typescript
authService.checkAuth()           // Check if user has valid JWT
authService.login(email, pass)    // Login user
authService.logout()              // Clear authentication
authService.isLoggedIn()          // Get current auth status
```

### Router
```typescript
router.addRoute('/path', Page, true)  // true = protected route
router.navigate('/path')              // Navigate with auth check
```

### Components
All components now:
- Load HTML from templates via `fetch('/src/templates/...')`
- Use async `mount()` methods
- Separate markup from logic

## Testing

1. **Start the app**
   ```bash
   make up
   # or
   docker-compose up
   ```

2. **Test protected routes**
   - Go to http://localhost/profile
   - Should redirect to /login (not authenticated)

3. **Test login**
   - Login with valid credentials
   - Should redirect to home
   - Navbar shows "Logout" button
   - Can now access /profile, /game, /tournament

4. **Test logout**
   - Click "Logout" button
   - Redirects to /login
   - Navbar shows "Login" and "Register"
   - Cannot access protected routes

## Adding New Pages

### 1. Create HTML template
`src/templates/features/newpage/newpage.html`:
```html
<div class="container">
  <h1>New Page</h1>
  <p>Content here</p>
</div>
```

### 2. Create TypeScript component
`src/features/newpage/NewPage.ts`:
```typescript
export class NewPage {
  private container: HTMLElement | null = null;

  async loadTemplate(): Promise<string> {
    const response = await fetch('/src/templates/features/newpage/newpage.html');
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
    if (!this.container) await this.render();
    if (this.container) parent.appendChild(this.container);
  }

  unmount(): void {
    if (this.container) this.container.remove();
  }
}
```

### 3. Register route
In `src/main.ts`:
```typescript
import { NewPage } from './features/newpage/NewPage.js';

router.addRoute('/newpage', NewPage, true); // true if protected
```

## Important Notes

- **Edit source files** in `src/`, not `dist/` (those are auto-generated)
- **TypeScript compiles automatically** when you run `npm run dev`
- **JWT stored in httpOnly cookie** - secure, not accessible via JavaScript
- **Session expires** after 15 minutes (configurable in auth service)
- **All navigation** uses History API - no page reloads

## Troubleshooting

### Templates not loading
- Check nginx is serving `/src/` directory
- Verify template path in component matches actual file location

### Authentication not working
- Check `/auth/login` endpoint is accessible
- Verify JWT is being set in cookie (check browser DevTools)
- Ensure `/auth/jwt_check` endpoint returns 200 for valid JWT

### Protected routes not redirecting
- Verify route is marked as protected in `main.ts`
- Check `authService.checkAuth()` is being called
- Ensure router has correct route configuration

## Support

See full documentation in `/docs/FRONTEND_UPGRADE.md`
