// js/integrations.js – Inicialização opcional de todos os serviços
window.Integrations = {
    async init() {
        console.log('[Integrations] Inicializando módulos opcionais...');
        
        if (window.Embeddings) await VectorDB.init();
        if (window.AcademicSearch) console.log('[Integrations] AcademicSearch disponível');
        if (window.GrammarCheck) console.log('[Integrations] GrammarCheck disponível');
        if (window.TTS) console.log('[Integrations] TTS disponível');
        if (window.Analytics) await Analytics.init();
        
        console.log('[Integrations] Inicialização concluída');
    }
};