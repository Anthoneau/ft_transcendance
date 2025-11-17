// Authentication service for JWT token management

interface AuthResult {
  success: boolean;
  data?: any;
  error?: string;
}

class AuthService {
  private isAuthenticated: boolean = false;
  private user: any = null;

  async checkAuth(): Promise<boolean> {
    try {
      const response = await fetch('/auth/jwt_check', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        this.isAuthenticated = true;
        this.user = data.email;
        return true;
      } else {
        this.isAuthenticated = false;
        this.user = null;
        return false;
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      this.isAuthenticated = false;
      this.user = null;
      return false;
    }
  }

  async login(email: string, password: string): Promise<AuthResult> {
    try {
      const response = await fetch('/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const contentType = response.headers.get('content-type');
      let data: any;
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = { message: text };
      }

      if (!response.ok) {
        throw new Error(data.error || data.message || `Login failed with status ${response.status}`);
      }

      this.isAuthenticated = true;
      this.user = email;
      return { success: true, data };
    } catch (error) {
      this.isAuthenticated = false;
      this.user = null;
      return { success: false, error: (error as Error).message };
    }
  }

  logout(): void {
    this.isAuthenticated = false;
    this.user = null;
    
    document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated;
  }

  getUser(): any {
    return this.user;
  }
}

export const authService = new AuthService();
