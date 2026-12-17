import React, { useEffect, useState } from 'react';
import { FiArrowRight, FiCheckCircle, FiClock, FiRefreshCw } from 'react-icons/fi';

function formatStatus(status) {
    return (status || 'pending').replaceAll('_', ' ');
}

export default function BillingSuccess({ onNavigate }) {
    const sessionId = new URLSearchParams(window.location.search).get('session_id');
    const hasValidSessionId = typeof sessionId === 'string' && sessionId.startsWith('cs_');
    const [phase, setPhase] = useState(hasValidSessionId ? 'checking' : 'missing');
    const [subscription, setSubscription] = useState(null);
    const [retryToken, setRetryToken] = useState(0);

    useEffect(() => {
        let active = true;
        let timer;

        if (!hasValidSessionId) {
            setPhase('missing');
            return undefined;
        }

        setPhase('checking');
        setSubscription(null);
        let attempts = 0;

        const checkStatus = async () => {
            attempts += 1;

            try {
                const response = await fetch(`/billing/checkout/status?session_id=${encodeURIComponent(sessionId)}`, {
                    headers: { Accept: 'application/json' },
                    credentials: 'same-origin',
                    cache: 'no-store',
                });

                if (!active) return;
                if ([401, 403, 422].includes(response.status)) {
                    setPhase('missing');
                    return;
                }
                if (!response.ok) throw new Error('Unable to check checkout status.');
                const result = await response.json();

                if (!active) return;
                if (result.state === 'confirmed') {
                    setSubscription(result.subscription);
                    setPhase('confirmed');
                    return;
                }
            } catch {
                // A temporary request failure should not end confirmation polling.
            }

            if (!active) return;
            if (attempts >= 30) {
                setPhase('delayed');
                return;
            }

            timer = window.setTimeout(checkStatus, 2000);
        };

        checkStatus();

        return () => {
            active = false;
            window.clearTimeout(timer);
        };
    }, [hasValidSessionId, sessionId, retryToken]);

    const confirmed = phase === 'confirmed';
    const delayed = phase === 'delayed';
    const missing = phase === 'missing';

    function goToDashboard(event) {
        event.preventDefault();
        onNavigate('/dashboard', '', '');
    }

    return (
        <main className="billing-result">
            <a href="/" className="billing-result__brand">TERVANOQ</a>
            <section className="billing-result__card" aria-live="polite">
                <span className={`billing-result__icon${confirmed ? ' billing-result__icon--confirmed' : ''}`}>
                    {confirmed ? <FiCheckCircle aria-hidden="true" /> : <FiClock aria-hidden="true" />}
                </span>
                <p className="billing-result__eyebrow">
                    {confirmed ? 'SUBSCRIPTION UPDATE RECEIVED' : delayed ? 'STILL CONFIRMING' : missing ? 'CHECKOUT REFERENCE MISSING' : 'VERIFYING CHECKOUT'}
                </p>
                <h1>
                    {confirmed
                        ? (['active', 'trialing'].includes(subscription?.status)
                            ? 'Your subscription is confirmed.'
                            : 'Your billing update has arrived.')
                        : delayed
                            ? 'This is taking longer than expected.'
                            : missing
                                ? 'We couldn’t match this checkout.'
                                : 'We’re confirming your subscription.'}
                </h1>
                <p>
                    {confirmed
                        ? `Stripe has updated your account. Current status: ${formatStatus(subscription?.status)}.`
                        : delayed
                            ? 'Your checkout may still be processing. You can retry the check or open your dashboard to see the latest account status.'
                            : missing
                                ? 'Open your dashboard to see your current billing information. If you just checked out, sign in with the account you used.'
                                : 'We’re waiting for Stripe’s signed billing update. This page will update automatically when your subscription is recorded.'}
                </p>
                {confirmed && subscription?.latest_invoice_status && subscription.latest_invoice_status !== 'paid' && (
                    <p className="billing-result__note">
                        Latest payment update: {formatStatus(subscription.latest_invoice_status)}. Check your dashboard for next steps.
                    </p>
                )}
                {delayed && sessionId && (
                    <button type="button" className="billing-result__retry" onClick={() => setRetryToken((value) => value + 1)}>
                        <FiRefreshCw aria-hidden="true" /> Check again
                    </button>
                )}
                <a href="/dashboard" className="billing-result__back" onClick={goToDashboard}>
                    Go to billing dashboard <FiArrowRight aria-hidden="true" />
                </a>
                <p className="billing-result__support">Need help? <a href="mailto:hello@tervanoq.com">hello@tervanoq.com</a></p>
            </section>
        </main>
    );
}
