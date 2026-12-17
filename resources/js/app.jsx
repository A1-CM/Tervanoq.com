import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import AuthPage from './AuthPage.jsx';
import CookieConsentBanner from './CookieConsentBanner.jsx';
import BillingDashboard from './BillingDashboard.jsx';
import BillingSuccess from './BillingSuccess.jsx';
import SiteAssistant from './SiteAssistant.jsx';
import StitchScreen from './stitchScreen.jsx';
import '../css/app.css';

const screens = {
    home: {
        title: 'Tervanoq — AI Observability, Anomaly Detection & Incident Intelligence',
        source: '/screens/tervanoq-home-centered/TervanoqHomeCentered.html',
    },
    anomaly: {
        title: 'Tervanoq — Anomaly Detection & Product Demo',
        source: '/screens/anomaly-demo/AnomalyDetectionDemo.html',
    },
};

function getPathname() {
    const pathname = window.location.pathname.replace(/\/+$/, '');
    return pathname || '/';
}

function App() {
    const [pathname, setPathname] = useState(getPathname);
    const screen = pathname === '/anomaly-demo' ? screens.anomaly : screens.home;
    const title = pathname === '/login'
        ? 'Sign in to Tervanoq'
        : pathname === '/register'
            ? 'Create your Tervanoq account'
            : pathname === '/billing/success'
                ? 'Subscription confirmation — Tervanoq'
                : pathname === '/dashboard'
                    ? 'Billing dashboard — Tervanoq'
                    : screen.title;

    useEffect(() => {
        const handlePopState = () => setPathname(getPathname());
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    useEffect(() => {
        document.title = title;
    }, [title]);

    function navigate(path, search, hash) {
        window.history.pushState({}, '', `${path}${search}${hash}`);
        setPathname(path);
        if (!hash) window.scrollTo(0, 0);
    }

    if (pathname === '/login' || pathname === '/register') {
        return <AuthPage mode={pathname.slice(1)} onNavigate={navigate} />;
    }

    if (pathname === '/billing/success') {
        return <BillingSuccess onNavigate={navigate} />;
    }

    if (pathname === '/dashboard') {
        return <BillingDashboard onNavigate={navigate} />;
    }

    return (
        <>
            <StitchScreen key={screen.source} screen={screen} onNavigate={navigate} />
            {pathname === '/' && <CookieConsentBanner />}
            <SiteAssistant />
        </>
    );
}

createRoot(document.getElementById('app')).render(<App />);
