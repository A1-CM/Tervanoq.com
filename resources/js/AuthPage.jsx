import React from 'react';
import { FcGoogle } from 'react-icons/fc';

function BrandMark() {
    return (
        <svg width="32" height="32" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" rx="6" className="fill-light-primary" />
            <path d="M7 9H21M14 9V20M9.5 14.5H18.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <circle cx="18.5" cy="14.5" r="2" className="fill-light-secondary-container" />
        </svg>
    );
}

function FieldError({ id, message }) {
    if (!message) return null;

    return <p id={id} role="alert" className="mt-1.5 text-sm text-light-error">{message}</p>;
}

export default function AuthPage({ mode, onNavigate }) {
    const isRegister = mode === 'register';
    const context = window.TERVANOQ_AUTH || {};
    const errors = context.errors || {};
    const user = context.user;
    const emailError = errors.email?.[0];
    const nameError = errors.name?.[0];
    const passwordError = errors.password?.[0];
    const confirmError = errors.password_confirmation?.[0];
    const googleError = errors.google?.[0];

    function navigateTo(path) {
        return (event) => {
            event.preventDefault();
            onNavigate(path, '', '');
        };
    }

    return (
        <main className="auth-shell flex min-h-screen flex-col bg-light-surface font-body text-light-on-surface">
            <header className="flex h-20 items-center justify-between px-gutter-md md:px-page-margin">
                <a href="/" onClick={navigateTo('/')} className="flex items-center gap-gutter-sm rounded text-light-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-primary">
                    <BrandMark />
                    <span className="font-title text-title-lg tracking-tight">Tervanoq</span>
                </a>
                <a href="/" onClick={navigateTo('/')} className="font-label text-label-md text-light-on-surface-variant transition-colors hover:text-light-primary">
                    Back to website
                </a>
            </header>

            <div className="mx-auto grid w-full max-w-[1240px] flex-1 items-center gap-gutter-xl px-gutter-md pb-section-lg pt-gutter-lg md:px-page-margin lg:grid-cols-[1.05fr_0.95fr]">
                <aside className="hidden min-h-[580px] flex-col justify-between overflow-hidden rounded-xl bg-light-primary p-section-lg text-light-on-primary lg:flex">
                    <div>
                        <span className="inline-flex items-center gap-gutter-xs rounded-full border border-white/25 bg-white/10 px-gutter-md py-gutter-sm font-mono text-mono-sm">
                            <span className="h-2 w-2 rounded-full bg-light-primary-container" />
                            SIGNAL INTELLIGENCE
                        </span>
                        <h1 className="mt-section-lg max-w-xl font-display text-display-lg text-balance">
                            {user ? 'Your operations, in focus.' : 'Find the signal. Act with confidence.'}
                        </h1>
                        <p className="mt-gutter-lg max-w-lg text-body-lg text-white/80">
                            See system health, anomalies, and incident context in one calm workspace built for the teams who keep services moving.
                        </p>
                    </div>

                    <div className="rounded-lg border border-white/20 bg-white/10 p-gutter-lg backdrop-blur-sm">
                        <div className="flex items-center justify-between gap-gutter-md">
                            <div>
                                <p className="font-mono text-mono-sm text-white/70">ALERT COMPRESSION</p>
                                <p className="mt-gutter-xs font-title text-title-md">Noisy alerts, one clear answer</p>
                            </div>
                            <span className="rounded-full bg-white/15 px-gutter-sm py-gutter-xs font-mono text-mono-sm">LIVE SIGNAL</span>
                        </div>
                        <div className="mt-gutter-lg flex items-end gap-gutter-sm" aria-hidden="true">
                            {[36, 58, 42, 78, 52, 88, 64, 100, 44, 72, 48, 92, 60, 80, 38, 70].map((height, index) => (
                                <span key={index} className="flex-1 rounded-t-sm bg-white/35" style={{ height: `${height}px` }} />
                            ))}
                        </div>
                        <div className="mt-gutter-md flex items-center justify-between border-t border-white/20 pt-gutter-md font-mono text-mono-sm text-white/75">
                            <span>1,420 alerts</span>
                            <span aria-hidden="true">→</span>
                            <span>1 correlated incident</span>
                        </div>
                    </div>
                </aside>

                <section className="mx-auto w-full max-w-[500px] rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm md:p-section-lg">
                    {user ? (
                        <>
                            <span className="font-mono text-mono-sm text-light-primary">WORKSPACE ACCESS</span>
                            <h2 className="mt-gutter-sm font-display text-headline-lg">You’re signed in.</h2>
                            <p className="mt-gutter-sm text-body-md text-light-on-surface-variant">
                                Your account is <strong className="font-label text-light-on-surface">{user.email}</strong>.
                            </p>
                            <a href="/" onClick={navigateTo('/')} className="mt-gutter-xl inline-flex w-full justify-center rounded bg-light-primary px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container">
                                Return to Tervanoq
                            </a>
                            <form method="post" action="/logout" className="mt-gutter-sm">
                                <input type="hidden" name="_token" value={context.csrf || ''} />
                                <button type="submit" className="inline-flex w-full justify-center rounded px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low hover:text-light-primary">
                                    Sign out
                                </button>
                            </form>
                        </>
                    ) : (
                        <>
                            <span className="font-mono text-mono-sm text-light-primary">SECURE WORKSPACE ACCESS</span>
                            <h2 className="mt-gutter-sm font-display text-headline-lg">
                                {isRegister ? 'Create your account' : 'Welcome back'}
                            </h2>
                            <p className="mt-gutter-sm text-body-md text-light-on-surface-variant">
                                {isRegister
                                    ? 'Set up your Tervanoq workspace access.'
                                    : 'Sign in to continue to your observability workspace.'}
                            </p>
                            <FieldError id="google-error" message={googleError} />

                            <a href="/auth/google/redirect" className="mt-gutter-xl inline-flex w-full items-center justify-center gap-gutter-sm rounded border border-light-outline-variant bg-light-surface px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">
                                <FcGoogle size={20} aria-hidden="true" />
                                Continue with Google
                            </a>

                            <div className="mt-gutter-lg flex items-center gap-gutter-md text-light-on-surface-variant" aria-hidden="true">
                                <span className="h-px flex-1 bg-light-outline-variant" />
                                <span className="font-mono text-mono-sm">OR USE EMAIL</span>
                                <span className="h-px flex-1 bg-light-outline-variant" />
                            </div>

                            <form method="post" action={isRegister ? '/register' : '/login'} className="mt-gutter-lg space-y-gutter-md">
                                <input type="hidden" name="_token" value={context.csrf || ''} />

                                {isRegister && (
                                    <div>
                                        <label htmlFor="name" className="mb-gutter-xs block font-label text-label-md">Full name</label>
                                        <input
                                            id="name"
                                            name="name"
                                            type="text"
                                            autoComplete="name"
                                            required
                                            autoFocus
                                            defaultValue={context.old?.name || ''}
                                            aria-invalid={Boolean(nameError)}
                                            aria-describedby={nameError ? 'name-error' : undefined}
                                            className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface outline-none transition focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                                        />
                                        <FieldError id="name-error" message={nameError} />
                                    </div>
                                )}

                                <div>
                                    <label htmlFor="email" className="mb-gutter-xs block font-label text-label-md">Work email</label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        autoFocus={!isRegister}
                                        required
                                        defaultValue={context.old?.email || ''}
                                        aria-invalid={Boolean(emailError)}
                                        aria-describedby={emailError ? 'email-error' : undefined}
                                        className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface outline-none transition focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                                    />
                                    <FieldError id="email-error" message={emailError} />
                                </div>

                                <div>
                                    <label htmlFor="password" className="mb-gutter-xs block font-label text-label-md">Password</label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        autoComplete={isRegister ? 'new-password' : 'current-password'}
                                        minLength={isRegister ? 12 : undefined}
                                        required
                                        aria-invalid={Boolean(passwordError)}
                                        aria-describedby={passwordError ? 'password-error' : isRegister ? 'password-hint' : undefined}
                                        className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface outline-none transition focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                                    />
                                    {isRegister
                                        ? <p id="password-hint" className="mt-1.5 text-sm text-light-on-surface-variant">At least 12 characters, including upper and lowercase letters and a number.</p>
                                        : null}
                                    <FieldError id="password-error" message={passwordError} />
                                </div>

                                {isRegister && (
                                    <div>
                                        <label htmlFor="password_confirmation" className="mb-gutter-xs block font-label text-label-md">Confirm password</label>
                                        <input
                                            id="password_confirmation"
                                            name="password_confirmation"
                                            type="password"
                                            autoComplete="new-password"
                                            minLength={12}
                                            required
                                            aria-invalid={Boolean(confirmError)}
                                            aria-describedby={confirmError ? 'password-confirmation-error' : undefined}
                                            className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface outline-none transition focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                                        />
                                        <FieldError id="password-confirmation-error" message={confirmError} />
                                    </div>
                                )}

                                {!isRegister && (
                                    <label className="flex items-center gap-gutter-sm text-body-sm text-light-on-surface-variant">
                                        <input type="checkbox" name="remember" value="1" className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary" />
                                        Remember me
                                    </label>
                                )}

                                <button type="submit" className="inline-flex w-full justify-center rounded bg-light-primary px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">
                                    {isRegister ? 'Create account' : 'Sign in'}
                                </button>
                            </form>

                            <p className="mt-gutter-xl border-t border-light-outline-variant pt-gutter-lg text-center text-body-sm text-light-on-surface-variant">
                                {isRegister ? 'Already have an account?' : 'New to Tervanoq?'}{' '}
                                <a
                                    href={isRegister ? '/login' : '/register'}
                                    className="font-label text-light-primary underline-offset-4 hover:underline"
                                >
                                    {isRegister ? 'Sign in' : 'Create an account'}
                                </a>
                            </p>
                        </>
                    )}
                </section>
            </div>

            <footer className="px-gutter-md pb-gutter-lg text-center font-mono text-mono-sm text-light-on-surface-variant md:px-page-margin">
                Your workspace signals remain protected.
            </footer>
        </main>
    );
}
