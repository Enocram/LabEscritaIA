// js/analyzer.js
window.Analyzer = {
    analisarTexto(texto) {
        if (!texto || texto.trim().length < 50) {
            return { error: "Mínimo 50 caracteres para análise confiável." };
        }
        
        // Métricas
        const p = NLP.calcularPerplexidade(texto);
        const b = NLP.calcularBurstiness(texto);
        const r = NLP.calcularRepeticao(texto);
        const u = NLP.calcularUniformidade(texto);
        const l = NLP.calcularProbLexical(texto);
        
        // Probabilidade final (0..1)
        let probMaquina = (p * 0.35 + (1 - b) * 0.25 + r * 0.2 + u * 0.1 + l * 0.1);
        probMaquina = Math.min(0.99, Math.max(0.01, probMaquina));
        const probPercent = Math.round(probMaquina * 100);
        
        let classificacao = '';
        if (probPercent <= 10) classificacao = 'Nenhuma · Muito provavelmente humano';
        else if (probPercent <= 30) classificacao = 'Baixo · Provavelmente humano';
        else if (probPercent <= 50) classificacao = 'Moderado · Talvez humano';
        else if (probPercent <= 70) classificacao = 'Moderado · Talvez máquina';
        else if (probPercent <= 90) classificacao = 'Alto · Provavelmente máquina';
        else classificacao = 'Extremo · Muito provavelmente máquina';
        
        // Texto com grifos (highlight por trechos de risco)
        const textoGrifado = this.aplicarGrifos(texto, { p, b, r, u, l });
        
        // Monta objeto de resultado
        const resultado = {
            probabilidade: probPercent,
            classificacao,
            metricas: { perplexidade: p, burstiness: b, repeticao: r, uniformidade: u, probabilidadeLexical: l },
            insights: this.gerarInsights(p, b, r, u, l),
            textoOriginal: texto,
            textoGrifado: textoGrifado
        };
        
        // ========== INTEGRAÇÃO COM O SISTEMA DE TRILHAS ADAPTATIVAS ==========
        // Atualiza o perfil do usuário com base nesta análise (se o módulo LearningEngine existir)
        if (typeof LearningEngine !== 'undefined') {
            // Chamada assíncrona – não bloqueia a exibição do resultado
            LearningEngine.atualizarComAnalise(texto, resultado.metricas, resultado.insights)
                .catch(err => console.warn("[LearningEngine] Erro ao atualizar perfil:", err));
        }

        // Extensão: notifica insights (se existir)
        if (typeof InsightsEngine !== 'undefined') {
           InsightsEngine.detectarPadroes().then(padroes => {
        if (padroes && padroes.recomendacao) {
            console.log("[Insights]", padroes.recomendacao);
        }
        }).catch(console.warn);
        }
        // =======================================================================
        
        return resultado;
    },
    
    // Identifica frases/trechos problemáticos e aplica cores
    aplicarGrifos(texto, metricas) {
        const sentencas = NLP.sentencas(texto);
        if (sentencas.length === 0) return texto;
        
        let sentencasGrifadas = [];
        for (let i = 0; i < sentencas.length; i++) {
            let sent = sentencas[i].trim();
            if (sent.length === 0) continue;
            
            const palavras = NLP.tokenize(sent);
            const conectivosCount = NLP.conectivos.filter(c => sent.includes(c)).length;
            const comprimento = palavras.length;
            const repeticaoScore = (new Set(palavras).size) / (palavras.length + 0.1);
            
            let risco = 0;
            if (conectivosCount > 3) risco = 2;
            else if (conectivosCount > 2) risco = 1;
            if (comprimento < 5 || comprimento > 30) risco = Math.max(risco, 1);
            if (repeticaoScore < 0.4) risco = Math.max(risco, 2);
            if (metricas.perplexidade > 0.7 && sent.length > 20) risco = Math.max(risco, 1);
            if (metricas.burstiness < 0.4 && (i % 2 === 0)) risco = Math.max(risco, 1);
            if (metricas.repeticao > 0.65) risco = Math.max(risco, 1);
            
            let cor = '';
            if (risco === 0) cor = 'verde-claro';
            else if (risco === 1) cor = 'amarelo-claro';
            else cor = 'vermelho-claro';
            
            sentencasGrifadas.push(`<mark class="highlight-${cor}">${sent}</mark>`);
        }
        return sentencasGrifadas.join('. ');
    },
    
    gerarInsights(p, b, r, u, l) {
        let arr = [];
        if (p > 0.7) arr.push({ tipo: 'alta previsibilidade', sugestao: 'Varie estrutura sintática, use inversões e diferentes conectores.' });
        if (b < 0.4) arr.push({ tipo: 'baixa burstiness (ritmo monótono)', sugestao: 'Alterne frases curtas e longas para fluidez natural.' });
        if (r > 0.65) arr.push({ tipo: 'repetição excessiva de conectivos', sugestao: 'Substitua alguns conectores por pontuação ou reordenação.' });
        if (u > 0.7) arr.push({ tipo: 'uniformidade artificial', sugestao: 'Introduza exemplos, citações ou mudança de tom.' });
        if (l > 0.6) arr.push({ tipo: 'combinações lexicais repetitivas', sugestao: 'Use sinônimos e reorganize frases.' });
        if (arr.length === 0) arr.push({ tipo: 'escrita com diversidade', sugestao: 'Continue refinando argumentação e integração teórica.' });
        return arr;
    }
};