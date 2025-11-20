# Frontend Architecture Guide - Transcendence Project

## Table of Contents
1. [JavaScript Objects Theory](#javascript-objects-theory)
2. [Object-Oriented Programming in TypeScript](#object-oriented-programming-in-typescript)
3. [Project Architecture Overview](#project-architecture-overview)
4. [Code Explanation by File](#code-explanation-by-file)
5. [Component Pattern](#component-pattern)
6. [Routing System](#routing-system)

---

## JavaScript Objects Theory

### What is an Object?

In JavaScript, **almost everything is an object**. An object is a collection of properties, where each property is a key-value pair.

```javascript
// Simple object literal
const person = {
  name: "Alice",
  age: 30,
  greet: function() {
    console.log("Hello!");
  }
};

// Accessing properties
person.name;        // "Alice"
person["age"];      // 30
person.greet();     // Calls the function
```

### Creating Objects - Different Ways

#### 1. Object Literal (Simple)
```javascript
const car = {
  brand: "Toyota",
  model: "Corolla"
};
```

#### 2. Constructor Function (Old School)
```javascript
function Person(name, age) {
  this.name = name;
  this.age = age;
  this.greet = function() {
    console.log("Hello, I'm " + this.name);
  };
}

const alice = new Person("Alice", 30);
alice.greet(); // "Hello, I'm Alice"
```

#### 3. ES6 Classes (Modern)
```javascript
class Person {
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }
  
  greet() {
    console.log(`Hello, I'm ${this.name}`);
  }
}

const bob = new Person("Bob", 25);
bob.greet(); // "Hello, I'm Bob"
```

### The `this` Keyword

`this` refers to the current object instance. It's the object that "owns" the code being executed.

```javascript
class Counter {
  constructor() {
    this.count = 0;  // 'this' refers to the instance
  }
  
  increment() {
    this.count++;    // 'this' accesses the instance's property
  }
}

const myCounter = new Counter();
myCounter.increment();
console.log(myCounter.count); // 1
```

---

## Object-Oriented Programming in TypeScript

TypeScript adds **types** to JavaScript, making code more reliable and easier to understand.

### Classes in TypeScript

```typescript
class Animal {
  // Properties with types
  name: string;
  age: number;
  
  // Constructor - runs when creating a new instance
  constructor(name: string, age: number) {
    this.name = name;
    this.age = age;
  }
  
  // Method
  makeSound(): void {
    console.log("Some sound");
  }
}

// Creating an instance
const dog = new Animal("Buddy", 5);
```

### Access Modifiers

TypeScript has three access modifiers that control property/method visibility:

- **`public`** - Accessible from anywhere (default)
- **`private`** - Only accessible within the class
- **`protected`** - Accessible within class and subclasses

```typescript
class BankAccount {
  public accountNumber: string;     // Anyone can access
  private balance: number;          // Only this class can access
  protected owner: string;          // This class and subclasses
  
  constructor(accountNumber: string, owner: string) {
    this.accountNumber = accountNumber;
    this.owner = owner;
    this.balance = 0;
  }
  
  // Public method to safely access private property
  getBalance(): number {
    return this.balance;
  }
  
  deposit(amount: number): void {
    this.balance += amount;
  }
}

const account = new BankAccount("123456", "Alice");
account.deposit(100);
console.log(account.getBalance()); // 100
// account.balance; // ❌ Error! Private property
```

### Interfaces and Types

**Interfaces** define the shape/structure of an object:

```typescript
interface Page {
  mount: (parent: HTMLElement) => void;
  unmount: () => void;
}

// Any class implementing this interface must have these methods
class HomePage implements Page {
  mount(parent: HTMLElement): void {
    // Implementation
  }
  
  unmount(): void {
    // Implementation
  }
}
```

**Type aliases** create custom types:

```typescript
type PageClass = { new(): Page };  // Type for a class constructor

type JsonValue = string | number | boolean | null;  // Union type
```

---

## Project Architecture Overview

Your frontend application follows a **component-based architecture** with:

1. **Router** - Handles navigation between pages
2. **Components** - Reusable UI elements (like Navbar)
3. **Pages** - Different views/screens (Home, Login, Game, etc.)
4. **Single Page Application (SPA)** - No page reloads, all routing happens in JavaScript

### Project Structure

```
services/frontend/
├── src/
│   ├── main.ts              # Entry point - starts the app
│   ├── router.ts            # Routing logic
│   ├── index.ts             # Form handling utilities
│   ├── components/
│   │   └── Navbar.ts        # Navigation bar component
│   └── features/
│       ├── home/
│       │   └── HomePage.ts
│       ├── auth/
│       │   ├── LoginPage.ts
│       │   └── RegisterPage.ts
│       ├── game/
│       │   └── GamePage.ts
│       ├── profile/
│       │   └── ProfilePage.ts
│       └── tournament/
│           └── TournamentPage.ts
├── index.html               # HTML entry point
├── package.json             # Dependencies
└── tsconfig.json           # TypeScript configuration
```

---

## Code Explanation by File

### 1. `main.ts` - Application Entry Point

This file **bootstraps** (starts) the entire application.

```typescript
// Import the router and all page classes
import { router } from './router.js';
import { Navbar } from './components/Navbar.js';
import { HomePage } from './features/home/HomePage.js';
// ... other imports

// Mount navbar
const app = document.getElementById('app');
if (app) {
  // Create a new Navbar instance
  const navbar = new Navbar();
  navbar.mount(app);  // Add navbar to the DOM
  
  // Create container for pages
  const pageContainer = document.createElement('div');
  pageContainer.id = 'page-container';
  app.appendChild(pageContainer);
}

// Setup routes - map URLs to Page classes
router.addRoute('/', HomePage);           // Home page at "/"
router.addRoute('/login', LoginPage);     // Login at "/login"
router.addRoute('/register', RegisterPage);
router.addRoute('/profile', ProfilePage);
router.addRoute('/game', GamePage);
router.addRoute('/tournament', TournamentPage);

// Start the application
router.start();  // Begin listening for navigation
```

**What happens here:**
1. Get the `#app` div from HTML
2. Create and mount the Navbar (navigation bar)
3. Create a container where pages will be displayed
4. Register all routes (URL → Page mappings)
5. Start the router

---

### 2. `router.ts` - Client-Side Routing

This implements a **Single Page Application (SPA)** router using the browser's History API.

```typescript
// Type definition: A PageClass is a constructor that returns a Page
type PageClass = { new(): Page };

// Interface: What every Page must implement
interface Page {
  mount: (parent: HTMLElement) => void;  // Show the page
  unmount: () => void;                   // Hide/cleanup the page
}

class Router {
  // Map of URL paths to Page classes
  private routes = new Map<string, PageClass>();
  
  // Currently displayed page instance
  private currentPage: Page | null = null;
  
  // Register a route
  addRoute(path: string, Page: PageClass): void {
    this.routes.set(path, Page);  // Store in the Map
  }
  
  // Navigate to a new page
  async navigate(path: string): Promise<void> {
    // Update browser URL without reloading
    window.history.pushState({}, '', path);
    await this.render();  // Render the new page
  }
  
  // Render the current page based on URL
  private async render(): Promise<void> {
    const path = window.location.pathname;  // Get current URL path
    const PageClass = this.routes.get(path); // Find matching Page class
    
    if (!PageClass) {
      console.error('Route not found:', path);
      return;
    }
    
    // Cleanup old page
    if (this.currentPage?.unmount) {
      this.currentPage.unmount();  // Remove old page
    }
    
    // Render new page
    const pageContainer = document.getElementById('page-container');
    if (!pageContainer) {
      console.error('Page container not found');
      return;
    }
    
    pageContainer.innerHTML = '';           // Clear container
    this.currentPage = new PageClass();     // Create new page instance
    this.currentPage.mount(pageContainer);  // Add to DOM
  }
  
  // Start the router
  start(): void {
    // Listen for back/forward browser buttons
    window.addEventListener('popstate', () => this.render());
    
    // Render the initial page
    this.render();
  }
}

// Export a single router instance (Singleton pattern)
export const router = new Router();
```

**Key concepts:**
- **Map** - Data structure that stores key-value pairs (URL → Page)
- **History API** - `pushState()` changes URL without reloading the page
- **Singleton** - Only one router instance exists for the whole app
- **Lifecycle** - Pages are unmounted before mounting new ones

---

### 3. `Navbar.ts` - Navigation Component

The Navbar is a **component** - a reusable UI element.

```typescript
import { router } from '../router.js';

export class Navbar {
  // Private property: stores the HTML element
  private container: HTMLElement;
  
  // Constructor: runs when "new Navbar()" is called
  constructor() {
    this.container = this.render();      // Create the HTML
    this.attachEventListeners();         // Add click handlers
  }
  
  // Private method: creates the HTML structure
  private render(): HTMLElement {
    const nav = document.createElement('nav');
    nav.className = 'bg-white shadow-md';  // Tailwind CSS classes
    
    const navContainer = document.createElement('div');
    navContainer.className = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';
    
    const navContent = document.createElement('div');
    navContent.className = 'flex justify-between h-16';
    
    const navLinks = document.createElement('div');
    navLinks.className = 'flex space-x-8 items-center';
    
    // Array of link objects
    const links = [
      { path: '/', label: 'Home' },
      { path: '/game', label: 'Game' },
      { path: '/tournament', label: 'Tournament' },
      { path: '/profile', label: 'Profile' },
      { path: '/login', label: 'Login' },
      { path: '/register', label: 'Register' }
    ];
    
    // Create a link element for each item
    links.forEach(link => {
      const anchor = document.createElement('a');
      anchor.href = link.path;
      anchor.textContent = link.label;
      anchor.className = 'text-gray-700 hover:text-indigo-600 px-3 py-2 text-sm font-medium transition-colors';
      anchor.dataset.path = link.path;  // Store path in data attribute
      navLinks.appendChild(anchor);
    });
    
    // Build the structure
    navContent.appendChild(navLinks);
    navContainer.appendChild(navContent);
    nav.appendChild(navContainer);
    
    return nav;  // Return the complete nav element
  }
  
  // Private method: handle clicks
  private attachEventListeners(): void {
    // Event delegation: listen on parent, check if click was on a link
    this.container.addEventListener('click', (e: Event) => {
      const target = e.target as HTMLElement;
      
      // If clicked element is a link with data-path
      if (target.tagName === 'A' && target.dataset.path) {
        e.preventDefault();  // Don't follow the link normally
        router.navigate(target.dataset.path);  // Use our router instead
      }
    });
  }
  
  // Public method: add to DOM
  mount(parent: HTMLElement): void {
    parent.appendChild(this.container);
  }
  
  // Public method: remove from DOM
  unmount(): void {
    this.container.remove();
  }
}
```

**Key concepts:**
- **Event Delegation** - Listen on parent instead of each link (more efficient)
- **Data Attributes** - `dataset.path` stores custom data on HTML elements
- **Prevent Default** - `e.preventDefault()` stops normal link behavior
- **Render Method** - Generates HTML programmatically (no templates)

---

### 4. Page Components (HomePage, LoginPage, etc.)

All pages follow the **same pattern**. Let's examine `HomePage.ts`:

```typescript
export class HomePage {
  // Stores the page's HTML element
  private container: HTMLElement;
  
  // Constructor: called when "new HomePage()" is executed
  constructor() {
    this.container = this.render();  // Create the HTML
  }
  
  // Private method: builds the page HTML
  private render(): HTMLElement {
    // Create main container
    const page = document.createElement('div');
    page.className = 'min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100';
    
    // Content wrapper
    const content = document.createElement('div');
    content.className = 'text-center';
    
    // Title
    const title = document.createElement('h1');
    title.className = 'text-6xl font-bold text-gray-800 mb-4';
    title.textContent = 'Transcendence';
    
    // Subtitle
    const subtitle = document.createElement('p');
    subtitle.className = 'text-xl text-gray-600 mb-8';
    subtitle.textContent = 'A modern Pong game';
    
    // Status badge
    const status = document.createElement('div');
    status.className = 'inline-block px-6 py-3 bg-green-100 text-green-800 rounded-lg font-medium';
    status.textContent = '✅ Frontend architecture ready!';
    
    // Assemble the structure
    content.append(title, subtitle, status);
    page.appendChild(content);
    
    return page;
  }
  
  // Public method: add page to the DOM
  mount(parent: HTMLElement): void {
    parent.appendChild(this.container);
  }
  
  // Public method: remove page from the DOM
  unmount(): void {
    this.container.remove();
  }
}
```

**Pattern explanation:**
- Each page is a **class**
- Constructor creates the HTML on instantiation
- `render()` builds the HTML structure
- `mount()` adds it to the page
- `unmount()` removes it

**All pages** (LoginPage, RegisterPage, GamePage, ProfilePage, TournamentPage) follow this exact same pattern, just with different content.

---

### 5. `index.ts` - Form Handling Utility

This file provides form submission handling with API calls.

```typescript
// Type definitions for JSON data
type JsonValue = string | number | boolean | null | JsonObject | JsonArray;
interface JsonObject { [k: string]: JsonValue }
interface JsonArray extends Array<JsonValue> {}

// API response structure
interface ApiResponse {
  error?: string;
  message?: string;
  ok?: boolean;
  [k: string]: unknown;  // Allow other properties
}

// Generic form handler function
function handleForm(formId: string, msgId: string): void {
  // Get the form and message elements
  const form = document.getElementById(formId) as HTMLFormElement | null;
  const msg = document.getElementById(msgId) as HTMLElement | null;
  if (!form || !msg) return;  // Exit if not found
  
  // Listen for form submission
  form.addEventListener('submit', async (e: Event) => {
    e.preventDefault();  // Don't submit normally
    msg.textContent = 'Loading...';
    msg.style.color = '';
    
    // Get form attributes
    const action = form.getAttribute('action') || '';  // API endpoint
    const method = (form.getAttribute('method') || 'POST').toUpperCase();
    
    // Convert FormData to JSON object
    const formData = new FormData(form);
    const body: Record<string, string> = {};
    formData.forEach((v, k) => { body[k] = String(v); });
    
    try {
      // Make API request
      const res = await fetch(action, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      // Parse JSON response
      let data: ApiResponse | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;  // Response wasn't JSON
      }
      
      // Handle errors
      if (!res.ok) {
        msg.style.color = 'red';
        msg.textContent = data?.message || `Error ${res.status}`;
        return;
      }
      
      // Handle success
      msg.style.color = 'green';
      if (data?.message) {
        msg.textContent = data.message;
      } else if (data?.ok) {
        msg.textContent = 'Success';
      } else {
        msg.textContent = 'Done';
      }
    } catch (err) {
      // Network error
      msg.style.color = 'red';
      msg.textContent = 'Network error';
    }
  });
}

// Setup handlers for login and register forms
handleForm('register-form', 'register-msg');
handleForm('login-form', 'login-msg');
```

**Key concepts:**
- **async/await** - Modern way to handle asynchronous operations
- **fetch API** - Makes HTTP requests
- **FormData** - Extracts data from form fields
- **Error handling** - try/catch for network errors
- **Optional chaining** - `data?.message` safely accesses properties that might not exist

---

## Component Pattern

The project uses a **component pattern** where each UI piece is an independent class:

### Component Lifecycle

```
1. Constructor     → Create instance, build HTML
2. mount()         → Add to the DOM (show it)
3. [User interaction, state changes...]
4. unmount()       → Remove from DOM (cleanup)
```

### Why This Pattern?

**Benefits:**
- ✅ **Reusability** - Components can be used multiple times
- ✅ **Encapsulation** - Internal logic is hidden (private properties/methods)
- ✅ **Maintainability** - Each component is self-contained
- ✅ **Testability** - Components can be tested in isolation

**Example:**
```typescript
// Create multiple instances of the same component
const navbar1 = new Navbar();
const navbar2 = new Navbar();  // Completely independent

// Mount them in different places
navbar1.mount(header);
navbar2.mount(sidebar);
```

---

## Routing System

### How It Works

1. User clicks a link in Navbar
2. Event handler prevents default navigation
3. Router's `navigate()` is called
4. URL changes via History API (no page reload)
5. Router unmounts current page
6. Router creates and mounts new page instance

### Flow Diagram

```
User clicks "/game" link
         ↓
Navbar catches click event
         ↓
router.navigate('/game')
         ↓
Update browser URL
         ↓
Unmount current page (e.g., HomePage)
         ↓
Create new GamePage instance
         ↓
Mount GamePage to page-container
         ↓
User sees Game page
```

### Why Client-Side Routing?

**Traditional Multi-Page App:**
- Click link → Server request → Full page reload → New HTML
- ❌ Slow, flashing screen, loses JavaScript state

**Single Page App (SPA):**
- Click link → JavaScript changes content → No reload
- ✅ Fast, smooth transitions, keeps state

---

## TypeScript Configuration

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",           // Compile to modern JavaScript
    "module": "ES2020",           // Use ES modules (import/export)
    "lib": ["ES2020", "DOM"],     // Include browser APIs
    "outDir": "./dist",           // Output compiled JS here
    "rootDir": "./src",           // Source files location
    "strict": true,               // Enable all strict checks
    "moduleResolution": "bundler" // How to resolve imports
  },
  "include": ["src/**/*"]         // Compile all files in src/
}
```

**What TypeScript does:**
- Checks types at compile time (catches errors early)
- Provides autocomplete and IntelliSense
- Compiles to JavaScript (browsers don't run TypeScript directly)

---

## Key Concepts Summary

### 1. Classes and Instances

```typescript
class Car {
  brand: string;
  
  constructor(brand: string) {
    this.brand = brand;
  }
  
  drive() {
    console.log(`${this.brand} is driving`);
  }
}

// Create instances
const car1 = new Car("Toyota");  // Instance 1
const car2 = new Car("Honda");   // Instance 2

car1.drive();  // "Toyota is driving"
car2.drive();  // "Honda is driving"
```

### 2. Encapsulation (Private/Public)

```typescript
class BankAccount {
  private balance: number = 0;  // Can't access from outside
  
  public deposit(amount: number) {  // Can call from outside
    this.balance += amount;
  }
  
  public getBalance() {
    return this.balance;
  }
}

const account = new BankAccount();
account.deposit(100);
console.log(account.getBalance());  // 100
// account.balance = 9999;  // ❌ Error! Private property
```

### 3. Interfaces (Contracts)

```typescript
interface Drivable {
  drive(): void;
  stop(): void;
}

// Any class implementing Drivable MUST have these methods
class Car implements Drivable {
  drive() { console.log("Driving"); }
  stop() { console.log("Stopping"); }
}
```

### 4. The DOM (Document Object Model)

The DOM is JavaScript's representation of the HTML page:

```typescript
// Create element
const div = document.createElement('div');

// Set attributes
div.className = 'my-class';
div.textContent = 'Hello World';

// Add to page
document.body.appendChild(div);

// Remove from page
div.remove();
```

---

## Best Practices in This Codebase

1. **Single Responsibility** - Each class has one job (Navbar shows navigation, Router handles routing, etc.)

2. **DRY (Don't Repeat Yourself)** - All pages use the same pattern

3. **Encapsulation** - Private methods (`render()`) vs public API (`mount()`, `unmount()`)

4. **Type Safety** - TypeScript catches errors before runtime

5. **Event Delegation** - Navbar listens on parent instead of each link

6. **Separation of Concerns** - Routing logic separate from page rendering

---

## Next Steps for Development

To add new features:

### Add a New Page

```typescript
// 1. Create the page class
export class NewPage {
  private container: HTMLElement;
  
  constructor() {
    this.container = this.render();
  }
  
  private render(): HTMLElement {
    const page = document.createElement('div');
    // ... build your HTML
    return page;
  }
  
  mount(parent: HTMLElement): void {
    parent.appendChild(this.container);
  }
  
  unmount(): void {
    this.container.remove();
  }
}

// 2. Register in main.ts
import { NewPage } from './features/NewPage.js';
router.addRoute('/new-path', NewPage);

// 3. Add link to Navbar
{ path: '/new-path', label: 'New Page' }
```

### Add State Management

```typescript
class GamePage {
  private container: HTMLElement;
  private score: number = 0;  // Component state
  
  private incrementScore() {
    this.score++;
    this.updateDisplay();  // Re-render when state changes
  }
  
  private updateDisplay() {
    // Update the DOM based on new state
  }
}
```

### Add API Calls

```typescript
class ProfilePage {
  private async loadProfile() {
    const response = await fetch('/api/profile');
    const data = await response.json();
    this.renderProfile(data);
  }
}
```

---

## Conclusion

This frontend architecture is:
- **Object-Oriented** - Uses classes and encapsulation
- **Type-Safe** - TypeScript prevents many errors
- **Component-Based** - Reusable, independent pieces
- **Single Page App** - Fast, smooth navigation
- **Scalable** - Easy to add new pages and features

Each page is a **class** with the same interface (`mount`, `unmount`), making the codebase consistent and predictable. The router manages navigation without page reloads, and components handle their own rendering and cleanup.
