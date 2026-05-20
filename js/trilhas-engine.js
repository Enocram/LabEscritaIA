// /js/trilhas-engine.js
window.TrilhasEngine = {
    // Diagnostica fragilidades específicas de cada trilha com base no texto e nas métricas
    diagnosticarTrilha(trilha, texto, metricas) {
        const diagnosticos = trilha.diagnosticos || [];
        let scoreFragilidade = 0;
        let evidencias = [];
        
        for (let diag of diagnosticos) {
            if (diag.padrao) {
                const matches = texto.match(diag.padrao) || [];
                if (diag.limite && matches.length > diag.limite) {
                    scoreFragilidade += diag.peso;
                    evidencias.push(`${matches.length} ocorrências de "${diag.tipo}"`);
                } else if (!diag.limite && matches.length > 0) {
                    scoreFragilidade += diag.peso;
                    evidencias.push(`Padrão "${diag.tipo}" detectado`);
                }
            } else if (diag.metricas) {
                const condicao = diag.metricas(metricas);
                if (condicao) {
                    scoreFragilidade += diag.peso;
                    evidencias.push(`Métrica crítica: ${diag.tipo}`);
                }
            }
        }
        
        // Normaliza entre 0 e 1
        scoreFragilidade = Math.min(1, scoreFragilidade);
        // Quanto maior a fragilidade, menor a proficiência (proficiência = 1 - fragilidade)
        const proficiencia = Math.round((1 - scoreFragilidade) * 100);
        
        return {
            proficiencia,
            precisaTreinar: proficiencia < 60,
            evidencias
        };
    },
    
    // Gera feedback pedagógico completo para uma trilha
    gerarFeedbackPersonalizado(trilha, texto, metricas, proficienciaAtual) {
        const diagnostico = this.diagnosticarTrilha(trilha, texto, metricas);
        const { precisaTreinar, evidencias } = diagnostico;
        
        let feedback = {
            diagnostico: `Seu nível atual nesta competência é ${diagnostico.proficiencia}%.`,
            sugestao: '',
            exemploExtra: '',
            exercicioDirigido: trilha.exercicio
        };
        
        if (precisaTreinar) {
            feedback.sugestao = `Detectamos fragilidades: ${evidencias.join('; ')}. Recomendamos praticar com o exercício abaixo.`;
            feedback.exemploExtra = trilha.exemplo;
        } else {
            feedback.sugestao = `Você demonstra boa proficiência! Continue aplicando os conceitos em seus textos.`;
            feedback.exemploExtra = `Ótimo! Seu texto já apresenta boa organização/autoria/naturalidade. Continue refinando.`;
        }
        
        return feedback;
    },
    
    // Calcula os scores de todas as trilhas para o perfil do usuário
    calcularScoresCompletos(texto, metricas) {
        const scores = {};
        for (let trilha of TrilhasData.trilhas) {
            const diagnostico = this.diagnosticarTrilha(trilha, texto, metricas);
            scores[trilha.id] = diagnostico.proficiencia;
        }
        return scores;
    },
    
    // Sugere a próxima trilha baseada nos menores scores
    sugerirProximaTrilha(perfilScores) {
        let menor = 101;
        let piorTrilha = null;
        for (let [id, score] of Object.entries(perfilScores)) {
            if (score < menor && score < 70) {
                menor = score;
                piorTrilha = id;
            }
        }
        return piorTrilha || 'naturalidade_academica';
    },
};