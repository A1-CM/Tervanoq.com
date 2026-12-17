import React from 'react';
import { createRoot } from 'react-dom/client';
import '../css/app.css';

function App() {
    return (
        <main className="welcome">
            <div className="welcome__topline"><span className="status-dot" /> TERVANOQ · AI OBSERVABILITY</div>
            <section className="welcome__content">
                <p className="eyebrow">Operational clarity, from the first signal</p>
                <h1>See the signal.<br /><em>Resolve with confidence.</em></h1>
                <p className="welcome__summary">
                    Tervanoq brings service health, anomaly detection, and incident context into one calm workspace.
                </p>
                <div className="welcome__status"><span className="status-dot" /> Platform foundation is ready</div>
            </section>
            <footer>Built for the teams who keep systems moving.</footer>
        </main>
    );
}

createRoot(document.getElementById('app')).render(<App />);
