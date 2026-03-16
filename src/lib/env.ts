/**
 * Environment Variable Validation
 * Validates that all required environment variables are set at startup
 */

const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET'] as const;

export function validateEnv() {
    const missing: string[] = [];

    for (const envVar of requiredEnvVars) {
        if (!process.env[envVar]) {
            missing.push(envVar);
        }
    }

    if (missing.length > 0) {
        throw new Error(
            `❌ Missing required environment variables:\n${missing.map(v => `  - ${v}`).join('\n')}\n\nPlease check your .env file.`
        );
    }

    // Validate JWT_SECRET strength
    const jwtSecret = process.env.JWT_SECRET;
    if (jwtSecret && jwtSecret.length < 32) {
        console.warn(
            '⚠️  WARNING: JWT_SECRET is too short. Recommended minimum length is 32 characters.\n' +
            '   Generate a secure secret using: node -e "console.log(require(\'crypto\').randomBytes(64).toString(\'hex\'))"'
        );
    }

    if (jwtSecret === 'super-secret-dev-key' || jwtSecret === 'CHANGE_THIS_TO_A_SECURE_RANDOM_STRING_IN_PRODUCTION') {
        console.error(
            '🔴 CRITICAL: You are using a default JWT_SECRET!\n' +
            '   This is a SEVERE security risk in production.\n' +
            '   Generate a secure secret immediately using:\n' +
            '   node -e "console.log(require(\'crypto\').randomBytes(64).toString(\'hex\'))"'
        );

        if (process.env.NODE_ENV === 'production') {
            throw new Error('Cannot start in production with default JWT_SECRET');
        }
    }

    console.log('✅ Environment variables validated successfully');
}
