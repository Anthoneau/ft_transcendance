// Profile Listener - DOM logic for profile page
// Handles loading user data and form submission

import { apiGet, apiPatch } from '../services/api.js';

interface UserProfile {
    id: number;
    username: string;
    email: string;
}

/**
 * Initialize profile page listeners
 * Called when profile template is loaded
 */
export function profileListener(): void {
    const profileForm = document.getElementById('profile-form') as HTMLFormElement | null;
    if (!profileForm) return;

    // Load user data
    loadProfile();

    // Setup form submission
    profileForm.addEventListener('submit', handleProfileSubmit);
}

async function loadProfile(): Promise<void> {
    try {
        const response = await apiGet('/users/me');

        if (!response.ok) {
            console.error('Failed to load profile');
            return;
        }

        const user: UserProfile = await response.json();

        // Populate form fields
        const usernameInput = document.querySelector<HTMLInputElement>('input[name=username]');
        const emailInput = document.querySelector<HTMLInputElement>('input[name=email]');

        if (usernameInput) usernameInput.value = user.username;
        if (emailInput) emailInput.value = user.email;
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

async function handleProfileSubmit(e: Event): Promise<void> {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    const username = formData.get('username') as string;
    const email = formData.get('email') as string;

    try {
        const response = await apiPatch('/users/me', { username, email });

        if (!response.ok) {
            showMessage('Failed to update profile', 'error');
            return;
        }

        showMessage('Profile updated successfully', 'success');
    } catch (error) {
        console.error('Error updating profile:', error);
        showMessage('An error occurred', 'error');
    }
}

function showMessage(message: string, type: 'success' | 'error'): void {
    const messageDiv = document.getElementById('profile-message');
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.className = type === 'error' ? 'text-red-500' : 'text-green-500';
        messageDiv.classList.remove('hidden');

        // Hide after 3 seconds
        setTimeout(() => {
            messageDiv.classList.add('hidden');
        }, 3000);
    }
}
