// Login Listener - DOM logic for login page
// Handles both login and register form submissions, error display, and 2FA popup

import { login, verify2FA, resend2FACode, register } from '../services/auth.js';
import { router } from '../lib/router.js';

// Helper to manage pending 2FA email in sessionStorage
const PENDING_EMAIL_KEY = 'pending2FAEmail';

function getPendingEmail(): string {
    return sessionStorage.getItem(PENDING_EMAIL_KEY) || '';
}

function setPendingEmail(email: string): void {
    sessionStorage.setItem(PENDING_EMAIL_KEY, email);
}

function clearPendingEmail(): void {
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
}

/**
 * Initialize login and register form listeners
 * Called when login template is loaded
 */
export function loginListener(): void {
    const loginForm = document.getElementById('loginForm') as HTMLFormElement | null;
    const registerForm = document.getElementById('registerForm') as HTMLFormElement | null;

    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterSubmit);
    }

    // Setup 2FA popup listeners
    setupVerificationPopup();
    setupCancelButton();
    setupResendButton();

    // Check if there's a pending 2FA (e.g., page was refreshed)
    if (getPendingEmail()) {
        show2FAPopup();
    }
}

// --- Login Form ---

async function handleLoginSubmit(e: Event): Promise<void> {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    // Store email for potential 2FA
    setPendingEmail(email);

    const result = await login(email, password);

    if (!result.success) {
        clearPendingEmail();
        showError(result.error || 'Login failed');
        return;
    }

    if (result.twoFaRequired) {
        show2FAPopup();
    } else {
        // Success! Clear pending and navigate
        clearPendingEmail();
        const redirect = sessionStorage.getItem('redirectAfterLogin') || '/';
        sessionStorage.removeItem('redirectAfterLogin');
        router.navigate(redirect);
    }
}

// --- Register Form ---

async function handleRegisterSubmit(e: Event): Promise<void> {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    const username = formData.get('username') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('password_confirm') as string;

    // Validate passwords match
    if (password !== confirmPassword) {
        showRegisterError('Passwords do not match');
        return;
    }

    // Validate password strength
    if (password.length < 6) {
        showRegisterError('Password must be at least 6 characters');
        return;
    }

    const result = await register(username, email, password);

    if (!result.success) {
        showRegisterError(result.error || 'Registration failed');
        return;
    }

    // Success! Show success message and clear form
    console.log('Registration successful');
    showRegisterSuccess('Account created successfully! Please login.');
    form.reset();
}

// --- 2FA Popup ---

function show2FAPopup(): void {
    const popup = document.getElementById('emailVerificationPopup');
    if (popup) {
        popup.classList.remove('hidden');
        popup.classList.add('flex');
    }
}

function hide2FAPopup(): void {
    const popup = document.getElementById('emailVerificationPopup');
    if (popup) {
        popup.classList.remove('flex');
        popup.classList.add('hidden');
    }

    // Clear the verification input
    const input = document.getElementById('verification-code') as HTMLInputElement;
    if (input) input.value = '';

    // Hide any error message
    const errorDiv = document.getElementById('verification_message');
    if (errorDiv) errorDiv.classList.add('hidden');
}

function setupVerificationPopup(): void {
    const verificationForm = document.getElementById('verificationForm') as HTMLFormElement | null;
    if (!verificationForm) return;

    verificationForm.addEventListener('submit', async (e: Event) => {
        e.preventDefault();

        const formData = new FormData(verificationForm);
        const code = formData.get('verification_code') as string;
        const email = getPendingEmail();

        if (!email) {
            showVerificationError('Session expired. Please login again.');
            hide2FAPopup();
            return;
        }

        const result = await verify2FA(email, code);

        if (!result.success) {
            showVerificationError(result.error || 'Verification failed');
            return;
        }

        // Success! Clear pending, hide popup and navigate
        clearPendingEmail();
        hide2FAPopup();
        const redirect = sessionStorage.getItem('redirectAfterLogin') || '/';
        sessionStorage.removeItem('redirectAfterLogin');
        router.navigate(redirect);
    });
}

function setupCancelButton(): void {
    const cancelBtn = document.getElementById('cancelVerification');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            hide2FAPopup();
            clearPendingEmail();
        });
    }
}

function setupResendButton(): void {
    const resendBtn = document.getElementById('resendCode');
    if (!resendBtn) return;

    resendBtn.addEventListener('click', async () => {
        const email = getPendingEmail();
        if (!email) return;

        const result = await resend2FACode(email);

        if (!result.success) {
            showVerificationError(result.error || 'Failed to resend code');
        }
    });
}

// --- Error Display ---

function showError(message: string): void {
    const errorDiv = document.getElementById('login_message_display');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
        errorDiv.classList.remove('text-green-500');
        errorDiv.classList.add('text-red-500');
    }
}

function showRegisterError(message: string): void {
    const errorDiv = document.getElementById('register_message_display');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
        errorDiv.classList.remove('text-green-500');
        errorDiv.classList.add('text-red-500');
    }
}

function showRegisterSuccess(message: string): void {
    const errorDiv = document.getElementById('register_message_display');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
        errorDiv.classList.remove('text-red-500');
        errorDiv.classList.add('text-green-500');
    }
}

function showVerificationError(message: string): void {
    const errorDiv = document.getElementById('verification_message');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
    }
}
