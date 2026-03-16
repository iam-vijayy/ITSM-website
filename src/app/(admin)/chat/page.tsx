"use client";

import React, { useState, useEffect } from 'react';
import ChatConsole, { Message } from '@/components/chat/ChatConsole';

export default function AdminChatPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    /** Token-by-token streaming content for the current AI response */
    const [streamingMessage, setStreamingMessage] = useState<string | null>(null);
    const [abortController, setAbortController] = useState<AbortController | null>(null);
    /** Weekly token usage tracking */
    const [weeklyTokensUsed, setWeeklyTokensUsed] = useState(0);
    const [weeklyTokenLimit, setWeeklyTokenLimit] = useState(0);

    // Fetch messages on mount
    useEffect(() => {
        fetchMessages();
        fetchUsage();
    }, []);

    const fetchUsage = async () => {
        try {
            const res = await fetch('/api/user/usage');
            if (res.ok) {
                const data = await res.json();
                setWeeklyTokensUsed(data.weeklyTokensUsed);
                setWeeklyTokenLimit(data.weeklyTokenLimit);
            }
        } catch (e) {
            console.error('Error fetching usage:', e);
        }
    };

    const fetchMessages = async () => {
        try {
            setIsFetching(true);
            const response = await fetch('/api/chatbot/messages');

            if (response.ok) {
                const data = await response.json();
                setMessages(data.messages || []);
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        } finally {
            setIsFetching(false);
        }
    };

    const handleStopGeneration = () => {
        if (abortController) {
            abortController.abort();
            setAbortController(null);
        }
    };

    const handleSendMessage = async (type: 'text' | 'image', content: string | File, caption?: string) => {
        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('messageType', type);

            if (type === 'text') {
                formData.append('contentText', content as string);
            } else {
                formData.append('image', content as File);
                if (caption) {
                    formData.append('contentText', caption);
                }
            }

            // 1. Save admin message to DB
            const response = await fetch('/api/chatbot/message', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const error = await response.json();
                alert(error.message || 'Failed to send message');
                setIsLoading(false);
                return;
            }

            const savedAdminMessage = await response.json();

            // 2. Immediately append admin's own message to state (must appear RIGHT/blue)
            setMessages(prev => [...prev, {
                id: savedAdminMessage.message.id,
                messageType: savedAdminMessage.message.messageType,
                contentText: savedAdminMessage.message.contentText,
                imageUrl: savedAdminMessage.message.imageUrl,
                createdAt: savedAdminMessage.message.createdAt,
                expiresAt: savedAdminMessage.message.expiresAt,
                isFromAdmin: false, // admin's own msg → right side blue bubble
            }]);

            // 3. Get AI Response (for text AND image messages) via streaming
            let fullAccumulated = '';
            if (type === 'text' || type === 'image') {
                try {
                    const imageUrl = type === 'image'
                        ? savedAdminMessage.message.imageUrl
                        : undefined;

                    // Prepare conversation history
                    const conversationHistory = messages
                        .filter(m => !m.isLoading && m.messageType === 'text' && m.contentText && m.contentText.trim())
                        .map(m => ({
                            role: m.isFromAdmin ? 'user' : 'assistant',
                            content: m.contentText!
                        }))
                        .slice(-10);

                    // Add new message
                    if (type === 'text') {
                        // For text-only
                        conversationHistory.push({ role: 'user', content: content as string });
                    } else if (caption) {
                        conversationHistory.push({ role: 'user', content: caption });
                    } else {
                        conversationHistory.push({ role: 'user', content: 'Please analyze this screenshot.' });
                    }

                    setStreamingMessage('');

                    const controller = new AbortController();
                    setAbortController(controller);

                    const chatResponse = await fetch('/api/chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            messages: conversationHistory,
                            stream: true,
                            imageUrl,
                        }),
                        signal: controller.signal,
                    });

                    if (!chatResponse.ok || !chatResponse.body) {
                        setStreamingMessage(null);
                        try {
                            const errData = await chatResponse.json();
                            if (chatResponse.status === 429) {
                                alert('AI provider rate limit exceeded. Please wait a minute and try again.');
                            } else {
                                alert(errData.error || 'Failed to get AI response. Please try again.');
                            }
                        } catch {
                            console.error('Failed to get AI response, status:', chatResponse.status);
                        }
                        return;
                    }

                    // ── Read SSE stream ──────────────────────────────────
                    const reader = chatResponse.body.getReader();
                    const decoder = new TextDecoder();
                    let accumulated = '';

                    while (true) {
                        const { done, value } = await reader.read();
                        if (done) break;

                        const chunk = decoder.decode(value, { stream: true });
                        const lines = chunk.split('\n');

                        for (const line of lines) {
                            if (!line.startsWith('data: ')) continue;
                            const raw = line.slice(6).trim();
                            if (!raw) continue;

                            try {
                                const parsed = JSON.parse(raw);

                                if (parsed.type === 'chunk') {
                                    accumulated += parsed.content;
                                    fullAccumulated += parsed.content;
                                    setStreamingMessage(accumulated);
                                } else if (parsed.type === 'done') {
                                    const finalMsg: Message = {
                                        id: parsed.message.id,
                                        messageType: parsed.message.messageType,
                                        contentText: parsed.message.contentText,
                                        imageUrl: parsed.message.imageUrl,
                                        createdAt: parsed.message.createdAt,
                                        expiresAt: parsed.message.expiresAt,
                                        isFromAdmin: parsed.message.isFromAdmin, // server sets true for AI → left/dark/markdown
                                        isLoading: false,
                                    };
                                    setMessages(prev => [...prev, finalMsg]);
                                    setStreamingMessage(null);
                                    // Update token usage from response
                                    if (parsed.weeklyTokensUsed !== undefined) {
                                        setWeeklyTokensUsed(parsed.weeklyTokensUsed);
                                        setWeeklyTokenLimit(parsed.weeklyTokenLimit);
                                    }
                                }
                            } catch {
                                // skip malformed SSE line
                            }
                        }
                    }

                    reader.releaseLock();
                    setAbortController(null);
                } catch (chatError: any) {
                    if (chatError?.name === 'AbortError') {
                        if (fullAccumulated.trim()) {
                            const partialMsg: Message = {
                                id: Date.now(),
                                messageType: 'text',
                                contentText: fullAccumulated + ' (Stopped)',
                                imageUrl: null,
                                createdAt: new Date().toISOString(),
                                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                                isFromAdmin: true,
                                isLoading: false,
                            };
                            setMessages(prev => [...prev, partialMsg]);
                        }
                    } else {
                        console.error('Error fetching AI response:', chatError);
                    }
                    setStreamingMessage(null);
                    setAbortController(null);
                }
            }
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteMessage = async (messageId: number) => {
        if (!confirm('Are you sure you want to delete this message?')) return;

        try {
            const response = await fetch('/api/chatbot/message', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: messageId }),
            });

            if (response.ok) {
                setMessages(prev => prev.filter(msg => msg.id !== messageId));
            } else {
                const error = await response.json();
                alert(error.message || 'Failed to delete message');
            }
        } catch (error) {
            console.error('Error deleting message:', error);
            alert('Error deleting message');
        }
    };

    return (
        <div style={{ height: '100vh', padding: '1rem', boxSizing: 'border-box', background: 'var(--background)' }}>
            <ChatConsole
                messages={messages}
                onSendMessage={handleSendMessage}
                onDeleteMessage={handleDeleteMessage}
                onStopGeneration={handleStopGeneration}
                isLoading={isLoading}
                isFetching={isFetching}
                isAdminView={false}
                title="AI Chatbot Console"
                subtitle="Send messages and images. Messages are stored for 7 days."
                hideHeader={true}
                streamingMessage={streamingMessage}
                weeklyTokensUsed={weeklyTokensUsed}
                weeklyTokenLimit={weeklyTokenLimit}
            />
        </div>
    );
}
