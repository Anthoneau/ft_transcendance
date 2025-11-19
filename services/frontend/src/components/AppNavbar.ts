// Navbar Web Component

class AppNavbar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <nav class="bg-white shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex space-x-8 items-center">
              <a data-navigate="/" class="text-gray-700 hover:text-indigo-600 px-3 py-2 text-sm font-medium transition-colors">
                Home
              </a>
              <a data-navigate="/game" class="text-gray-700 hover:text-indigo-600 px-3 py-2 text-sm font-medium transition-colors">
                Game
              </a>
              <a data-navigate="/tournament" class="text-gray-700 hover:text-indigo-600 px-3 py-2 text-sm font-medium transition-colors">
                Tournament
              </a>
              <a data-navigate="/profile" class="text-gray-700 hover:text-indigo-600 px-3 py-2 text-sm font-medium transition-colors">
                Profile
              </a>
              <a data-navigate="/login" class="text-gray-700 hover:text-indigo-600 px-3 py-2 text-sm font-medium transition-colors">
                Login
              </a>
              <a data-navigate="/register" class="text-gray-700 hover:text-indigo-600 px-3 py-2 text-sm font-medium transition-colors">
                Register
              </a>
            </div>
          </div>
        </div>
      </nav>
    `;
  }
}

customElements.define('app-navbar', AppNavbar);
