const bcrypt = require('bcrypt');
const saltRounds = 10; // The cost factor (higher is slower and more secure)

const SALT_ROUNDS: number = 10;

export async function hashPassword(password: string): Promise<string> {
    if (!password) {
        throw new Error("Password cannot be empty.");
    }
    try {
        // bcrypt.hash handles salt generation and hashing in one call
        const hash: string = await bcrypt.hash(password, SALT_ROUNDS);
        return hash;
    } catch (error) {
        console.error("Bcrypt hashing failed:", error);
        throw new Error("Failed to secure the password.");
    }
}

export async function verifyPassword(password: string | undefined, hash: string): Promise<boolean> {
    if (!password || !hash) {
        // Handle cases where input or stored hash is missing
        return false;
    }
    try {
        // bcrypt.compare safely extracts the salt from the hash and performs the check
        const match: boolean = await bcrypt.compare(password, hash);
        return match;
    } catch (error) {
        // Log error but treat verification as failed for security
        console.error("Bcrypt verification failed:", error);
        return false;
    }
}
// Example usage:
// hashPasswordBcrypt('myStrongPassword123').then(hashed => console.log(hashed));