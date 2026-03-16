"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Image as ImageIcon, MessageSquare, Trash2, X, Copy, Check, Bookmark, AlertTriangle } from 'lucide-react';
import AutoResizeTextarea, { AutoResizeTextareaHandle } from './AutoResizeTextarea';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
/* NOTE: highlight.js CSS is inlined in GlobalProseStyles below to avoid HMR reload issues */

/* ─── Always-mounted prose + animation styles ───────────────────────────── */
// IMPORTANT: Keep this as a permanent component rendered at the TOP of ChatConsole.
// Previously these styles lived inside <TypingIndicator> which gets unmounted as
// soon as streaming ends — causing all .ai-prose formatting to disappear from
// already-rendered messages. Moving them here ensures they are always in the DOM.
const GlobalProseStyles = () => (
    <style>{`
        @keyframes chatBounce {
            0%, 80%, 100% { transform: translateY(0); opacity: 0.6; }
            40% { transform: translateY(-6px); opacity: 1; }
        }
        .chat-dot { animation: chatBounce 1.4s infinite; }
        .chat-dot:nth-child(2) { animation-delay: 0.2s; }
        .chat-dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes progressIndeterminate {
            0% { transform: translateX(-100%); width: 50%; opacity: 0; }
            20% { opacity: 1; }
            80% { opacity: 1; }
            100% { transform: translateX(250%); width: 50%; opacity: 0; }
        }

        /* ── AI Markdown prose styles (always active) ── */
        .ai-prose { font-size: 0.875rem; line-height: 1.6; color: inherit; }
        .ai-prose p { margin: 0 0 0.5rem 0; }
        .ai-prose p:last-child { margin-bottom: 0; }
        .ai-prose h1,.ai-prose h2,.ai-prose h3,.ai-prose h4 {
            font-weight: 700; margin: 0.85rem 0 0.4rem 0; line-height: 1.3;
        }
        .ai-prose h1 { font-size: 1.1rem; }
        .ai-prose h2 { font-size: 1rem; }
        .ai-prose h3 { font-size: 0.9375rem; border-bottom: 1px solid rgba(128,128,128,0.2); padding-bottom: 0.15rem; }
        .ai-prose ul,.ai-prose ol { padding-left: 1.35rem; margin: 0.35rem 0 0.6rem 0; }
        .ai-prose li { margin-bottom: 0.25rem; }

        /* ── Inline code ── */
        .ai-prose :not(pre) > code {
            background: rgba(128,128,128,0.15) !important;
            border-radius: 4px;
            padding: 0.1em 0.4em !important;
            font-size: 0.82rem !important;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            color: inherit !important;
        }

        /* ── Code block wrapper ── */
        .ai-prose pre {
            position: relative;
            border-radius: 8px;
            overflow: hidden;
            margin: 0.6rem 0;
            border: 1px solid rgba(100,120,150,0.25);
            background: #0d1117 !important;
        }
        .ai-prose pre > code, .ai-prose pre > div > code {
            display: block;
            padding: 0.85rem 1rem !important;
            overflow-x: auto;
            font-size: 0.8rem !important;
            background: transparent !important;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important;
        }

        /* ── Inline hljs dark theme tokens ── */
        .hljs { background: #0d1117 !important; color: #e6edf3; }
        .hljs-comment,.hljs-quote { color: #8b949e; font-style: italic; }
        .hljs-keyword,.hljs-selector-tag,.hljs-built_in { color: #ff7b72; }
        .hljs-string,.hljs-attr,.hljs-addition { color: #a5d6ff; }
        .hljs-number,.hljs-literal { color: #79c0ff; }
        .hljs-variable,.hljs-template-variable { color: #ffa657; }
        .hljs-type,.hljs-class .hljs-title { color: #ffa657; }
        .hljs-function .hljs-title,.hljs-title { color: #d2a8ff; }
        .hljs-tag { color: #7ee787; }
        .hljs-name { color: #7ee787; }
        .hljs-attribute { color: #79c0ff; }
        .hljs-selector-class,.hljs-selector-id { color: #f8f8f2; }
        .hljs-subst { color: #e6edf3; }
        .hljs-symbol { color: #ff7b72; }
        .hljs-regexp { color: #7ee787; }
        .hljs-section { color: #d2a8ff; font-weight: bold; }
        .hljs-bullet { color: #ffa657; }
        .hljs-emphasis { font-style: italic; }
        .hljs-strong { font-weight: bold; }
        .hljs-deletion { color: #ff7b72; background: rgba(255,123,114,.15); }
        .hljs-addition { color: #7ee787; background: rgba(126,231,135,.1); }

        /* ── Per-block copy button + language label ── */
        .ai-prose .code-block-wrapper { position: relative; }
        .ai-prose .code-lang-label {
            position: absolute; top: 0; left: 0;
            font-size: 0.65rem; font-family: ui-monospace, monospace;
            color: rgba(255,255,255,0.4); padding: 0.2rem 0.55rem;
            background: rgba(255,255,255,0.05); border-bottom-right-radius: 5px;
            text-transform: uppercase; letter-spacing: 0.06em;
            pointer-events: none; user-select: none;
        }
        .ai-prose .code-copy-btn {
            position: absolute; top: 4px; right: 4px;
            background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12);
            color: rgba(255,255,255,0.5); border-radius: 5px;
            padding: 2px 7px; font-size: 0.67rem; cursor: pointer;
            display: flex; align-items: center; gap: 3px;
            transition: background 0.15s, color 0.15s;
            font-family: ui-monospace, monospace;
        }
        .ai-prose .code-copy-btn:hover { background: rgba(255,255,255,0.15); color: #fff; }

        /* ── Other prose elements ── */
        .ai-prose blockquote {
            border-left: 3px solid rgba(128,128,128,0.35);
            padding-left: 0.75rem;
            margin: 0.5rem 0;
            opacity: 0.85;
        }
        .ai-prose strong { font-weight: 700; }
        .ai-prose em { font-style: italic; }
        .ai-prose hr { border: none; border-top: 1px solid rgba(128,128,128,0.2); margin: 0.8rem 0; }
        .ai-prose table { border-collapse: collapse; width: 100%; margin: 0.5rem 0; font-size: 0.8rem; }
        .ai-prose th,.ai-prose td { border: 1px solid rgba(128,128,128,0.2); padding: 0.3rem 0.6rem; text-align: left; }
        .ai-prose th { background: rgba(128,128,128,0.1); font-weight: 600; }
    `}</style>
);

/* ─── Typing Dots Indicator ─────────────────────────────────────────────── */
const LOADING_STEPS = [
    { text: "Analyzing your request", duration: 1500 },
    { text: "Searching knowledge base", duration: 2000 },
    { text: "Generating response", duration: 0 } // Last step stays active indefinitely
];

const TypingIndicator = () => {
    const [stepIndex, setStepIndex] = useState(0);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (stepIndex >= LOADING_STEPS.length - 1) return;

        const step = LOADING_STEPS[stepIndex];
        const updateInterval = 30; // ms
        const loops = step.duration / updateInterval;
        let currentLoop = 0;

        setProgress(0);
        
        const timer = setInterval(() => {
            currentLoop++;
            setProgress((currentLoop / loops) * 100);
            
            if (currentLoop >= loops) {
                clearInterval(timer);
                setStepIndex(s => s + 1);
            }
        }, updateInterval);

        return () => clearInterval(timer);
    }, [stepIndex]);

    const isLastStep = stepIndex === LOADING_STEPS.length - 1;

    return (
        <div className="flex flex-col gap-2.5 py-1.5 px-2 min-w-[200px]">
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground/80">
                    {LOADING_STEPS[stepIndex].text}
                </span>
                <div className="flex gap-1 items-end mb-1">
                    <div className="chat-dot w-1.5 h-1.5 rounded-full bg-foreground/50" />
                    <div className="chat-dot w-1.5 h-1.5 rounded-full bg-foreground/50" />
                    <div className="chat-dot w-1.5 h-1.5 rounded-full bg-foreground/50" />
                </div>
            </div>
            {/* The progress bar */}
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden relative">
                {isLastStep ? (
                    <div 
                        className="absolute top-0 bottom-0 left-0 bg-primary/80 rounded-full" 
                        style={{
                            animation: "progressIndeterminate 1.5s infinite ease-in-out"
                        }}
                    />
                ) : (
                    <div 
                        className="h-full bg-primary transition-all duration-75 ease-linear rounded-full" 
                        style={{ width: `${progress}%` }} 
                    />
                )}
            </div>
        </div>
    );
};

/* ─── Code block with copy button ────────────────────────────────────────── */
function CodeBlock({ className, children }: { className?: string; children?: React.ReactNode }) {
    const [copied, setCopied] = useState(false);
    const lang = className?.replace('language-', '') ?? '';
    const codeText = typeof children === 'string' ? children : String(children ?? '');

    const handleCopy = () => {
        navigator.clipboard.writeText(codeText.trimEnd()).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }).catch(() => { });
    };

    return (
        <div className="code-block-wrapper">
            {lang && <span className="code-lang-label">{lang}</span>}
            <button className="code-copy-btn" onClick={handleCopy}>
                {copied ? <><Check size={10} /> Copied</> : <><Copy size={10} /> Copy</>}
            </button>
            <code className={className}>{children}</code>
        </div>
    );
}

/* ─── AI Markdown renderer ────────────────────────────────────────────────── */
function AiMarkdown({ content }: { content: string }) {
    return (
        <div className="ai-prose">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    code({ className, children, ...props }: any) {
                        // block-level code (inside <pre>): render enhanced block
                        const isBlock = className?.startsWith('language-');
                        if (isBlock) {
                            return <CodeBlock className={className} {...props}>{children}</CodeBlock>;
                        }
                        // inline code
                        return <code className={className} {...props}>{children}</code>;
                    },
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}

/* ─── Copy Button ────────────────────────────────────────────────────────── */
function CopyButton({ text, isSentByMe }: { text: string; isSentByMe: boolean }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // clipboard not available
        }
    };

    return (
        <button
            onClick={handleCopy}
            title="Copy message"
            className={`
                copy-btn absolute top-1 p-1 rounded-full transition-all duration-150
                opacity-0 group-hover:opacity-100
                hover:bg-black/10 active:scale-95
                ${isSentByMe ? 'left-1 text-primary-foreground/80' : 'right-1 text-muted-foreground'}
            `}
            style={{ zIndex: 2 }}
        >
            {copied
                ? <Check className="w-3 h-3" />
                : <Copy className="w-3 h-3" />
            }
        </button>
    );
}

/* ─── Types ──────────────────────────────────────────────────────────────── */
export type Message = {
    id: number;
    messageType: 'text' | 'image';
    contentText: string | null;
    imageUrl: string | null;
    createdAt: string;
    expiresAt: string;
    isFromAdmin: boolean;
    isLoading?: boolean;
};

export interface ChatConsoleProps {
    messages: Message[];
    onSendMessage: (type: 'text' | 'image', content: string | File, caption?: string) => Promise<void>;
    onDeleteMessage: (id: number) => Promise<void>;
    onSaveMessage?: (messageId: number, content: string, relatedPrompt?: string) => Promise<void>;
    onStopGeneration?: () => void;
    isLoading: boolean;
    isFetching?: boolean;
    currentUserId?: number;
    isAdminView?: boolean;
    title?: string;
    subtitle?: string;
    hideHeader?: boolean;
    /** Streaming message content being built token-by-token */
    streamingMessage?: string | null;
    /** Weekly token usage tracking */
    weeklyTokensUsed?: number;
    weeklyTokenLimit?: number;
}

/* ─── ChatConsole Component ──────────────────────────────────────────────── */
export default function ChatConsole({
    messages,
    onSendMessage,
    onDeleteMessage,
    onSaveMessage,
    onStopGeneration,
    isLoading,
    isFetching = false,
    isAdminView = false,
    title = "AI Chatbot Console",
    subtitle = "Send messages and images. Messages are stored for 7 days.",
    hideHeader = false,
    streamingMessage = null,
    weeklyTokensUsed = 0,
    weeklyTokenLimit = 1,
}: ChatConsoleProps) {
    const [inputText, setInputText] = useState('');
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<AutoResizeTextareaHandle>(null);

    /* Auto-scroll to bottom */
    const scrollToBottom = useCallback((smooth = true) => {
        messagesEndRef.current?.scrollIntoView({
            behavior: smooth ? 'smooth' : 'instant',
        });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, streamingMessage, scrollToBottom]);

    /* Initial load — instant scroll (no animation glitch) */
    useEffect(() => {
        scrollToBottom(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isFetching]);

    /* ── Handlers ── */
    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) { alert('Please select an image file'); return; }
            if (file.size > 5 * 1024 * 1024) { alert('Image size must be less than 5MB'); return; }
            setSelectedImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const clearImageSelection = () => {
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    /** Handles images pasted from clipboard (Ctrl+V) — same pipeline as file picker */
    const handleImagePaste = (file: File) => {
        if (!file.type.startsWith('image/')) { alert('Only image files can be pasted.'); return; }
        if (file.size > 5 * 1024 * 1024) { alert('Pasted image must be less than 5MB.'); return; }
        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleSend = async () => {
        if (selectedImage) {
            // Pass any typed text as a caption/question about the image
            const caption = inputText.trim() || undefined;
            await onSendMessage('image', selectedImage, caption);
            clearImageSelection();
            setInputText('');
            textareaRef.current?.reset();
        } else if (inputText.trim()) {
            await onSendMessage('text', inputText);
            setInputText('');
            textareaRef.current?.reset();
        }
    };



    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        if (days === 0) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (days === 1) return 'Yesterday ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (days < 7) return `${days} days ago`;
        return date.toLocaleDateString();
    };

    const isMe = (msg: Message) => isAdminView ? msg.isFromAdmin : !msg.isFromAdmin;

    /* ── Token usage percentage ── */
    const usagePercent = weeklyTokenLimit > 0
        ? Math.min(Math.round((weeklyTokensUsed / weeklyTokenLimit) * 100), 100)
        : 0;
    const isLimitReached = usagePercent >= 100;

    const getUsageColor = (pct: number) => {
        if (pct >= 100) return { bar: '#ef4444', text: '#ef4444', bg: 'rgba(239,68,68,0.12)' };
        if (pct >= 90) return { bar: '#f97316', text: '#f97316', bg: 'rgba(249,115,22,0.10)' };
        if (pct >= 75) return { bar: '#eab308', text: '#eab308', bg: 'rgba(234,179,8,0.10)' };
        return { bar: '#22c55e', text: '#a1a1aa', bg: 'rgba(34,197,94,0.08)' };
    };
    const usageColor = getUsageColor(usagePercent);

    /* ── Sorted messages (ascending createdAt) ── */
    const sortedMessages = [...messages].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    /* ── Render ── */
    return (
        <div
            className="flex flex-col bg-background rounded-lg border border-border overflow-hidden shadow-sm"
            style={{ height: '100%' }}
        >
            {/* Always-mounted styles — must never be inside a conditionally rendered component */}
            <GlobalProseStyles />
            {/* Header */}
            {!hideHeader && (
                <div className="flex-shrink-0 border-b border-border bg-card p-4">
                    <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                        <MessageSquare className="w-5 h-5" />
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
                    )}
                </div>
            )}

            {/* ── Weekly Token Usage Bar ── */}
            {weeklyTokenLimit > 0 && (
                <div className="flex-shrink-0 px-4 pt-3 pb-2" style={{ background: usageColor.bg }}>
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium flex items-center gap-1.5" style={{ color: usageColor.text }}>
                            {isLimitReached && <AlertTriangle className="w-3.5 h-3.5" style={{ color: '#ef4444' }} />}
                            AI Usage: {usagePercent}% of weekly limit
                        </span>
                        <span className="text-[10px] tabular-nums" style={{ color: usageColor.text }}>
                            {weeklyTokensUsed.toLocaleString()} / {weeklyTokenLimit.toLocaleString()}
                        </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                        <div
                            className="h-full rounded-full transition-all duration-500 ease-out"
                            style={{ width: `${usagePercent}%`, background: usageColor.bar }}
                        />
                    </div>
                    {isLimitReached && (
                        <p className="text-xs mt-1.5 font-medium" style={{ color: '#ef4444' }}>
                            Weekly AI usage limit reached. Resets every Monday.
                        </p>
                    )}
                </div>
            )}

            {/* ── Scrollable Message Container ── */}
            <div
                ref={containerRef}
                className="flex-1 overflow-y-auto bg-background/50"
                style={{ padding: '1rem 0.75rem' }}
            >
                <div className="flex flex-col gap-3">
                    {isFetching ? (
                        <div className="flex items-center justify-center h-full py-20">
                            <div className="text-foreground-muted animate-pulse">Loading messages...</div>
                        </div>
                    ) : sortedMessages.length === 0 && !streamingMessage ? (
                        <div className="flex flex-col items-center justify-center h-full py-20 text-center">
                            <div className="w-16 h-16 rounded-2xl bg-surface border border-border-subtle flex items-center justify-center mb-4">
                                <MessageSquare className="w-8 h-8 text-foreground-muted opacity-60" />
                            </div>
                            <h2 className="text-lg font-semibold text-foreground mb-2">No messages yet</h2>
                            <p className="text-foreground-muted text-sm max-w-sm leading-relaxed">
                                {isAdminView
                                    ? "This user hasn't sent any messages."
                                    : "Start a conversation by sending a text message or uploading an image."}
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Persisted messages */}
                            {sortedMessages.map((message) => {
                                const sentByMe = isMe(message);
                                const copyText = message.contentText ?? '';
                                return (
                                    <MessageBubble
                                        key={message.id}
                                        message={message}
                                        sentByMe={sentByMe}
                                        copyText={copyText}
                                        onDelete={onDeleteMessage}
                                        onSave={onSaveMessage}
                                        isAdminView={isAdminView}
                                        formatTimestamp={formatTimestamp}
                                    />
                                );
                            })}

                            {/* Live streaming bubble */}
                            {streamingMessage !== null && (
                                <div className="flex justify-start">
                                    <div className="relative max-w-[85%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 shadow-sm group bg-surface border border-border-subtle">
                                        {streamingMessage === '' ? (
                                            <TypingIndicator />
                                        ) : (
                                            <div className="py-1">
                                                <AiMarkdown content={streamingMessage} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* Scroll anchor */}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Image Preview */}
            {imagePreview && (
                <div className="flex-shrink-0 border-t border-border bg-card p-3">
                    <div className="flex items-center gap-3 bg-accent/20 p-2 rounded-md">
                        <img
                            src={imagePreview}
                            alt="Preview"
                            className="h-16 w-16 object-cover rounded border border-border"
                        />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{selectedImage?.name}</p>
                            <p className="text-xs text-muted-foreground">
                                {selectedImage && `${(selectedImage.size / 1024).toFixed(1)} KB`}
                            </p>
                        </div>
                        <button
                            onClick={clearImageSelection}
                            className="p-1 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}

            {/* ── Rate limit notice ── */}
            {!isLimitReached && (
                <div className="flex-shrink-0 px-4 py-1.5 border-t border-border bg-card/50">
                    <p className="text-[10px] text-muted-foreground text-center">
                        ⚡ AI limit: ~2 messages per minute. Please wait 30s between messages for best results.
                    </p>
                </div>
            )}

            {/* ── Sticky Input Area ── */}
            <div className="flex-shrink-0 border-t border-border bg-card px-3 py-2.5">
                {/* Hidden file input (triggered by AutoResizeTextarea's plus button) */}
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageSelect}
                    accept="image/*"
                    className="hidden"
                />
                <AutoResizeTextarea
                    ref={textareaRef}
                    value={inputText}
                    onChange={setInputText}
                    onSend={handleSend}
                    placeholder={
                        isLimitReached
                            ? 'Weekly AI usage limit reached. Resets every Monday.'
                            : selectedImage
                                ? 'Add a question about this screenshot, or just press Send…'
                                : 'Ask a DevOps question or click 📎 to attach a screenshot…'
                    }
                    disabled={isLoading || isLimitReached}
                    isStreaming={streamingMessage !== null}
                    onStop={onStopGeneration}
                    onImagePaste={handleImagePaste}
                    showPlusButton={!isAdminView}
                    onPlusClick={() => fileInputRef.current?.click()}
                    maxHeight={200}
                />
            </div>
        </div>
    );
}

/* ─── Individual Message Bubble ──────────────────────────────────────────── */
interface MessageBubbleProps {
    message: Message;
    sentByMe: boolean;
    copyText: string;
    onDelete: (id: number) => void;
    onSave?: (messageId: number, content: string, relatedPrompt?: string) => Promise<void>;
    isAdminView?: boolean;
    formatTimestamp: (ts: string) => string;
}

function MessageBubble({ message, sentByMe, copyText, onDelete, onSave, isAdminView = false, formatTimestamp }: MessageBubbleProps) {
    const [isSaving, setIsSaving] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    const handleSave = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!onSave || !message.contentText || isSaving || isSaved) return;

        setIsSaving(true);
        try {
            // Find the related user prompt (previous user message)
            const relatedPrompt = undefined; // We'll keep it simple for now
            await onSave(message.id, message.contentText, relatedPrompt);
            setIsSaved(true);
            setTimeout(() => setIsSaved(false), 3000);
        } catch (error) {
            console.error('Error saving message:', error);
            alert('Failed to save message');
        } finally {
            setIsSaving(false);
        }
    };

    // Only show save button for AI messages (isFromAdmin) and on user side (not admin view)
    const canSave = !isAdminView && !sentByMe && message.isFromAdmin && message.contentText && onSave;
    return (
        <div className={`flex ${sentByMe ? 'justify-end' : 'justify-start'}`}>
            <div
                className={`
                    flex flex-col
                    relative max-w-[85%] min-w-48 rounded-2xl px-3.5 py-2.5 shadow-sm group
                    ${sentByMe
                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                        : 'bg-surface border border-border-subtle rounded-bl-sm'
                    }
                `}
            >
                {/* Content */}
                <div className="text-sm leading-relaxed">
                    {message.messageType === 'image' && message.imageUrl && (
                        <div className="flex flex-col gap-2 mb-2">
                            <img
                                src={message.imageUrl}
                                alt="Uploaded image"
                                className="max-w-full max-h-64 rounded bg-black/5 object-contain"
                            />
                        </div>
                    )}

                    {message.isLoading ? (
                        <TypingIndicator />
                    ) : message.contentText ? (
                        sentByMe ? (
                            // User messages: plain text
                            <div className="whitespace-pre-wrap break-words">
                                {message.contentText}
                            </div>
                        ) : (
                            // AI messages: rendered Markdown
                            <AiMarkdown content={message.contentText} />
                        )
                    ) : null}
                </div>

                {/* Timestamp & Actions Footer */}
                {!message.isLoading && (
                    <div className={`flex items-center justify-between mt-2 pt-2 border-t ${sentByMe ? 'border-primary-foreground/10 text-primary-foreground/70' : 'border-border/50 text-muted-foreground'} gap-4`}>
                        {/* Action Buttons */}
                        <div className="flex items-center gap-0.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => onDelete(message.id)}
                                className={`p-1.5 rounded-full hover:bg-black/10 transition-colors ${sentByMe ? 'hover:text-primary-foreground' : 'hover:text-foreground'}`}
                                title="Delete message"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            {copyText && (
                                <button
                                    onClick={async (e) => {
                                        e.stopPropagation();
                                        try {
                                            await navigator.clipboard.writeText(copyText);
                                        } catch { /* clipboard unavailable */ }
                                    }}
                                    className={`p-1.5 rounded-full hover:bg-black/10 transition-colors ${sentByMe ? 'hover:text-primary-foreground' : 'hover:text-foreground'}`}
                                    title="Copy message"
                                >
                                    <Copy className="w-3.5 h-3.5" />
                                </button>
                            )}
                            {canSave && (
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving || isSaved}
                                    className={`p-1.5 rounded-full hover:bg-black/10 transition-colors hover:text-foreground ${isSaved ? 'text-primary fill-primary' : ''} ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    title={isSaved ? 'Saved!' : 'Save message'}
                                >
                                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                                </button>
                            )}
                        </div>
                        
                        {/* Timestamp */}
                        <div className="text-[10px] whitespace-nowrap">
                            {formatTimestamp(message.createdAt)}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
