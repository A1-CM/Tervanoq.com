import React from 'react';
import { FiArrowLeft, FiCheckCircle } from 'react-icons/fi';

export default function BillingSuccess({ onNavigate }) {
    return (
        <main className="billing-result">
            <a href="/" className="billing-result__brand" onClick={(event) => { event.preventDefault(); onNavigate('/'); }}>
                TERVANOQ
            </a>
            <section className="billing-result__card">
                <span className="billing-result__icon"><FiCheckCircle aria-hidden="true" /></span>
                <p className="billing-result__eyebrow">CHECKOUT RETURNED</p>
                <h1>We’re confirming your subscription.</h1>
                <p>If you just finished checkout, Stripe will send a signed billing update. Your account will reflect the subscription after Tervanoq verifies that event.</p>
                <p className="billing-result__note">If this page stays unchanged, contact <a href="mailto:hello@tervanoq.com">hello@tervanoq.com</a> and we’ll help.</p>
                <a href="/" className="billing-result__back" onClick={(event) => { event.preventDefault(); onNavigate('/'); }}>
                    <FiArrowLeft aria-hidden="true" /> Return to Tervanoq
                </a>
            </section>
        </main>
    );
}
