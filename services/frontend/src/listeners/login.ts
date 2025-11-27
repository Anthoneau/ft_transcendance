// Login Listener - DOM logic for login page
// Handles form submission, error display, and 2FA popup

import { login, verify2FA, resend2FACode } from '../services/auth.js';
import { router } from '../lib/router.js';

// Store email for 2FA flow
let pendingEmail: string = '';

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
}

// --- Login Form ---

async function handleLoginSubmit(e: Event): Promise<void> {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    // Store email for potential 2FA
    pendingEmail = email;

    const result = await login(email, password);

    if (!result.success) {
        showError(result.error || 'Login failed');
        return;
    }

    if (result.twoFaRequired) {
        show2FAPopup();
    } else {
        // Success! Navigate to home or saved redirect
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

        const result = await verify2FA(pendingEmail, code);

        if (!result.success) {
            showVerificationError(result.error || 'Verification failed');
            return;
        }

        // Success! Hide popup and navigate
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
            pendingEmail = '';
        });
    }
}

function setupResendButton(): void {
    const resendBtn = document.getElementById('resendCode');
    if (!resendBtn) return;

    resendBtn.addEventListener('click', async () => {
        if (!pendingEmail) return;

        const result = await resend2FACode(pendingEmail);

        if (result.success) {
            // Could show a success message here
            console.log('Code resent successfully');
        } else {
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
