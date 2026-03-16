/**
 * GET /api/videos
 *
 * Lists all video objects from the private S3 bucket and returns
 * temporary pre-signed URLs that expire after SIGNED_URL_EXPIRY seconds.
 *
 * Security: AWS credentials are read from process.env (server only).
 * The signed URLs are short-lived and require no permanent public access.
 *
 * Query params:
 *   page    – page number (1-indexed, default 1)
 *   limit   – items per page (default 12, max 50)
 *   prefix  – optional folder prefix override (e.g. "Linux/")
 */

import { NextRequest, NextResponse } from "next/server";
import { ListObjectsV2Command, ListObjectsV2CommandOutput } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getS3, getBucketName, getSignedUrlExpiry, getFolderPrefix } from "@/lib/s3";
import { getValidatedJwtPayload } from "@/lib/server/auth";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface VideoItem {
    key: string;           // S3 object key, e.g. "Linux/video1.mp4"
    name: string;          // Display name derived from key
    folder: string;        // Folder/category derived from key
    sizeBytes: number;
    lastModified: string;  // ISO 8601
    signedUrl: string;     // Temporary pre-signed URL
    expiresInSeconds: number;
}

export interface VideosApiResponse {
    videos: VideoItem[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
    expiresInSeconds: number;
    generatedAt: string;
}

// ─── Video file extensions whitelist ────────────────────────────────────────

const VIDEO_EXTENSIONS = new Set([
    "mp4", "mkv", "webm", "mov", "avi", "m4v", "flv", "wmv", "ogv",
]);

function isVideoKey(key: string): boolean {
    const ext = key.split(".").pop()?.toLowerCase() ?? "";
    return VIDEO_EXTENSIONS.has(ext);
}

function deriveName(key: string): string {
    const filename = key.split("/").pop() ?? key;
    return filename.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
}

function deriveFolder(key: string): string {
    const parts = key.split("/");
    return parts.length > 1 ? parts.slice(0, -1).join("/") : "General";
}

// ─── List all objects (handles S3 pagination internally) ─────────────────────

async function listAllObjects(bucket: string, prefix: string): Promise<NonNullable<ListObjectsV2CommandOutput["Contents"]>> {
    const allObjects: NonNullable<ListObjectsV2CommandOutput["Contents"]> = [];
    let continuationToken: string | undefined;

    do {
        const resp: ListObjectsV2CommandOutput = await getS3().send(
            new ListObjectsV2Command({
                Bucket: bucket,
                Prefix: prefix || undefined,
                ContinuationToken: continuationToken,
                MaxKeys: 1000,
            })
        );
        if (resp.Contents) allObjects.push(...resp.Contents);
        continuationToken = resp.IsTruncated ? resp.NextContinuationToken : undefined;
    } while (continuationToken);

    return allObjects;
}

// ─── Handler ─────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
    // Require authentication — signed S3 URLs must never be issued to unauthenticated callers
    const payload = await getValidatedJwtPayload(req);
    if (!payload) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);

        const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
        const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "12", 10)));

        // Sanitize prefix to prevent path traversal: strip leading slashes and "../" sequences
        const rawPrefix = searchParams.get("prefix") ?? getFolderPrefix();
        const prefix = rawPrefix.replace(/\.\.\/|\.\.\\|\/\//g, '').replace(/^\/+/, '');

        const bucket = getBucketName();
        const expirySeconds = getSignedUrlExpiry();

        // 1. List all objects from S3
        const allObjects = await listAllObjects(bucket, prefix);

        // 2. Filter to video files only, sort newest first
        const videoObjects = allObjects
            .filter((obj) => obj.Key && isVideoKey(obj.Key))
            .sort((a, b) =>
                (b.LastModified?.getTime() ?? 0) - (a.LastModified?.getTime() ?? 0)
            );

        const total = videoObjects.length;
        const totalPages = Math.ceil(total / limit) || 1;
        const start = (page - 1) * limit;
        const pageItems = videoObjects.slice(start, start + limit);

        // 3. Generate a signed URL for each item on this page
        const videos: VideoItem[] = await Promise.all(
            pageItems.map(async (obj) => {
                const key = obj.Key!;
                const command = new GetObjectCommand({ Bucket: bucket, Key: key });
                const signedUrl = await getSignedUrl(getS3(), command, {
                    expiresIn: expirySeconds,
                });

                return {
                    key,
                    name: deriveName(key),
                    folder: deriveFolder(key),
                    sizeBytes: obj.Size ?? 0,
                    lastModified: obj.LastModified?.toISOString() ?? new Date().toISOString(),
                    signedUrl,
                    expiresInSeconds: expirySeconds,
                };
            })
        );

        const response: VideosApiResponse = {
            videos,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
            expiresInSeconds: expirySeconds,
            generatedAt: new Date().toISOString(),
        };

        return NextResponse.json(response, {
            status: 200,
            headers: {
                // Don't cache — signed URLs are time-sensitive
                "Cache-Control": "no-store, no-cache, must-revalidate",
            },
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("[/api/videos] Error:", message);
        return NextResponse.json(
            { error: "Failed to retrieve videos", detail: message },
            { status: 500 }
        );
    }
}
