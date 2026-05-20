// js/embeddings.js – Similaridade de texto offline (TF-IDF leve)
window.Embeddings = {
    // Gera um vetor de frequência de termos (simplificado)
    getTermVector(text, vocabulary) {
        const tokens = NLP.tokenize(text.toLowerCase());
        const freq = {};
        for (let t of tokens) {
            if (vocabulary.has(t)) freq[t] = (freq[t] || 0) + 1;
        }
        // Normaliza
        let norm = 0;
        for (let t in freq) norm += freq[t] ** 2;
        norm = Math.sqrt(norm);
        const vector = [];
        for (let term of vocabulary) {
            vector.push((freq[term] || 0) / (norm || 1));
        }
        return vector;
    },
    
    cosineSimilarity(vecA, vecB) {
        let dot = 0, normA = 0, normB = 0;
        for (let i = 0; i < vecA.length; i++) {
            dot += vecA[i] * vecB[i];
            normA += vecA[i] ** 2;
            normB += vecB[i] ** 2;
        }
        return dot / (Math.sqrt(normA) * Math.sqrt(normB));
    },
    
    // Para documentos, usamos uma representação simples: vetor de palavras-chave
    getDocumentVector(text) {
        const tokens = NLP.tokenize(text.toLowerCase());
        const unique = new Set(tokens);
        // Frequência simples
        const freq = {};
        for (let t of tokens) freq[t] = (freq[t] || 0) + 1;
        return { freq, unique };
    },
    
    similarityBetweenDocs(docA, docB) {
        const intersection = new Set([...docA.unique].filter(x => docB.unique.has(x)));
        const union = new Set([...docA.unique, ...docB.unique]);
        return intersection.size / (union.size || 1);
    }
};

// Atualiza o VectorDB para usar essa similaridade
if (typeof VectorDB !== 'undefined') {
    VectorDB.searchSimilar = async function(query, topK = 3) {
        const queryTokens = NLP.tokenize(query.toLowerCase());
        const querySet = new Set(queryTokens);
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
        const scored = all.map(doc => {
            const docTokens = NLP.tokenize((doc.text || '').toLowerCase());
            const docSet = new Set(docTokens);
            const intersection = new Set([...querySet].filter(x => docSet.has(x)));
            const union = new Set([...querySet, ...docSet]);
            const score = intersection.size / (union.size || 1);
            return { ...doc, score };
        });
        scored.sort((a,b) => b.score - a.score);
        return scored.slice(0, topK);
    };
}