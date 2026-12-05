export const loadAllowedOrigins = () => (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map(value => value.trim())
    .filter(Boolean);

// Shared by local HTTP and Lambda. Reading auth settings must not open a database or write files.
export const loadAuthConfig = () => {
    const secret = process.env.JWT_SECRET ?? '';
    const ttlSeconds = Number(process.env.JWT_TTL_SECONDS ?? 3600);

    if (Buffer.byteLength(secret) < 32) {
        throw new Error('JWT_SECRET must contain at least 32 bytes; configure a random server-only secret');
    }

    if (!Number.isInteger(ttlSeconds) || ttlSeconds < 1) {
        throw new Error('Invalid JWT_TTL_SECONDS');
    }

    return {
        secret,
        ttlSeconds,
    };
};

export const loadConfig = () => {
    const auth = loadAuthConfig();
    const port = Number(process.env.PORT ?? 3000);

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('Invalid PORT');
    }

    return {
        ...auth,
        port,
        origins: loadAllowedOrigins(),
    };
};
