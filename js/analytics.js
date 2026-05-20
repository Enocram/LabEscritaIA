// js/analytics.js – Integração com PostHog
window.Analytics = {
    initialized: false,
    
    async init() {
        if (!window.APP_CONFIG?.ENABLE_ANALYTICS) return;
        if (typeof posthog === 'undefined') {
            console.warn('[Analytics] PostHog não carregado');
            return;
        }
        posthog.init(window.APP_CONFIG.POSTHOG_API_KEY, {
            api_host: window.APP_CONFIG.POSTHOG_HOST,
            capture_pageview: false
        });
        this.initialized = true;
        console.log('[Analytics] Inicializado');
    },
    
    trackEvent(eventName, properties = {}) {
        if (!this.initialized) return;
        posthog.capture(eventName, properties);
    },
    
    trackAnalise(probabilidade, metricas) {
        this.trackEvent('analise_realizada', {
            probabilidade,
            perplexidade: metricas.perplexidade,
            burstiness: metricas.burstiness,
            repeticao: metricas.repeticao
        });
    },
    
    trackTrilhaAtivada(trilhaId, score) {
        this.trackEvent('trilha_ativada', { trilhaId, score });
    }
};