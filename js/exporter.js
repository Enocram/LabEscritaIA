// js/exporter.js – Exporta análise atual ou histórico completo
window.Exporter = {
    downloadBlob(content, filename, mimeType = 'text/plain') {
        const blob = new Blob([content], { type: mimeType });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
        URL.revokeObjectURL(link.href);
    },

    exportarAnaliseAtual(texto, resultado) {
        const conteudo = `LABESCRITAIA – RELATÓRIO DE ANÁLISE
Data: ${new Date().toLocaleString()}
Probabilidade de artificialidade: ${resultado.probabilidade}%
Classificação: ${resultado.classificacao}

Métricas:
- Perplexidade: ${resultado.metricas.perplexidade}
- Burstiness: ${resultado.metricas.burstiness}
- Repetição: ${resultado.metricas.repeticao}
- Uniformidade: ${resultado.metricas.uniformidade}
- Probabilidade Lexical: ${resultado.metricas.probabilidadeLexical}

Insights:
${resultado.insights.map(i => `- ${i.tipo}: ${i.sugestao}`).join('\n')}

Texto analisado:
${texto}`;
        this.downloadBlob(conteudo, `analise_${Date.now()}.txt`);
    },

    async exportarHistoricoJSON() {
        const analises = await StorageAPI.listarAnalises();
        const json = JSON.stringify(analises, null, 2);
        this.downloadBlob(json, `historico_labescrita_${Date.now()}.json`, 'application/json');
    },

    async exportarRelatorioPedagogico() {
        const perfil = await LearningEngine.carregarPerfil();
        const trilhas = await LearningEngine.getTrilhasComStatus();
        let relatorio = `RELATÓRIO PEDAGÓGICO – LABESCRITAIA\n`;
        relatorio += `Índice de Maturidade: ${LearningEngine.getIndiceMaturidade(perfil)}%\n`;
        relatorio += `Nível do Escritor: ${perfil.niveis.escritorCientifico}\n`;
        relatorio += `Trilhas:\n`;
        for (let t of trilhas) {
            relatorio += `- ${t.icone} ${t.nome}: ${t.score}% (${t.nivel})\n`;
        }
        this.downloadBlob(relatorio, `relatorio_pedagogico_${Date.now()}.txt`);
    }
};