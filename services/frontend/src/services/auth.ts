// Auth Service - All authentication API calls
// No DOM manipulation, only API calls and authState updates

import { authState } from '../lib/authState.js';

const AUTH_API = '/auth';

// --- Types ---

export interface LoginResult {
    success: boolean;
    error?: string;
    twoFaRequired?: boolean;
}

export interface RegisterResult {
    success: boolean;
    error?: string;
}

export interface TwoFAResult {
    success: boolean;
    error?: string;
}

// --- Login ---

export async function login(email: string, password: string): Promise<LoginResult> {
    try {
        const response = await fetch(`${AUTH_API}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include', // Important: sends cookies
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            return { success: false, error: data.error || 'Login failed' };
        }

        const result = await response.json();
        console.log('Login response:', result);

        // Check if 2FA is required
        if (result.twoFa) {
            return { success: true, twoFaRequired: true };
        }

        // Check if we got a token
        if (!result.access_token) {
            console.warn('⚠️ Login succeeded but no access_token received!');
            console.warn('Backend needs to return { access_token: "..." }');
            // Still return success so user sees something, but auth won't work fully
            return { success: true, twoFaRequired: false };
        }

        // No 2FA, save token and user
        authState.setAuth(result.access_token, {
            id: result.id,
            email: email,
        });

        return { success: true, twoFaRequired: false };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: 'Network or server error' };
    }
}

// --- 2FA Verification ---

export async function verify2FA(email: string, code: string): Promise<TwoFAResult> {
    try {
        const response = await fetch(`${AUTH_API}/verify-2fa`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email, code }),
        });

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            return { success: false, error: data.error || 'Verification failed' };
        }

        const result = await response.json();

        // Save token after successful 2FA
        if (result.access_token) {
            authState.setAuth(result.access_token, {
                id: result.id,
                email: email,
            });
        }

        return { success: true };
    } catch (error) {
        console.error('2FA verification error:', error);
        return { success: false, error: 'Network or server error' };
    }
}

// --- Resend 2FA Code ---

export async function resend2FACode(email: string): Promise<{ success: boolean; error?: string }> {
    try {
        const response = await fetch(`${AUTH_API}/send-email-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            return { success: false, error: data.error || 'Failed to resend code' };
        }

        return { success: true };
    } catch (error) {
        console.error('Resend code error:', error);
        return { success: false, error: 'Network or server error' };
    }
}

// --- Logout ---

export async function logout(): Promise<void> {
    try {
        await fetch(`${AUTH_API}/logout`, {
            method: 'POST',
            credentials: 'include',
        });
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        // Always clear local state, even if API call fails
        authState.clearAuth();
    }
}

// --- Token Refresh ---

export async function refreshSession(): Promise<boolean> {
    try {
        const response = await fetch(`${AUTH_API}/refresh`, {
            method: 'POST',
            credentials: 'include',
        });

        if (!response.ok) {
            console.log('Refresh token invalid or expired');
            return false;
        }

        const result = await response.json();
        authState.setAccessToken(result.accessToken);
        return true;
    } catch (error) {
        console.error('Refresh error:', error);
        return false;
    }
}

// --- Token Validation ---

export async function checkToken(): Promise<boolean> {
    const token = authState.getAccessToken();

    // No token? Try to refresh
    if (!token) {
        console.log('No access token, trying refresh...');
        return await refreshSession();
    }

    // Validate current token
    try {
        const response = await fetch(`${AUTH_API}/jwt_check`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });

        if (response.ok) {
            return true;
        }

        // Token invalid, try refresh
        console.log('Token invalid, trying refresh...');
        return await refreshSession();
    } catch (error) {
        console.error('Token check error:', error);
        return false;
    }
}

// --- Register ---

export async function register(
    username: string,
    email: string,
    password: string
): Promise<RegisterResult> {
    try {
        console.log('Registering user:', { username, email });

        const response = await fetch('/users/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password }),
        });

        console.log('Register response status:', response.status);

        const data = await response.json().catch(() => ({}));
        console.log('Register response data:', data);

        if (!response.ok) {
            return { success: false, error: data.error || 'Registration failed' };
        }

        return { success: true };
    } catch (error) {
        console.error('Register error:', error);
        return { success: false, error: 'Network or server error' };
    }
}
