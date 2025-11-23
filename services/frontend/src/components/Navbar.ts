// Grid-Based Navbar Component
// Uses display: contents to make navbar transparent in grid layout
// Navbar items become direct children of parent grid

class Navbar extends HTMLElement {
    connectedCallback() {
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

      <!-- PROFILE - Spans 4 columns -->
      <a data-navigate="/profile"
         class="nav-link bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-4">
        <span class="font-medium uppercase tracking-wide">PROFILE</span>
      </a>
    `;
        this.updateActiveLink();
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
