'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Play, Pause, Volume2, VolumeX, Maximize2,
    AlertCircle, RefreshCw, Film, FolderOpen,
    ChevronLeft, ChevronRight, Clock, HardDrive, Search, X,
} from 'lucide-react';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface VideoItem {
    key: string;
    name: string;
    folder: string;
    sizeBytes: number;
    lastModified: string;
    signedUrl: string;
    expiresInSeconds: number;
}

interface Pagination {
    page: number; limit: number; total: number;
    totalPages: number; hasNext: boolean; hasPrev: boolean;
}

interface VideosApiResponse {
    videos: VideoItem[];
    pagination: Pagination;
    expiresInSeconds: number;
    generatedAt: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function formatBytes(b: number) {
    if (!b) return '0 B';
    const k = 1024, s = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(b) / Math.log(k));
    return `${parseFloat((b / Math.pow(k, i)).toFixed(1))} ${s[i]}`;
}

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatExpiry(s: number) {
    const m = Math.floor(s / 60);
    return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
}

// ─── Video Card ────────────────────────────────────────────────────────────────

function VideoCard({ video }: { video: VideoItem }) {
    const ref = useRef<HTMLVideoElement>(null);
    const [playing, setPlaying] = useState(false);
    const [muted, setMuted] = useState(true);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [hovered, setHovered] = useState(false);

    const togglePlay = () => {
        const v = ref.current; if (!v) return;
        if (v.paused) { v.play().catch(() => { }); setPlaying(true); }
        else { v.pause(); setPlaying(false); }
    };

    const fmtTime = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;

    return (
        <div
            className="group relative rounded-2xl overflow-hidden border border-white/8 bg-gradient-to-b from-slate-800/60 to-slate-900/80 shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={togglePlay}
        >
            <div className="relative aspect-video bg-black">
                <video
                    ref={ref} src={video.signedUrl} muted={muted} loop playsInline preload="metadata"
                    className="w-full h-full object-cover"
                    onTimeUpdate={() => { const v = ref.current; if (v?.duration) setProgress((v.currentTime / v.duration) * 100); }}
                    onLoadedMetadata={() => setDuration(ref.current?.duration ?? 0)}
                    onEnded={() => setPlaying(false)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />

                {/* Play / Pause */}
                <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${hovered || !playing ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="w-14 h-14 rounded-full bg-black/50 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                        {playing ? <Pause className="w-6 h-6 text-white" /> : <Play className="w-6 h-6 text-white ml-1" />}
                    </div>
                </div>

                {/* Controls bar */}
                <div
                    className={`absolute bottom-0 left-0 right-0 px-3 pb-2 pt-6 bg-gradient-to-t from-black/80 to-transparent transition-opacity duration-200 ${hovered ? 'opacity-100' : 'opacity-0'}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div
                        className="w-full h-1.5 bg-white/20 rounded-full mb-2 cursor-pointer hover:h-2.5 transition-all"
                        onClick={(e) => {
                            const v = ref.current; if (!v?.duration) return;
                            const r = e.currentTarget.getBoundingClientRect();
                            v.currentTime = ((e.clientX - r.left) / r.width) * v.duration;
                        }}
                    >
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-white/60 font-mono">
                            {duration > 0 ? fmtTime((progress / 100) * duration) : '0:00'} / {fmtTime(duration)}
                        </span>
                        <div className="flex gap-1">
                            <button onClick={() => { const v = ref.current; if (!v) return; v.muted = !v.muted; setMuted(v.muted); }}
                                className="p-1.5 rounded-md hover:bg-white/15 transition-colors">
                                {muted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
                            </button>
                            <button onClick={() => ref.current?.requestFullscreen().catch(() => { })}
                                className="p-1.5 rounded-md hover:bg-white/15 transition-colors">
                                <Maximize2 className="w-4 h-4 text-white" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Folder badge */}
                <div className="absolute top-2 left-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-600/80 text-white backdrop-blur-sm border border-indigo-400/30">
                        <FolderOpen className="w-2.5 h-2.5" />{video.folder}
                    </span>
                </div>
            </div>

            <div className="p-3">
                <p className="text-sm font-semibold text-foreground truncate capitalize mb-1">{video.name}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1"><HardDrive className="w-3 h-3" />{formatBytes(video.sizeBytes)}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(video.lastModified)}</span>
                </div>
            </div>
        </div>
    );
}

// ─── Admin Notes Page (S3 Video Library) ──────────────────────────────────────

export default function AdminNotesPage() {
    const [data, setData] = useState<VideosApiResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [filterFolder, setFilterFolder] = useState('all');

    const fetchVideos = useCallback(async (p: number) => {
        setLoading(true); setError(null);
        try {
            const res = await fetch(`/api/videos?page=${p}&limit=12`);

            if (!res.ok) { const b = await res.json().catch(() => ({})); throw new Error(b.error ?? `HTTP ${res.status}`); }
            setData(await res.json());
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Failed to load videos');
        } finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchVideos(page); }, [page, fetchVideos]);

    const folders = data ? ['all', ...Array.from(new Set(data.videos.map(v => v.folder)))] : ['all'];
    const filtered = data?.videos.filter(v =>
        v.name.toLowerCase().includes(search.toLowerCase()) &&
        (filterFolder === 'all' || v.folder === filterFolder)
    ) ?? [];

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                <Film className="w-6 h-6 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
            </div>
            <p className="text-slate-400 text-sm animate-pulse">Fetching videos from S3…</p>
        </div>
    );

    if (error) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
                <AlertCircle className="w-10 h-10 text-red-400" />
            </div>
            <p className="text-foreground font-semibold">Failed to load videos</p>
            <p className="text-slate-400 text-sm text-center max-w-sm">{error}</p>
            <button onClick={() => fetchVideos(page)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
                <RefreshCw className="w-4 h-4" />Retry
            </button>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
                        <Film className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Notes</h1>
                        <p className="text-sm text-foreground-muted">
                            {data?.pagination.total ?? 0} video{data?.pagination.total !== 1 ? 's' : ''} · URLs expire in{' '}
                            <span className="text-indigo-400 font-medium">{formatExpiry(data?.expiresInSeconds ?? 900)}</span>
                        </p>
                    </div>
                </div>
                <button onClick={() => fetchVideos(page)}
                    className="btn-press flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 text-slate-300 hover:text-white transition-all duration-200">
                    <RefreshCw className="w-4 h-4 transition-transform duration-300 hover:rotate-180" />Refresh URLs
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input id="admin-video-search" type="text" placeholder="Search videos…" value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="input-glow w-full pl-9 pr-9 py-3 bg-slate-800/60 border border-white/8 rounded-lg text-sm text-white placeholder:text-slate-500 transition-all" />
                    {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>}
                </div>
                <select id="admin-folder-filter" value={filterFolder} onChange={e => setFilterFolder(e.target.value)}
                    className="input-glow px-3 py-3 bg-slate-800/60 border border-white/8 rounded-lg text-sm text-white transition-all cursor-pointer min-w-[140px]">
                    {folders.map(f => <option key={f} value={f} className="bg-slate-900">{f === 'all' ? 'All Folders' : `📁 ${f}`}</option>)}
                </select>
            </div>

            {/* Grid */}
            {filtered.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 flex flex-col items-center gap-4 text-center">
                    <Film className="w-12 h-12 text-foreground-muted/40" />
                    <p className="text-foreground-muted">
                        {search || filterFolder !== 'all' ? 'No videos match your filter.' : 'No videos found in the S3 bucket.'}
                    </p>
                    {(search || filterFolder !== 'all') && (
                        <button onClick={() => { setSearch(''); setFilterFolder('all'); }} className="text-sm text-indigo-400 hover:text-indigo-300">Clear filters</button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filtered.map(v => <VideoCard key={v.key} video={v} />)}
                </div>
            )}

            {/* Pagination */}
            {data && data.pagination.totalPages > 1 && !search && filterFolder === 'all' && (
                <div className="flex items-center justify-center gap-3 pt-4">
                    <button id="admin-notes-prev" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={!data.pagination.hasPrev}
                        className="btn-press flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200">
                        <ChevronLeft className="w-4 h-4" />Previous
                    </button>
                    {Array.from({ length: data.pagination.totalPages }, (_, i) => i + 1)
                        .filter(p => Math.abs(p - page) <= 2)
                        .map(p => (
                            <button key={p} onClick={() => setPage(p)}
                                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${p === page ? 'bg-indigo-600 text-white' : 'bg-white/5 border border-white/8 text-slate-400 hover:text-white hover:bg-white/10'}`}>
                                {p}
                            </button>
                        ))}
                    <button id="admin-notes-next" onClick={() => setPage(p => Math.min(data.pagination.totalPages, p + 1))} disabled={!data.pagination.hasNext}
                        className="btn-press flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200">
                        Next<ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Expiry notice */}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/8 border border-amber-500/20 text-xs text-amber-300/80">
                <Clock className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                <span>
                    Video links are temporary signed URLs. They expire in{' '}
                    <strong>{formatExpiry(data?.expiresInSeconds ?? 900)}</strong>. Click <em>Refresh URLs</em> to regenerate.
                </span>
            </div>
        </div>
    );
}
