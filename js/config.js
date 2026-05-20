// js/config.js – Configurações do ambiente (não afeta funcionalidade existente)
window.APP_CONFIG = {
    SUPABASE_URL: 'https://seu-projeto.supabase.co', // substitua pelo seu
    SUPABASE_ANON_KEY: 'sua-chave-anon-publica',
    ENABLE_CLOUD_SYNC: false,  // mude para true após configurar Supabase
    ENABLE_MISSIONS: true,
    ENABLE_INSIGHTS: true,
    APP_VERSION: '2.0.0',

// Embeddings (Sentence Transformers via HuggingFace Inference API)
    ENABLE_EMBEDDINGS: true,
    HUGGINGFACE_API_KEY: '', // opcional, obtido em huggingface.co/settings/tokens
    EMBEDDING_MODEL: 'sentence-transformers/all-MiniLM-L6-v2',
    
    // Vector DB (Chroma – modo local ou remoto)
    ENABLE_VECTOR_DB: true,
    CHROMA_URL: 'http://localhost:8000', // se rodar localmente, ou use 'https://chroma.your-server.com'
    
    // Busca acadêmica
    ENABLE_ACADEMIC_SEARCH: true,
    OPENALEX_URL: 'curl "https://api.openalex.org/works?api_key=Ef7UJ1qAzUMqUHGlqq7GHV"',
    
    // Correção gramatical
    ENABLE_GRAMMAR_CHECK: true,
    LANGUAGETOOL_URL: 'https://api.languagetool.org/v2/check',
    
    // Análise linguística avançada (spaCy via API)
    ENABLE_SPACY: true,
    SPACY_URL: 'https://api.examples.com/spacy', // ou use modelo local via JS
    
    // Leitura em voz alta (TTS)
    ENABLE_TTS: true,
    TTS_ENGINE: 'web-speech', // 'coqui' (precisa de servidor) ou 'web-speech'
    
    // Analytics
    ENABLE_ANALYTICS: true,
    POSTHOG_API_KEY: '', // obtido em posthog.com
    POSTHOG_HOST: 'https://app.posthog.com'
};