// Profile Listener - DOM logic for profile page
// Handles loading user data, form submission, and logout

import { apiGet, apiPatch } from '../services/api.js';
import { logout } from '../services/auth.js';
import { router } from '../lib/router.js';

interface UserProfile {
    id: number;
    username: string;
    email: string;
    avatar_url: string;
}

/**
 * Initialize profile page listeners
 * Called when profile template is loaded
 */
export function profileListener(): void {
    const profileForm = document.getElementById('profile-form') as HTMLFormElement | null;
    const logoutBtn = document.getElementById('logout-btn');
    const fileInput = document.getElementById('profile-image') as HTMLFormElement | null;

    // Load user data
    if (profileForm) {
        loadProfile();
        // Setup form submission
        profileForm.addEventListener('submit', handleProfileSubmit);
    }

    if (fileInput) {
        fileInput.addEventListener('change', handleImageLocalPreview);
    }

    // Setup logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

function handleImageLocalPreview(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        const img = document.querySelector<HTMLImageElement>('#profile-image-preview');
        const placeholder = document.getElementById('profile-image-placeholder');
        if (!img || !placeholder) return;

        img.src = reader.result as string;
        img.classList.remove('hidden');
        placeholder.classList.add('hidden');
    };
    reader.readAsDataURL(file);
}

function updateProfileImagePreview(avatarUrl: string | null) {
    const img = document.querySelector<HTMLImageElement>('#profile-image-preview');
    const placeholder = document.getElementById('profile-image-placeholder');

    if (!img || !placeholder) return;

    if (avatarUrl) {
        const bust = Date.now();
        img.src = `/avatars/${avatarUrl}?t=${bust}`;
        img.classList.remove('hidden');
        placeholder.classList.add('hidden');
    }
    else {
        img.classList.add('hidden');
        placeholder.classList.remove('hidden');
    }
}

async function loadProfile(): Promise<void> {
    try {
        const response = await apiGet('/users/me');

        if (!response.ok) {
            console.error('Failed to load profile');
            return;
        }

        const user: UserProfile = await response.json();
        console.log("user: ", user)

        // Populate form fields
        const usernameInput = document.querySelector<HTMLInputElement>('input[name=username]');
        const emailInput = document.querySelector<HTMLInputElement>('input[name=email]');
        const profileImage = document.querySelector<HTMLImageElement>('#profile-image-preview');

        if (usernameInput) usernameInput.value = user.username;
        if (emailInput) emailInput.value = user.email;
        console.log("avatar url ", user.avatar_url)

        updateProfileImagePreview(user.avatar_url || null);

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
    const profileImage = formData.get('profile_image') as File;
    const twoFA = formData.get('auth') !== null;

    try {
        // Update profile data (username, email)
        const profileResponse = await apiPatch('/users/me', { username, email, twoFA });

        if (!profileResponse.ok) {
            showMessage('Failed to update profile', 'error');
            return;
        }

        // Upload profile image if one is selected
        if (profileImage && profileImage.size > 0) {
            const imageFormData = new FormData();
            imageFormData.append('image', profileImage);

            const accessToken = sessionStorage.getItem('access_token');

            const imageResponse = await fetch('/users/avatar', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                body: imageFormData,
            });

            if (!imageResponse.ok) {
                showMessage('Profile updated but image upload failed', 'error');
                return;
            }
        }
        await loadProfile();

        showMessage('Profile updated successfully', 'success');
    } catch (error) {
        console.error('Error updating profile:', error);
        showMessage('An error occurred', 'error');
    }
}

async function handleLogout(): Promise<void> {
    await logout();
    router.navigate('/');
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
