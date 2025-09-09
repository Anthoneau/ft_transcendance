// Define interfaces for type safety
interface Todo {
    id: number;
    text: string;
    completed: boolean;
    createdAt: Date;
}

interface User {
    name: string;
    email: string;
    joinDate: Date;
}

// Todo Manager Class
class TodoManager {
    private todos: Todo[] = [];
    private nextId: number = 1;

    constructor(
        private todoListElement: HTMLElement,
        private taskCountElement: HTMLElement
    ) {}

    addTodo(text: string): void {
        if (text.trim() === '') return;

        const newTodo: Todo = {
            id: this.nextId++,
            text: text.trim(),
            completed: false,
            createdAt: new Date()
        };

        this.todos.push(newTodo);
        this.renderTodos();
        this.updateTaskCount();
    }

    toggleTodo(id: number): void {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.renderTodos();
        }
    }

    deleteTodo(id: number): void {
        this.todos = this.todos.filter(t => t.id !== id);
        this.renderTodos();
        this.updateTaskCount();
    }

    private renderTodos(): void {
        this.todoListElement.innerHTML = '';

        this.todos.forEach(todo => {
            const todoElement = document.createElement('div');
            todoElement.className = `flex items-center gap-3 p-3 border border-gray-200 rounded-lg ${
                todo.completed ? 'bg-gray-50' : 'bg-white'
            }`;

            todoElement.innerHTML = `
                <input 
                    type="checkbox" 
                    ${todo.completed ? 'checked' : ''} 
                    class="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    onchange="todoManager.toggleTodo(${todo.id})"
                >
                <span class="flex-1 ${todo.completed ? 'line-through text-gray-500' : 'text-gray-800'}">${todo.text}</span>
                <button 
                    onclick="todoManager.deleteTodo(${todo.id})"
                    class="text-red-500 hover:text-red-700 text-sm px-2 py-1 rounded hover:bg-red-50"
                >
                    Delete
                </button>
            `;

            this.todoListElement.appendChild(todoElement);
        });
    }

    private updateTaskCount(): void {
        this.taskCountElement.textContent = this.todos.length.toString();
    }

    getTodos(): Todo[] {
        return [...this.todos];
    }
}

// User Manager Class
class UserManager {
    private user: User;

    constructor(private userInfoElement: HTMLElement) {
        this.user = {
            name: "John Doe",
            email: "john.doe@example.com",
            joinDate: new Date("2024-01-15")
        };
        this.displayUserInfo();
    }

    private displayUserInfo(): void {
        const formatDate = (date: Date): string => {
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        };

        this.userInfoElement.innerHTML = `
            <div class="space-y-2">
                <p><span class="font-medium">Name:</span> ${this.user.name}</p>
                <p><span class="font-medium">Email:</span> ${this.user.email}</p>
                <p><span class="font-medium">Member since:</span> ${formatDate(this.user.joinDate)}</p>
            </div>
        `;
    }

    getUser(): User {
        return { ...this.user };
    }
}

// Utility functions
const debounce = <T extends (...args: any[]) => any>(
    func: T,
    wait: number
): ((...args: Parameters<T>) => void) => {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(null, args), wait);
    };
};

// Global variables for access from HTML
let todoManager: TodoManager;
let userManager: UserManager;

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements with null checks
    const todoListElement = document.getElementById('todoList');
    const taskCountElement = document.getElementById('taskCount');
    const userInfoElement = document.getElementById('userInfo');
    const todoInput = document.getElementById('todoInput') as HTMLInputElement;
    const addBtn = document.getElementById('addBtn');

    if (!todoListElement || !taskCountElement || !userInfoElement || !todoInput || !addBtn) {
        console.error('Required DOM elements not found');
        return;
    }

    // Initialize managers
    todoManager = new TodoManager(todoListElement, taskCountElement);
    userManager = new UserManager(userInfoElement);

    // Add event listeners
    const addTodoHandler = () => {
        todoManager.addTodo(todoInput.value);
        todoInput.value = '';
    };

    addBtn.addEventListener('click', addTodoHandler);
    
    todoInput.addEventListener('keypress', (e: KeyboardEvent) => {
        if (e.key === 'Enter') {
            addTodoHandler();
        }
    });

    // Add some sample todos
    setTimeout(() => {
        todoManager.addTodo('Learn TypeScript');
        todoManager.addTodo('Build a demo app');
        todoManager.addTodo('Deploy to production');
    }, 100);

    console.log('TypeScript Demo App initialized successfully! 🎉');
});
