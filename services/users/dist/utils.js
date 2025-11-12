"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
const bcrypt = __importStar(require("bcrypt"));
const saltRounds = 10; // The cost factor (higher is slower and more secure)
const SALT_ROUNDS = 10;
async function hashPassword(password) {
    if (!password) {
        throw new Error("Password cannot be empty.");
    }
    try {
        // bcrypt.hash handles salt generation and hashing in one call
        const hash = await bcrypt.hash(password, SALT_ROUNDS);
        return hash;
    }
    catch (error) {
        console.error("Bcrypt hashing failed:", error);
        throw new Error("Failed to secure the password.");
    }
}
async function verifyPassword(password, hash) {
    if (!password || !hash) {
        // Handle cases where input or stored hash is missing
        return false;
    }
    try {
        // bcrypt.compare safely extracts the salt from the hash and performs the check
        const match = await bcrypt.compare(password, hash);
        return match;
    }
    catch (error) {
        // Log error but treat verification as failed for security
        console.error("Bcrypt verification failed:", error);
        return false;
    }
}
// Example usage:
// hashPasswordBcrypt('myStrongPassword123').then(hashed => console.log(hashed));
