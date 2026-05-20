// js/missions.js – Sistema de conquistas locais
window.Missions = {
    missoes: [
        { id: 'primeira_analise', nome: 'Primeira Análise', descricao: 'Analise seu primeiro texto', condicao: (analises) => analises.length >= 1, badge: '🔍' },
        { id: '10_analises', nome: 'Pesquisador Persistente', descricao: 'Realize 10 análises', condicao: (analises) => analises.length >= 10, badge: '🏅' },
        { id: 'escrita_natural', nome: 'Estilo Natural', descricao: 'Alcance menos de 30% de artificialidade', condicao: (ultimaProb) => ultimaProb <= 30, badge: '🌿' },
        { id: 'mestre_trilhas', nome: 'Mestre das Trilhas', descricao: 'Complete 3 trilhas com score > 70', condicao: (perfil) => Object.values(perfil.trilhas).filter(s => s > 70).length >= 3, badge: '🏆' }
    ],

    async verificarMissoes() {
        const analises = await StorageAPI.listarAnalises();
        const perfil = await LearningEngine.carregarPerfil();
        const ultimaProb = analises.length > 0 ? analises[0].probabilidade : 100;
        let conquistas = await this.getConquistas();
        let novas = [];
        for (let missao of this.missoes) {
            if (!conquistas.includes(missao.id)) {
                let cumprida = false;
                if (missao.id === 'primeira_analise') cumprida = missao.condicao(analises);
                else if (missao.id === '10_analises') cumprida = missao.condicao(analises);
                else if (missao.id === 'escrita_natural') cumprida = missao.condicao(ultimaProb);
                else if (missao.id === 'mestre_trilhas') cumprida = missao.condicao(perfil);
                if (cumprida) {
                    conquistas.push(missao.id);
                    novas.push(missao);
                }
            }
        }
        if (novas.length) {
            await this.salvarConquistas(conquistas);
            Utils.showToast(`🎉 Nova conquista: ${novas.map(m => m.badge + ' ' + m.nome).join(', ')}`, 'success');
        }
        return conquistas;
    },

    async getConquistas() {
        const db = await openDB();
        const tx = db.transaction('aprendizado', 'readonly');
        const store = tx.objectStore('aprendizado');
        return new Promise((resolve) => {
            const req = store.get('missoes');
            req.onsuccess = () => resolve(req.result?.valor || []);
            req.onerror = () => resolve([]);
        });
    },

    async salvarConquistas(conquistas) {
        const db = await openDB();
        const tx = db.transaction('aprendizado', 'readwrite');
        const store = tx.objectStore('aprendizado');
        store.put({ skill: 'missoes', valor: conquistas });
        return tx.complete;
    }
};