import React, { useEffect, useRef, useState } from 'react';
import { FiArrowUpRight, FiMessageCircle, FiSend, FiX } from 'react-icons/fi';
import '../css/site-assistant.css';

const suggestions = [
    'How does Tervanoq reduce alert noise?',
    'What is included in Growth?',
    'How does the anomaly demo work?',
];

export default function SiteAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([
        {
            id: 'welcome',
            role: 'assistant',
            content: 'Hi, I can help with Tervanoq’s product, plans, and demo.',
        },
    ]);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState('');
    const transcriptRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        transcriptRef.current?.scrollTo({
            top: transcriptRef.current.scrollHeight,
            behavior: 'smooth',
        });
    }, [messages, isOpen]);

    useEffect(() => {
        if (isOpen) inputRef.current?.focus();
    }, [isOpen]);

    async function sendMessage(value = message) {
        const question = value.trim();
        if (!question || isSending) return;

        setMessage('');
        setError('');
        setIsSending(true);
        setMessages((current) => [...current, {
            id: `visitor-${Date.now()}`,
            role: 'user',
            content: question,
        }]);

        try {
            const response = await fetch('/assistant/chat', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                body: JSON.stringify({
                    message: question,
                    history: messages
                        .filter((item) => item.id !== 'welcome')
                        .slice(-8)
                        .map(({ role, content }) => ({ role, content })),
                }),
            });
            const result = await response.json();

            if (!response.ok || typeof result.answer !== 'string') {
                throw new Error(result.message || 'The assistant is temporarily unavailable.');
            }

            setMessages((current) => [...current, {
                id: `assistant-${Date.now()}`,
                role: 'assistant',
                content: result.answer,
            }]);
        } catch (sendError) {
            setError(sendError.message || 'Please try again in a moment.');
        } finally {
            setIsSending(false);
            inputRef.current?.focus();
        }
    }

    return (
        <div className="site-assistant">
            {isOpen && (
                <section id="site-assistant-panel" className="site-assistant__panel" role="dialog" aria-modal="false" aria-labelledby="site-assistant-title">
                    <header className="site-assistant__header">
                        <div>
                            <span className="site-assistant__eyebrow">TERVANOQ SUPPORT</span>
                            <h2 id="site-assistant-title">Ask about the product</h2>
                            <p>Public product and plan information</p>
                        </div>
                        <button className="site-assistant__icon-button" type="button" onClick={() => setIsOpen(false)} aria-label="Close assistant">
                            <FiX aria-hidden="true" />
                        </button>
                    </header>

                    <div className="site-assistant__transcript" ref={transcriptRef} aria-live="polite" aria-relevant="additions text">
                        {messages.map((item) => (
                            <div className={`site-assistant__message site-assistant__message--${item.role}`} key={item.id}>
                                {item.content}
                            </div>
                        ))}
                        {isSending && <div className="site-assistant__typing" role="status">Thinking…</div>}
                    </div>

                    {messages.length === 1 && (
                        <div className="site-assistant__suggestions" aria-label="Suggested questions">
                            {suggestions.map((suggestion) => (
                                <button type="button" key={suggestion} disabled={isSending} onClick={() => sendMessage(suggestion)}>
                                    {suggestion}<FiArrowUpRight aria-hidden="true" />
                                </button>
                            ))}
                        </div>
                    )}

                    {error && <p className="site-assistant__error" role="alert">{error}</p>}

                    <form className="site-assistant__composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
                        <label className="sr-only" htmlFor="site-assistant-message">Ask a question</label>
                        <input
                            id="site-assistant-message"
                            ref={inputRef}
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                            maxLength={1500}
                            placeholder="Ask a question…"
                            autoComplete="off"
                            disabled={isSending}
                        />
                        <button type="submit" aria-label="Send message" disabled={!message.trim() || isSending}>
                            <FiSend aria-hidden="true" />
                        </button>
                    </form>
                    <p className="site-assistant__privacy">Messages are sent to Groq for a reply and are not saved by Tervanoq. Please don’t share sensitive information.</p>
                </section>
            )}

            <button
                className="site-assistant__launcher"
                type="button"
                aria-expanded={isOpen}
                aria-controls={isOpen ? 'site-assistant-panel' : undefined}
                onClick={() => setIsOpen((open) => !open)}
            >
                {isOpen ? <FiX aria-hidden="true" /> : <FiMessageCircle aria-hidden="true" />}
                <span>{isOpen ? 'Close' : 'Ask Tervanoq'}</span>
            </button>
        </div>
    );
}
