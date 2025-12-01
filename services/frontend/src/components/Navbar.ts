// Grid-Based Navbar Component
// Uses display: contents to make navbar transparent in grid layout
// Navbar items become direct children of parent grid
// Subscribes to authState to show login/logout dynamically

import { authState } from '../lib/authState.js';
import { logout } from '../services/auth.js';
import { router } from '../lib/router.js';

class Navbar extends HTMLElement {
    private unsubscribe: (() => void) | null = null;

    connectedCallback() {
        this.render();
        this.updateActiveLink();

        // Subscribe to auth changes
        this.unsubscribe = authState.subscribe(() => {
            this.render();
            this.updateActiveLink();
        });
    }

    disconnectedCallback() {
        // Clean up subscription when element is removed
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    }

    private render() {
        const isLoggedIn = authState.isAuthenticated();

        this.innerHTML = `
      <!-- HOME - Vertical text, 1 column, 2 rows -->
      <a data-navigate="/"
         class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex flex-col justify-end items-center row-span-2 cursor-pointer relative">
        <span class="vertical-text-left font-medium uppercase tracking-wide">HOME</span>
      </a>

      <!-- TOURNAMENT - 3 columns -->
      <a data-navigate="/tournament"
         class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-3">
        <span class="font-medium uppercase tracking-wide leading-tight">TOURNA-<br>MENT</span>
      </a>

      <!-- TITLE - Spans 6 columns and 2 rows -->
      <div class="bg-white col-span-6 row-span-2 p-5 flex flex-col">
        <h1 class="title-black-bg inline-block">BRUTALIST<br>&nbsp&nbspPONG GAME</h1>
      </div>

      <!-- HISTORY - 2 columns -->
      <a data-navigate="/history"
         class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
        <span class="font-medium uppercase tracking-wide">HISTORY</span>
      </a>

      <!-- LEADERBOARD - 2 columns -->
      <a data-navigate="/leaderboard"
         class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
        <span class="font-medium uppercase tracking-wide leading-tight">LEADER-<br>BOARD</span>
      </a>

      <!-- FRIENDS - 2 columns -->
      <a data-navigate="/friends"
         class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
        <span class="font-medium uppercase tracking-wide">FRIENDS</span>
      </a>

      <!-- ROW 2 -->

      <!-- PLAY - 3 columns -->
      <a data-navigate="/game"
         class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-3">
        <span class="font-medium uppercase tracking-wide">PLAY</span>
      </a>

      <!-- DESIGN - 2 columns -->
      <a data-navigate="/design"
         class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
        <span class="font-medium uppercase tracking-wide">DESIGN</span>
      </a>

      <!-- AUTH SECTION - 4 columns (dynamic based on auth state) -->
      ${isLoggedIn ? `
        <!-- PROFILE - 2 columns when logged in -->
        <a data-navigate="/profile"
           class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
          <span class="font-medium uppercase tracking-wide">PROFILE</span>
        </a>
        <!-- LOGOUT - 2 columns when logged in -->
        <button id="logout-btn"
           class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2 text-left">
          <span class="font-medium uppercase tracking-wide">LOGOUT</span>
        </button>
      ` : `
        <!-- LOGIN - 2 columns when logged out -->
        <a data-navigate="/login"
           class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
          <span class="font-medium uppercase tracking-wide">LOGIN</span>
        </a>
        <!-- REGISTER - 2 columns when logged out -->
        <a data-navigate="/register"
           class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
          <span class="font-medium uppercase tracking-wide">REGISTER</span>
        </a>
      `}
    `;

        // Setup logout button listener if logged in
        if (isLoggedIn) {
            const logoutBtn = this.querySelector('#logout-btn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', async () => {
                    await logout();
                    router.navigate('/');
                });
            }
        }
    }

    updateActiveLink() {
        const currentPath = window.location.pathname;
        const links = this.querySelectorAll('.nav-link');

        links.forEach(link => {
            const linkPath = link.getAttribute('data-navigate');
            if (linkPath === currentPath) {
                link.classList.remove('bg-white');
                link.classList.add('bg-black', 'text-white');
            } else {
                link.classList.remove('bg-black', 'text-white');
                link.classList.add('bg-white');
            }
        });
    }
}

customElements.define('app-navbar', Navbar);
