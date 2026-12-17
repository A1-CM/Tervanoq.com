import React, { useEffect, useState } from 'react';

const attributeNames = {
    class: 'className',
    for: 'htmlFor',
    viewbox: 'viewBox',
    'stroke-width': 'strokeWidth',
    'stroke-linecap': 'strokeLinecap',
    'stroke-dasharray': 'strokeDasharray',
    'font-family': 'fontFamily',
    'font-size': 'fontSize',
    charset: 'charSet',
    crossorigin: 'crossOrigin',
    autocomplete: 'autoComplete',
    autofocus: 'autoFocus',
    maxlength: 'maxLength',
    colspan: 'colSpan',
    rowspan: 'rowSpan',
    srcset: 'srcSet',
    tabindex: 'tabIndex',
    novalidate: 'noValidate',
};

const booleanAttributes = new Set([
    'autofocus',
    'checked',
    'disabled',
    'hidden',
    'multiple',
    'novalidate',
    'required',
    'selected',
]);

function toReactStyle(styleText) {
    return styleText.split(';').reduce((style, declaration) => {
        const separator = declaration.indexOf(':');
        if (separator < 0) return style;

        const property = declaration.slice(0, separator).trim();
        const value = declaration.slice(separator + 1).trim();
        if (!property || !value) return style;

        const reactProperty = property.startsWith('--')
            ? property
            : property.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

        style[reactProperty] = value;
        return style;
    }, {});
}

function routeHref(href) {
    if (href.startsWith('../anomaly-demo/')) {
        return `/anomaly-demo${href.includes('#') ? href.slice(href.indexOf('#')) : ''}`;
    }

    if (href.startsWith('../tervanoq-home-centered/')) {
        return `/${href.includes('#') ? href.slice(href.indexOf('#')) : ''}`;
    }

    return href;
}

function toReactNode(node, key) {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
    if (node.nodeType !== Node.ELEMENT_NODE) return null;

    const tagName = node.tagName.toLowerCase();
    if (tagName === 'script') return null;

    const props = {};
    for (const attribute of node.attributes) {
        const sourceName = attribute.name.toLowerCase();
        let name = attributeNames[sourceName] || sourceName;

        if (sourceName === 'style') {
            props.style = toReactStyle(attribute.value);
            continue;
        }

        if (sourceName === 'href') {
            props.href = routeHref(attribute.value);
            continue;
        }

        if (node.tagName === 'INPUT' && sourceName === 'value') {
            props.defaultValue = attribute.value;
            continue;
        }

        if (node.tagName === 'OPTION' && sourceName === 'selected') {
            continue;
        }

        props[name] = booleanAttributes.has(sourceName) ? true : attribute.value;
    }

    if (tagName === 'select') {
        const selected = node.querySelector('option[selected]');
        if (selected) props.defaultValue = selected.value;
    }

    const children = Array.from(node.childNodes).map((child, index) =>
        toReactNode(child, `${key}.${index}`),
    ).filter((child) => child !== null);

    return React.createElement(tagName, { ...props, key }, ...children);
}

function parseScreenDocument(source) {
    const documentSource = new DOMParser().parseFromString(source, 'text/html');
    const body = documentSource.body;
    const scripts = Array.from(body.querySelectorAll('script'))
        .map((script) => script.textContent)
        .filter((script) => script.trim());

    return {
        bodyClassName: body.className,
        styles: Array.from(documentSource.head.querySelectorAll('style'))
            .map((style) => style.textContent)
            .filter(Boolean),
        scripts,
        children: Array.from(body.childNodes)
            .map((node, index) => toReactNode(node, String(index)))
            .filter((node) => node !== null),
    };
}

export default function StitchScreen({ screen, onNavigate }) {
    const [page, setPage] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        let active = true;
        setPage(null);
        setError(false);

        fetch(screen.source)
            .then((response) => {
                if (!response.ok) throw new Error(`Screen request failed: ${response.status}`);
                return response.text();
            })
            .then((source) => {
                if (active) setPage(parseScreenDocument(source));
            })
            .catch(() => {
                if (active) setError(true);
            });

        return () => {
            active = false;
        };
    }, [screen.source]);

    useEffect(() => {
        if (!page) return undefined;

        const injectedScripts = page.scripts.map((source) => {
            const script = document.createElement('script');
            script.textContent = `(() => {\n${source}\n})();`;
            document.body.appendChild(script);
            return script;
        });

        return () => injectedScripts.forEach((script) => script.remove());
    }, [page]);

    useEffect(() => {
        if (!page || !window.TERVANOQ_AUTH?.user) return;

        const accountLink = document.querySelector(
            '.screen-root header [data-component-id="button-tertiary"] [data-design-text-token="label-lg"]',
        )?.closest('a');
        if (accountLink) {
            accountLink.href = '/dashboard';
            const accountLabel = accountLink.querySelector('[data-design-text-token="label-lg"]');
            if (accountLabel) accountLabel.textContent = 'Account';
        }
    }, [page]);

    useEffect(() => {
        if (!page) return undefined;

        const root = document.querySelector('.screen-root');
        const form = root?.querySelector('#contact-form');
        if (!root || !form) return undefined;

        const state = window.TERVANOQ_AUTH || {};
        const old = state.old || {};
        const fields = {
            name: root.querySelector('#contact-name'),
            email: root.querySelector('#contact-email'),
            company: root.querySelector('#contact-company'),
            topic: root.querySelector('#contact-topic'),
            message: root.querySelector('#contact-message'),
        };

        Object.entries(fields).forEach(([name, field]) => {
            if (field && old[name] !== null && old[name] !== undefined) field.value = old[name];
        });

        const csrfInput = form.querySelector('input[name="_token"]');
        if (csrfInput) csrfInput.value = state.csrf || '';

        const errorBox = root.querySelector('#contact-errors');
        const errorMessages = ['name', 'email', 'company', 'topic', 'message', 'turnstile', 'contact']
            .flatMap((key) => state.errors?.[key] || []);
        if (errorBox && errorMessages.length) {
            errorBox.textContent = errorMessages.join(' ');
            errorBox.hidden = false;
        }

        const success = root.querySelector('#contact-success');
        const resetButton = root.querySelector('#contact-reset');
        const submitButton = form.querySelector('button[type="submit"]');
        const submitLabel = submitButton?.querySelector('[data-design-text-token="label-lg"]');
        const originalSubmitText = submitLabel?.textContent || submitButton?.textContent || 'Send Message';
        const widget = root.querySelector('#contact-turnstile');
        const widgetStatus = root.querySelector('#contact-turnstile-status');
        const siteKey = state.turnstileSiteKey;
        const successOnLoad = Boolean(state.contactSubmitted);
        let formIsActive = !successOnLoad;
        let disposed = false;
        let widgetId = null;
        let submitting = false;
        let script = document.getElementById('cloudflare-turnstile-api');

        if (successOnLoad && success) {
            form.hidden = true;
            success.hidden = false;
            if (errorBox) errorBox.hidden = true;
        }

        const showWidgetStatus = (message) => {
            if (!widgetStatus) return;
            widgetStatus.textContent = message;
            widgetStatus.hidden = false;
        };

        const renderWidget = () => {
            if (disposed || !formIsActive || widgetId !== null || !window.turnstile || !widget || !siteKey) return;

            try {
                widgetId = window.turnstile.render(widget, {
                    sitekey: siteKey,
                    action: 'contact',
                    theme: 'light',
                    size: 'flexible',
                    'error-callback': () => showWidgetStatus('The security check could not load. Please check your connection and try again.'),
                });
                if (widgetStatus) widgetStatus.hidden = true;
            } catch {
                showWidgetStatus('The security check could not load. Please refresh the page and try again.');
            }
        };

        const handleScriptLoad = () => renderWidget();
        const handleScriptError = () => showWidgetStatus('The security check could not load. Please check your connection and try again.');

        if (!siteKey) {
            if (widget) widget.hidden = true;
            showWidgetStatus('Secure verification is not configured yet. Please email hello@tervanoq.com.');
        } else {
            if (!script) {
                script = document.createElement('script');
                script.id = 'cloudflare-turnstile-api';
                script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
                script.async = true;
                script.defer = true;
                document.head.appendChild(script);
            }

            script.addEventListener('load', handleScriptLoad);
            script.addEventListener('error', handleScriptError);
            renderWidget();
        }

        const handleReset = () => {
            form.reset();
            if (csrfInput) csrfInput.value = state.csrf || '';
            form.hidden = false;
            if (success) success.hidden = true;
            if (errorBox) errorBox.hidden = true;
            formIsActive = true;
            submitting = false;
            if (submitButton) submitButton.disabled = false;
            if (submitLabel) submitLabel.textContent = originalSubmitText;
            form.removeAttribute('aria-busy');

            if (widgetStatus) {
                widgetStatus.hidden = Boolean(siteKey);
                widgetStatus.textContent = siteKey
                    ? ''
                    : 'Secure verification is not configured yet. Please email hello@tervanoq.com.';
            }

            window.requestAnimationFrame(() => {
                if (widgetId !== null && window.turnstile) window.turnstile.reset(widgetId);
                else renderWidget();
            });
        };

        const handleSubmit = async (event) => {
            event.preventDefault();
            if (submitting) return;

            submitting = true;
            if (errorBox) {
                errorBox.textContent = '';
                errorBox.hidden = true;
            }
            if (submitButton) submitButton.disabled = true;
            if (submitLabel) submitLabel.textContent = 'Sending…';
            form.setAttribute('aria-busy', 'true');

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    body: new FormData(form),
                    credentials: 'same-origin',
                });
                const payload = await response.json().catch(() => ({}));
                if (disposed) return;

                if (!response.ok) {
                    const messages = Object.values(payload.errors || {})
                        .flatMap((fieldMessages) => Array.isArray(fieldMessages) ? fieldMessages : [fieldMessages])
                        .filter((message) => typeof message === 'string');
                    const message = messages.length
                        ? messages.join(' ')
                        : payload.message || 'We could not send your message right now. Please try again.';

                    if (errorBox) {
                        errorBox.textContent = message;
                        errorBox.hidden = false;
                        errorBox.focus();
                    }

                    if (payload.errors?.turnstile && widgetId !== null && window.turnstile) {
                        window.turnstile.reset(widgetId);
                    }
                    return;
                }

                if (success) {
                    const successMessage = success.querySelector('p');
                    if (successMessage && payload.message) successMessage.textContent = payload.message;
                    form.hidden = true;
                    success.hidden = false;
                    success.focus();
                }
                formIsActive = false;
            } catch {
                if (!disposed && errorBox) {
                    errorBox.textContent = 'We could not send your message right now. Please check your connection and try again.';
                    errorBox.hidden = false;
                    errorBox.focus();
                }
            } finally {
                if (!disposed) {
                    submitting = false;
                    if (submitButton) submitButton.disabled = false;
                    if (submitLabel) submitLabel.textContent = originalSubmitText;
                    form.removeAttribute('aria-busy');
                }
            }
        };

        form.addEventListener('submit', handleSubmit);
        resetButton?.addEventListener('click', handleReset);

        return () => {
            disposed = true;
            form.removeEventListener('submit', handleSubmit);
            resetButton?.removeEventListener('click', handleReset);
            script?.removeEventListener('load', handleScriptLoad);
            script?.removeEventListener('error', handleScriptError);
            if (widgetId !== null && window.turnstile) window.turnstile.remove(widgetId);
        };
    }, [page]);

    useEffect(() => {
        if (!page) return undefined;

        const root = document.querySelector('.screen-root');
        const nav = root?.querySelector('header nav[aria-label="Primary"]');
        if (!root || !nav) return undefined;

        const activeClasses = [
            'bg-light-surface-container-lowest',
            'text-light-primary',
            'shadow-sm',
        ];
        const sectionLinks = Array.from(nav.querySelectorAll('a[href]'))
            .map((anchor) => {
                const destination = new URL(anchor.href, window.location.href);
                if (destination.origin !== window.location.origin
                    || destination.pathname !== window.location.pathname
                    || !destination.hash) return null;

                const target = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
                if (!target || !root.contains(target)) return null;

                return {
                    anchor,
                    target,
                    originalClasses: new Set(anchor.classList),
                    originalCurrent: anchor.getAttribute('aria-current'),
                };
            })
            .filter(Boolean);

        if (!sectionLinks.length) return undefined;

        let animationFrame = null;
        const updateActiveLink = () => {
            animationFrame = null;
            const header = root.querySelector('header');
            const activationLine = (header?.getBoundingClientRect().bottom ?? 0) + 8;
            let activeTarget = null;
            let activeTargetTop = Number.NEGATIVE_INFINITY;

            sectionLinks.forEach(({ target }) => {
                const top = target.getBoundingClientRect().top;
                if (top <= activationLine && top > activeTargetTop) {
                    activeTarget = target;
                    activeTargetTop = top;
                }
            });

            sectionLinks.forEach(({ anchor, target, originalClasses, originalCurrent }) => {
                const isActive = target === activeTarget;

                activeClasses.forEach((className) => {
                    if (isActive || originalClasses.has(className)) anchor.classList.add(className);
                    else anchor.classList.remove(className);
                });

                if (isActive) anchor.classList.remove('text-light-on-surface-variant');
                else if (originalClasses.has('text-light-on-surface-variant')) {
                    anchor.classList.add('text-light-on-surface-variant');
                }

                if (originalCurrent) anchor.setAttribute('aria-current', originalCurrent);
                else if (isActive) anchor.setAttribute('aria-current', 'location');
                else anchor.removeAttribute('aria-current');
            });
        };

        const scheduleUpdate = () => {
            if (animationFrame === null) {
                animationFrame = window.requestAnimationFrame(updateActiveLink);
            }
        };

        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate);
        scheduleUpdate();

        return () => {
            window.removeEventListener('scroll', scheduleUpdate);
            window.removeEventListener('resize', scheduleUpdate);
            if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
        };
    }, [page]);

    useEffect(() => {
        if (!page || !window.location.hash) return;

        const targetId = decodeURIComponent(window.location.hash.slice(1));
        window.requestAnimationFrame(() => {
            document.getElementById(targetId)?.scrollIntoView();
        });
    }, [page]);

    function handleClick(event) {
        const anchor = event.target.closest('a[href]');
        if (!anchor || anchor.target || event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const destination = new URL(anchor.href, window.location.href);
        if (destination.origin !== window.location.origin) return;
        if (!['/', '/anomaly-demo', '/login', '/register', '/dashboard'].includes(destination.pathname)) return;
        if (destination.pathname === window.location.pathname) return;

        event.preventDefault();
        onNavigate(destination.pathname, destination.search, destination.hash);
    }

    if (error) {
        return <main className="screen-error">The selected Tervanoq screen could not be loaded.</main>;
    }

    if (!page) return <div className="screen-loading" aria-label="Loading Tervanoq screen" />;

    return (
        <div className={`screen-root ${page.bodyClassName}`} onClick={handleClick}>
            {page.styles.map((style, index) => <style key={`screen-style-${index}`}>{style}</style>)}
            {page.children}
        </div>
    );
}
