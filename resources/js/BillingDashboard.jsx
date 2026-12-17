import React, { useCallback, useEffect, useState } from 'react';
import { FiArrowLeft, FiArrowUpRight, FiCreditCard, FiRefreshCw } from 'react-icons/fi';

const auth = window.TERVANOQ_AUTH || {};

const statusLabels = {
    active: 'Active',
    trialing: 'Trial',
    pending: 'Confirming',
    incomplete: 'Payment incomplete',
    incomplete_expired: 'Checkout expired',
    past_due: 'Payment overdue',
    unpaid: 'Payment failed',
    canceled: 'Canceled',
    paused: 'Paused',
};

function statusTone(status) {
    if (['active', 'trialing'].includes(status)) return 'active';
    if (['incomplete', 'past_due', 'unpaid'].includes(status)) return 'attention';
    return 'neutral';
}

function formatDate(value) {
    if (!value) return 'Not available';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not available';
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

function paymentMessage(status) {
    if (status === 'payment_failed') return 'The latest payment failed. Update your payment method in the billing portal.';
    if (status === 'action_required') return 'The latest payment needs your attention. Open the billing portal to complete it.';
    if (status === 'paid') return 'Your latest invoice is paid.';
    return null;
}

export default function BillingDashboard({ onNavigate }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [portalLoading, setPortalLoading] = useState(false);
    const [portalError, setPortalError] = useState('');
    const [refreshToken, setRefreshToken] = useState(0);

    const loadSubscriptions = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch('/billing/subscriptions', {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
                cache: 'no-store',
            });
            const result = await response.json();

            if (!response.ok) throw new Error(result.message || 'Billing details could not be loaded.');
            setData(result);
        } catch (requestError) {
            setError(requestError.message || 'Billing details could not be loaded.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSubscriptions();
    }, [loadSubscriptions, refreshToken]);

    useEffect(() => {
        if (!data?.subscriptions?.some((subscription) => subscription.status === 'pending')) return undefined;

        const timer = window.setInterval(() => setRefreshToken((value) => value + 1), 3000);
        return () => window.clearInterval(timer);
    }, [data]);

    async function openBillingPortal() {
        setPortalLoading(true);
        setPortalError('');

        try {
            const response = await fetch('/billing/portal', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': auth.csrf || '',
                },
                credentials: 'same-origin',
                body: '{}',
            });
            const result = await response.json();

            if (!response.ok || !result.url) throw new Error(result.message || 'Billing management is unavailable.');
            window.location.assign(result.url);
        } catch (requestError) {
            setPortalError(requestError.message || 'Billing management is unavailable.');
            setPortalLoading(false);
        }
    }

    function goHome(event) {
        event.preventDefault();
        onNavigate('/', '', '');
    }

    return (
        <main className="billing-dashboard">
            <header className="billing-dashboard__header">
                <a href="/" className="billing-dashboard__brand" onClick={goHome}>TERVANOQ</a>
                <div className="billing-dashboard__account">
                    <span>{auth.user?.name || auth.user?.email || 'Your account'}</span>
                    <form method="post" action="/logout">
                        <input type="hidden" name="_token" value={auth.csrf || ''} />
                        <button type="submit">Sign out</button>
                    </form>
                </div>
            </header>

            <div className="billing-dashboard__content">
                <a href="/" className="billing-dashboard__back" onClick={goHome}>
                    <FiArrowLeft aria-hidden="true" /> Back to Tervanoq
                </a>

                <div className="billing-dashboard__heading">
                    <div>
                        <p className="billing-dashboard__eyebrow">ACCOUNT OVERVIEW</p>
                        <h1>Your billing</h1>
                        <p className="billing-dashboard__intro">Manage your subscription and keep payment details up to date.</p>
                    </div>
                    <div className="billing-dashboard__actions">
                        <button
                            type="button"
                            className="billing-dashboard__refresh"
                            onClick={() => setRefreshToken((value) => value + 1)}
                            disabled={loading}
                        >
                            <FiRefreshCw aria-hidden="true" /> Refresh
                        </button>
                        <button
                            type="button"
                            className="billing-dashboard__portal"
                            onClick={openBillingPortal}
                            disabled={!data?.can_manage_billing || portalLoading}
                        >
                            <FiCreditCard aria-hidden="true" />
                            {portalLoading ? 'Opening billing…' : 'Manage billing'}
                            <FiArrowUpRight aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {portalError && <p className="billing-dashboard__alert" role="alert">{portalError}</p>}

                {loading ? (
                    <div className="billing-dashboard__state" role="status">Loading your billing details…</div>
                ) : error ? (
                    <div className="billing-dashboard__state billing-dashboard__state--error" role="alert">
                        <p>{error}</p>
                        <button type="button" onClick={() => setRefreshToken((value) => value + 1)}>
                            <FiRefreshCw aria-hidden="true" /> Try again
                        </button>
                    </div>
                ) : data?.subscriptions?.length ? (
                    <div className="billing-dashboard__subscriptions">
                        {data.subscriptions.map((subscription, index) => {
                            const payment = paymentMessage(subscription.latest_invoice_status);
                            const date = subscription.ends_at || subscription.current_period_ends_at;

                            return (
                                <article className="billing-dashboard__card" key={`${subscription.plan}-${index}`}>
                                    <div className="billing-dashboard__card-top">
                                        <div>
                                            <p className="billing-dashboard__label">SUBSCRIPTION {data.subscriptions.length > 1 ? index + 1 : ''}</p>
                                            <h2>{subscription.plan}{subscription.interval ? <span> / {subscription.interval.toLowerCase()}</span> : null}</h2>
                                        </div>
                                        <span className={`billing-dashboard__status billing-dashboard__status--${statusTone(subscription.status)}`}>
                                            {statusLabels[subscription.status] || subscription.status.replaceAll('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="billing-dashboard__details">
                                        <div>
                                            <span className="billing-dashboard__label">{subscription.ends_at ? 'Access through' : 'Next billing date'}</span>
                                            <strong>{formatDate(date)}</strong>
                                        </div>
                                        <div>
                                            <span className="billing-dashboard__label">Latest invoice</span>
                                            <strong>{subscription.latest_invoice_status?.replaceAll('_', ' ') || 'No invoice update yet'}</strong>
                                        </div>
                                    </div>
                                    {payment && <p className="billing-dashboard__payment-alert">{payment}</p>}
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <section className="billing-dashboard__empty">
                        <span className="billing-dashboard__empty-icon"><FiCreditCard aria-hidden="true" /></span>
                        <p className="billing-dashboard__label">NO SUBSCRIPTION YET</p>
                        <h2>Choose a plan when you’re ready.</h2>
                        <p>Your subscription and payment details will appear here after checkout.</p>
                        <a href="/#pricing" onClick={(event) => { event.preventDefault(); onNavigate('/', '', '#pricing'); }}>
                            Explore plans <FiArrowUpRight aria-hidden="true" />
                        </a>
                    </section>
                )}

                <footer className="billing-dashboard__footer">
                    Questions about billing? <a href="mailto:hello@tervanoq.com">Contact Tervanoq support</a>.
                </footer>
            </div>
        </main>
    );
}
