// js/cloud-sync.js – Sincronização bidirecional (não bloqueia offline)
window.CloudSync = {
    supabase: null,
    initialized: false,

    async init() {
        if (!window.APP_CONFIG?.ENABLE_CLOUD_SYNC) return;
        if (typeof supabase === 'undefined') {
            console.warn('[CloudSync] Supabase client não carregado');
            return;
        }
        this.supabase = supabase.createClient(
            window.APP_CONFIG.SUPABASE_URL,
            window.APP_CONFIG.SUPABASE_ANON_KEY
        );
        this.initialized = true;
        console.log('[CloudSync] Inicializado');
    },

    async syncAnalises() {
        if (!this.initialized) return;
        const analises = await StorageAPI.listarAnalises();
        if (analises.length === 0) return;
        const { data: user } = await this.supabase.auth.getUser();
        if (!user?.user) return;
        for (let analise of analises) {
            await this.supabase.from('analises').upsert({
                id: analise.id,
                user_id: user.user.id,
                texto: analise.texto,
                probabilidade: analise.probabilidade,
                metrics: analise.metrics,
                timestamp: analise.timestamp
            });
        }
        console.log('[CloudSync] Sincronizado', analises.length, 'análises');
    },

    async syncPerfil() {
        if (!this.initialized) return;
        const perfil = await LearningEngine.carregarPerfil();
        const { data: user } = await this.supabase.auth.getUser();
        if (!user?.user) return;
        await this.supabase.from('perfis').upsert({
            user_id: user.user.id,
            perfil: perfil,
            updated_at: new Date()
        });
    },

    async syncTudo() {
        await this.syncAnalises();
        await this.syncPerfil();
    }
};