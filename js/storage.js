// js/storage.js
window.StorageAPI = {
    async salvarAnalise(analise) {
        const db = await openDB();
        const tx = db.transaction('analises', 'readwrite');
        tx.objectStore('analises').add({ ...analise, timestamp: Date.now() });
        return tx.complete;
    },
    async listarAnalises() {
        const db = await openDB();
        const store = db.transaction('analises', 'readonly').objectStore('analises');
        return new Promise(resolve => {
            const items = [];
            store.openCursor().onsuccess = e => {
                const cursor = e.target.result;
                if (cursor) { items.push(cursor.value); cursor.continue(); }
                else resolve(items.reverse());
            };
        });
    },
    async salvarProgresso(progress) { /* spaced repetition */ }
};