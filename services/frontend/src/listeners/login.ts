// Login Listener - DOM logic for login page
// Handles form submission, error display, and 2FA popup

import { login, verify2FA, resend2FACode } from '../services/auth.js';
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
 * Initialize login form listeners
 * Called when login template is loaded
 */
export function loginListener(): void {
    const loginForm = document.getElementById('loginForm') as HTMLFormElement | null;
    if (!loginForm) return;

    loginForm.addEventListener('submit', handleLoginSubmit);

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
    const errorDiv = document.getElementById('message_display');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
    }
}

function showVerificationError(message: string): void {
    const errorDiv = document.getElementById('verification_message');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
    }
}
