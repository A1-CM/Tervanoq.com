import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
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

    useEffect(() => {
        const handlePopState = () => setPathname(getPathname());
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    useEffect(() => {
        document.title = screen.title;
    }, [screen.title]);

    function navigate(path, search, hash) {
        window.history.pushState({}, '', `${path}${search}${hash}`);
        setPathname(path);
        if (!hash) window.scrollTo(0, 0);
    }

    return <StitchScreen key={screen.source} screen={screen} onNavigate={navigate} />;
}

createRoot(document.getElementById('app')).render(<App />);
