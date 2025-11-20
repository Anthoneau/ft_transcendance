// Grid-Based Navbar Component
// Uses display: contents to make navbar transparent in grid layout
// Navbar items become direct children of parent grid

class Navbar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <!-- HOME - Vertical text, 1 column, 2 rows -->
      <a data-navigate="/"
         class="bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex flex-col justify-center items-start row-span-2 cursor-pointer relative">
        <span class="vertical-text-left">HOME</span>
      </a>

      <!-- PLAY - 3 columns -->
      <a data-navigate="/game"
         class="bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-3">
        <span class="font-medium uppercase tracking-wide">PLAY</span>
      </a>

      <!-- TITLE - Spans 6 columns and 2 rows -->
      <div class="bg-white col-span-6 row-span-2 p-5 flex flex-col">
        <span class="title-black-bg inline-block">THE<br>PONG GAME</span>
      </div>

      <!-- HISTORY - 2 columns -->
      <a data-navigate="/history"
         class="bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
        <span class="font-medium uppercase tracking-wide">HISTORY</span>
      </a>

      <!-- LEADERBOARD - 2 columns -->
      <a data-navigate="/leaderboard"
         class="bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
        <span class="font-medium uppercase tracking-wide leading-tight">LEADER-<br>BOARD</span>
      </a>

      <!-- FRIENDS - 2 columns -->
      <a data-navigate="/friends"
         class="bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
        <span class="font-medium uppercase tracking-wide">FRIENDS</span>
      </a>

      <!-- ROW 2 -->

      <!-- TOURNAMENT - 3 columns -->
      <a data-navigate="/tournament"
         class="bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-3">
        <span class="font-medium uppercase tracking-wide leading-tight">TOURNAMENT</span>
      </a>

      <!-- DESIGN - 2 columns -->
      <a data-navigate="/design"
         class="bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-2">
        <span class="font-medium uppercase tracking-wide">DESIGN</span>
      </a>

      <!-- PROFILE - Spans 4 columns -->
      <a data-navigate="/profile"
         class="bg-white hover:bg-black hover:text-white transition-colors duration-200 p-5 flex items-center cursor-pointer col-span-4">
        <span class="font-medium uppercase tracking-wide">PROFILE</span>
      </a>
    `;
  }
}

customElements.define('app-navbar', Navbar);
