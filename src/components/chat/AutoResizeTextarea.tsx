"use client";

import React, {
    useRef,
    useEffect,
    useImperativeHandle,
    forwardRef,
    useCallback,
} from "react";
import { Send, Paperclip } from "lucide-react";

// ── Public API exposed via ref ────────────────────────────────────────────────
export interface AutoResizeTextareaHandle {
    reset: () => void;
    focus: () => void;
}

export interface AutoResizeTextareaProps {
    value: string;
    onChange: (value: string) => void;
    onSend: () => void;
    /** Called when the user pastes an image from clipboard (Ctrl+V) */
    onImagePaste?: (file: File) => void;
    placeholder?: string;
    disabled?: boolean;
    isStreaming?: boolean;
    onStop?: () => void;
    /** Show the left-side attach button (default: true) */
    showPlusButton?: boolean;
    onPlusClick?: () => void;
    minRows?: number;
    maxHeight?: number;
}

const AutoResizeTextarea = forwardRef<AutoResizeTextareaHandle, AutoResizeTextareaProps>(
    function AutoResizeTextarea(
        {
            value,
            onChange,
            onSend,
            onImagePaste,
            placeholder = "Ask anything…",
            disabled = false,
            isStreaming = false,
            onStop,
            showPlusButton = true,
            onPlusClick,
            minRows = 1,
            maxHeight = 200,
        },
        ref,
    ) {
        const textareaRef = useRef<HTMLTextAreaElement>(null);

        // ── Height calculation ────────────────────────────────────────────────
        const recalcHeight = useCallback(() => {
            const el = textareaRef.current;
            if (!el) return;
            el.style.height = "auto";
            const next = Math.min(el.scrollHeight, maxHeight);
            el.style.height = `${next}px`;
            el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
        }, [maxHeight]);

        useEffect(() => {
            recalcHeight();
        }, [value, recalcHeight]);

        // ── Imperative handle ─────────────────────────────────────────────────
        useImperativeHandle(ref, () => ({
            reset() {
                const el = textareaRef.current;
                if (!el) return;
                el.style.height = "auto";
                el.style.overflowY = "hidden";
            },
            focus() {
                textareaRef.current?.focus();
            },
        }));

        // ── Keyboard: Enter sends, Shift+Enter newline ────────────────────────
        const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!disabled && value.trim()) onSend();
            }
        };

        // ── Clipboard paste — intercept image data ────────────────────────────
        const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
            const items = Array.from(e.clipboardData.items);
            const imageItem = items.find((item) => item.type.startsWith("image/"));
            if (!imageItem) return; // let normal text paste proceed

            e.preventDefault(); // don't paste raw image bytes into the textarea
            const file = imageItem.getAsFile();
            if (file && onImagePaste) {
                onImagePaste(file);
            }
        };

        // ── Wrapper class (single-line strings — prevents SSR/client hydration mismatch)
        const wrapperClass = [
            "flex items-end gap-2",
            "bg-background border border-input",
            "rounded-lg px-3 py-2",
            "transition-colors duration-150",
            "focus-within:ring-2 focus-within:ring-primary focus-within:border-primary",
            disabled ? "opacity-50 cursor-not-allowed" : "",
        ]
            .filter(Boolean)
            .join(" ");

        return (
            <div className={wrapperClass}>
                {/* ── Left: Attach / image upload button ── */}
                {showPlusButton && (
                    <button
                        type="button"
                        onClick={onPlusClick}
                        disabled={disabled}
                        title="Attach screenshot (or paste with Ctrl+V)"
                        className="flex-shrink-0 mb-[2px] p-1.5 rounded-lg border border-border text-foreground hover:bg-accent hover:text-primary disabled:pointer-events-none transition-colors duration-150"
                    >
                        <Paperclip className="w-4 h-4" />
                    </button>
                )}

                {/* ── Centre: auto-resizing textarea ── */}
                <textarea
                    ref={textareaRef}
                    rows={minRows}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onInput={recalcHeight}
                    onKeyDown={handleKeyDown}
                    onPaste={handlePaste}
                    placeholder={placeholder}
                    disabled={disabled}
                    style={{
                        minHeight: `${minRows * 24}px`,
                        maxHeight: `${maxHeight}px`,
                        overflowY: "hidden",
                        resize: "none",
                        lineHeight: "1.5",
                    }}
                    className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground py-1 px-1 focus:outline-none disabled:cursor-not-allowed"
                />

                {/* ── Right: Send or Stop button ── */}
                {isStreaming ? (
                    <button
                        type="button"
                        onClick={onStop}
                        title="Stop Generating"
                        className="flex-shrink-0 mb-[2px] p-1.5 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 active:scale-95 transition-all duration-150"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-square"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /></svg>
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={() => { if (!disabled && value.trim()) onSend(); }}
                        disabled={disabled || !value.trim()}
                        title="Send (Enter)"
                        className="flex-shrink-0 mb-[2px] p-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all duration-150"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                )}
            </div>
        );
    },
);

export default AutoResizeTextarea;
