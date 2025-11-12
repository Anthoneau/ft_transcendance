// Register page
export class RegisterPage {
    constructor() {
        this.container = this.render();
        this.attachEventListeners();
    }
    render() {
        const page = document.createElement('div');
        page.className = 'min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100';
        const formCard = document.createElement('div');
        formCard.className = 'bg-white p-8 rounded-lg shadow-lg w-full max-w-md';
        const title = document.createElement('h1');
        title.className = 'text-4xl font-bold text-gray-800 mb-2 text-center';
        title.textContent = 'Register';
        const subtitle = document.createElement('p');
        subtitle.className = 'text-gray-600 mb-6 text-center';
        subtitle.textContent = 'Create a new account';
        const form = document.createElement('form');
        form.id = 'register-form';
        form.className = 'space-y-4';
        // Username field
        const usernameGroup = this.createFormGroup('username', 'Username', 'text', 'Enter your username');
        // Email field
        const emailGroup = this.createFormGroup('email', 'Email', 'email', 'Enter your email');
        // Password field
        const passwordGroup = this.createFormGroup('password', 'Password', 'password', 'Enter your password');
        // Submit button
        const submitButton = document.createElement('button');
        submitButton.type = 'submit';
        submitButton.className = 'w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors font-medium';
        submitButton.textContent = 'Register';
        // Message display
        const message = document.createElement('div');
        message.id = 'register-message';
        message.className = 'text-center text-sm mt-4';
        form.append(usernameGroup, emailGroup, passwordGroup, submitButton, message);
        // Login link
        const loginLink = document.createElement('div');
        loginLink.className = 'text-center mt-4 text-sm text-gray-600';
        loginLink.innerHTML = 'Already have an account? <a href="/login" class="text-indigo-600 hover:text-indigo-800 font-medium" data-path="/login">Login</a>';
        formCard.append(title, subtitle, form, loginLink);
        page.appendChild(formCard);
        return page;
    }
    createFormGroup(id, label, type, placeholder) {
        const group = document.createElement('div');
        const labelElement = document.createElement('label');
        labelElement.htmlFor = id;
        labelElement.className = 'block text-sm font-medium text-gray-700 mb-1';
        labelElement.textContent = label;
        const input = document.createElement('input');
        input.type = type;
        input.id = id;
        input.name = id;
        input.required = true;
        input.className = 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500';
        input.placeholder = placeholder;
        group.append(labelElement, input);
        return group;
    }
    attachEventListeners() {
        // Handle form submission
        this.container.addEventListener('submit', async (e) => {
            e.preventDefault();
            const form = e.target;
            const message = this.container.querySelector('#register-message');
            if (!message)
                return;
            message.textContent = 'Creating account...';
            message.className = 'text-center text-sm mt-4 text-gray-600';
            const formData = new FormData(form);
            const data = {
                username: formData.get('username'),
                email: formData.get('email'),
                password: formData.get('password')
            };
            try {
                const response = await fetch('/users/register', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });
                const result = await response.json();
                if (response.ok) {
                    message.className = 'text-center text-sm mt-4 text-green-600 font-medium';
                    message.textContent = '✅ Registration successful!';
                    form.reset();
                }
                else {
                    message.className = 'text-center text-sm mt-4 text-red-600 font-medium';
                    message.textContent = `❌ ${result.message || result.error || 'Registration failed'}`;
                }
            }
            catch (error) {
                message.className = 'text-center text-sm mt-4 text-red-600 font-medium';
                message.textContent = '❌ Network error. Please try again.';
                console.error('Registration error:', error);
            }
        });
        // Handle login link clicks
        this.container.addEventListener('click', (e) => {
            const target = e.target;
            if (target.tagName === 'A' && target.dataset.path) {
                e.preventDefault();
                // Import router dynamically to avoid circular dependencies
                import('../../router.js').then(({ router }) => {
                    router.navigate(target.dataset.path);
                });
            }
        });
    }
    mount(parent) {
        parent.appendChild(this.container);
    }
    unmount() {
        this.container.remove();
    }
}
