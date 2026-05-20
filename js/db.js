// js/db.js
const DB_NAME = 'LabEscritaDB';
const DB_VERSION = 1;
let dbInstance = null;

function openDB() {
    return new Promise((resolve, reject) => {
        if (dbInstance) return resolve(dbInstance);
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => { dbInstance = request.result; resolve(dbInstance); };
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('analises')) {
                db.createObjectStore('analises', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('aprendizado')) {
                db.createObjectStore('aprendizado', { keyPath: 'skill' });
            }
        };
    });
}

async function deleteAnalise(id) {
    const db = await openDB();
    const tx = db.transaction('analises', 'readwrite');
    tx.objectStore('analises').delete(id);
    return tx.complete;
}

async function deleteAllAnalises() {
    const db = await openDB();
    const tx = db.transaction('analises', 'readwrite');
    tx.objectStore('analises').clear();
    return tx.complete;
}

window.DB = { openDB, getDb: () => dbInstance, deleteAnalise, deleteAllAnalises };