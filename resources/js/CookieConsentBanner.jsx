import React, { useState } from 'react';

const consentCookie = 'tervanoq_cookie_consent';

function readChoice() {
    const entry = document.cookie
        .split('; ')
        .find((cookie) => cookie.startsWith(`${consentCookie}=`));

    if (!entry) return null;

    const value = entry.slice(consentCookie.length + 1);
    return ['accepted', 'essential'].includes(value) ? value : null;
}

export default function CookieConsentBanner() {
    const [choice, setChoice] = useState(readChoice);

    function saveChoice(value) {
        const secure = window.location.protocol === 'https:' ? '; Secure' : '';
        document.cookie = `${consentCookie}=${value}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
        setChoice(value);
    }

    if (choice) return null;

    return (
        <section
            role="region"
            aria-label="Cookie preferences"
            className="fixed inset-x-gutter-md bottom-gutter-md z-50 mx-auto flex max-w-5xl flex-col gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md text-light-on-surface shadow-lg md:inset-x-page-margin md:flex-row md:items-center md:justify-between md:gap-gutter-xl md:p-gutter-lg"
        >
            <div className="max-w-2xl">
                <h2 className="font-title text-title-md">Cookie preferences</h2>
                <p className="mt-gutter-xs font-body text-body-sm text-light-on-surface-variant">
                    Essential cookies keep sign-in and form protection working. We do not use analytics or advertising cookies right now.
                </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-gutter-sm">
                <button
                    type="button"
                    onClick={() => saveChoice('essential')}
                    className="rounded px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low hover:text-light-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                    Essential only
                </button>
                <button
                    type="button"
                    onClick={() => saveChoice('accepted')}
                    className="rounded bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-md text-light-on-primary transition-colors hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                    Accept
                </button>
            </div>
        </section>
    );
}
