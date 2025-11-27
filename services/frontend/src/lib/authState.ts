// AuthState - Single source of truth for authentication
// Manages token storage and notifies subscribers of changes

type AuthUser = {
    id: number;
    email: string;
    username?: string;
};

type AuthListener = () => void;

class AuthState {
    private user: AuthUser | null = null;
    private listeners: Set<AuthListener> = new Set();

    // --- Token Management (using sessionStorage like Quentin's implementation) ---

    getAccessToken(): string | null {
        return sessionStorage.getItem('access_token');
    }

    setAccessToken(token: string): void {
        sessionStorage.setItem('access_token', token);
    }

    clearAccessToken(): void {
        sessionStorage.removeItem('access_token');
    }

    // --- User Management ---

    getUser(): AuthUser | null {
        return this.user;
    }

    setUser(user: AuthUser): void {
        this.user = user;
        this.notifyListeners();
    }

    // --- Auth State ---

    setAuth(token: string, user: AuthUser): void {
        this.setAccessToken(token);
        this.user = user;
        this.notifyListeners();
    }

    clearAuth(): void {
        this.clearAccessToken();
        this.user = null;
        this.notifyListeners();
    }

    isAuthenticated(): boolean {
        return this.getAccessToken() !== null;
    }

    // --- Subscriptions (for Navbar, etc.) ---

    subscribe(callback: AuthListener): () => void {
        this.listeners.add(callback);
        // Return unsubscribe function
        return () => this.listeners.delete(callback);
    }

    private notifyListeners(): void {
        this.listeners.forEach(callback => callback());
    }
}

// Export singleton instance
export const authState = new AuthState();
