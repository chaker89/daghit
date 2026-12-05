import { checkPassword, hashPassword, issueToken, type AuthConfig } from '../auth.js';
import type { User } from '../models/user.js';
import { storage } from '../database/storage-provider.js';

const dummyHash = hashPassword('nonexistent-account-password');

export const createAuthService = (config: AuthConfig) => {
    const signUp = async (input: { email: string; name: string; password: string }) => {
        if (await storage.getUserByEmail(input.email)) {
            return undefined;
        }

        const passwordHash = await hashPassword(input.password);
        const user = await storage.createUser({
            email: input.email,
            name: input.name,
            phone: '',
        }, passwordHash);
        if (!user) {
            return undefined;
        }
        return createSession(user);
    };

    const signIn = async (input: { email: string; password: string }) => {
        const user = await storage.getUserByEmail(input.email);
        const passwordHash = user ? await storage.getPasswordHash(user.id) : undefined;
        const valid = await checkPassword(input.password, passwordHash ?? await dummyHash);
        if (!user || !passwordHash || !valid) {
            return undefined;
        }
        return createSession(user);
    };

    const createSession = async (user: User) => ({
        user,
        accessToken: await issueToken(user, config),
    });

    return { signUp, signIn };
};
