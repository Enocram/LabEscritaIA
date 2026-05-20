// js/vector-db.js
window.VectorDB = {
    initialized: false,
    
    async init() {
        if (!window.APP_CONFIG?.ENABLE_VECTOR_DB) return;
        this.initialized = true;
        console.log('[VectorDB] Inicializado (IndexedDB)');
    },
    
    // Adicionar documento com embedding (chamar após cada análise)
    async addDocument(id, text, metadata = {}) {
        if (!this.initialized) return false;
        // Gerar embedding via HuggingFace (se disponível)
        const embedding = await Embeddings.getEmbedding(text);
        if (!embedding) return false;
        
        const db = await openDB();
        const tx = db.transaction('analises', 'readwrite');
        const store = tx.objectStore('analises');
        const doc = { 
            id, 
            text: text.slice(0, 2000), 
            embedding, 
            metadata, 
            timestamp: Date.now() 
        };
        store.put(doc);
        await tx.complete;
        return true;
    },
    
    // Buscar textos semanticamente similares
    async searchSimilar(query, topK = 3) {
        if (!this.initialized) return [];
        const queryEmbedding = await Embeddings.getEmbedding(query);
        if (!queryEmbedding) return [];
        
        const db = await openDB();
        const store = db.transaction('analises', 'readonly').objectStore('analises');
        const all = await new Promise(resolve => {
            const items = [];
            store.openCursor().onsuccess = e => {
                const cursor = e.target.result;
                if (cursor) { items.push(cursor.value); cursor.continue(); }
                else resolve(items);
            };
        });
        // Filtra documentos que têm embedding
        const withEmbedding = all.filter(doc => doc.embedding && doc.embedding.length);
        const scored = withEmbedding.map(doc => ({
            ...doc,
            score: Embeddings.cosineSimilarity(queryEmbedding, doc.embedding)
        }));
        scored.sort((a,b) => b.score - a.score);
        return scored.slice(0, topK);
    }
};