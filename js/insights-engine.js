// js/insights-engine.js – Análise longitudinal
window.InsightsEngine = {
    async detectarPadroes() {
        const analises = await StorageAPI.listarAnalises();
        if (analises.length < 3) return null;
        let somaProb = 0;
        let tendencia = 0;
        for (let i = 0; i < analises.length; i++) {
            somaProb += analises[i].probabilidade;
            if (i > 0) tendencia += analises[i].probabilidade - analises[i-1].probabilidade;
        }
        const mediaProb = somaProb / analises.length;
        const tendenciaMedia = tendencia / (analises.length - 1);
        let recomendacao = '';
        if (tendenciaMedia > 5) recomendacao = 'Sua escrita está se tornando mais artificial. Revisite a trilha de Clareza e Naturalidade.';
        else if (tendenciaMedia < -5) recomendacao = 'Parabéns! Sua naturalidade está melhorando.';
        else recomendacao = 'Mantenha a prática constante.';
        return {
            totalAnalises: analises.length,
            mediaArtificialidade: mediaProb,
            tendencia: tendenciaMedia,
            recomendacao
        };
    },

    async sugerirTrilhaPrioritaria() {
        const perfil = await LearningEngine.carregarPerfil();
        let piorId = null;
        let piorScore = 101;
        for (let [id, score] of Object.entries(perfil.trilhas)) {
            if (score < piorScore && score < 70) {
                piorScore = score;
                piorId = id;
            }
        }
        if (!piorId) return null;
        const trilha = TrilhasData.trilhas.find(t => t.id === piorId);
        return {
            trilhaId: piorId,
            nome: trilha.nome,
            icone: trilha.icone,
            score: piorScore,
            sugestao: `Sua maior fragilidade está em ${trilha.nome} (${piorScore}%). Acesse a aba Aprendizagem para exercícios específicos.`
        };
    }
};