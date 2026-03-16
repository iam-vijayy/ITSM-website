/**
 * S3 Client — SERVER ONLY
 * Import this file only in API routes / server actions.
 * Credentials are loaded from environment variables; never sent to the browser.
 *
 * Lazy initialization: the S3Client is only created on first API call,
 * NOT at module load / build time — so missing env vars won't break the build.
 */

import { S3Client } from "@aws-sdk/client-s3";

// Lazy singleton — created on first use, not at module load
const globalForS3 = globalThis as unknown as { _s3Client: S3Client | undefined };

function getS3Client(): S3Client {
    if (globalForS3._s3Client) return globalForS3._s3Client;

    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const region = process.env.AWS_REGION ?? "ap-south-1";

    if (!accessKeyId || !secretAccessKey) {
        throw new Error(
            "AWS credentials missing. Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in your environment."
        );
    }

    globalForS3._s3Client = new S3Client({
        region,
        credentials: { accessKeyId, secretAccessKey },
    });

    return globalForS3._s3Client;
}

/** Call this inside API routes — lazy-creates the S3 client on demand */
export function getS3(): S3Client {
    return getS3Client();
}

/** S3 bucket name — throws if not set */
export function getBucketName(): string {
    const bucket = process.env.S3_BUCKET_NAME;
    if (!bucket) throw new Error("S3_BUCKET_NAME environment variable is not configured.");
    return bucket;
}

/**
 * Signed URL expiry in seconds.
 * Defaults to 900 (15 min). Capped at 3600 (1 h) to limit exposure window.
 */
export function getSignedUrlExpiry(): number {
    const raw = parseInt(process.env.SIGNED_URL_EXPIRY ?? "900", 10);
    const expiry = Number.isFinite(raw) && raw > 0 ? raw : 900;
    return Math.min(expiry, 3600); // Hard cap at 1 hour
}

/** Optional folder prefix, e.g. "Linux/" */
export function getFolderPrefix(): string {
    return process.env.S3_FOLDER_PREFIX ?? "";
}
