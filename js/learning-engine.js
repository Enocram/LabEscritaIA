// /js/learning-engine.js
window.LearningEngine = {
    // Perfil padrão expandido com níveis de gamificação
    perfilInicial: {
        trilhas: {
            pensamento_cientifico: 0,
            organizacao_argumentativa: 0,
            voz_autoral: 0,
            integracao_teorica: 0,
            naturalidade_academica: 0,
            escrita_profissional: 0,
            revisao_avancada: 0
        },
        niveis: {
            escritorCientifico: 'Aprendiz',      // Aprendiz, Pesquisador, Mestre, Doutor
            clarezaArgumentativa: 'Iniciante',
            autonomiaIntelectual: 'Iniciante',
            consistenciaMetodologica: 'Iniciante',
            naturalidadeLinguistica: 'Iniciante'
        },
        historicoEvolucao: [],
        trilhasAtivas: []  // ids das trilhas já desbloqueadas
    },
    
    // Carregar perfil do IndexedDB
    async carregarPerfil() {
        const db = await openDB();
        const tx = db.transaction('aprendizado', 'readonly');
        const store = tx.objectStore('aprendizado');
        return new Promise((resolve) => {
            const req = store.get('perfilAcademico');
            req.onsuccess = () => {
                if (req.result && req.result.valor) {
                    resolve(req.result.valor);
                } else {
                    resolve(JSON.parse(JSON.stringify(this.perfilInicial)));
                }
            };
            req.onerror = () => resolve(JSON.parse(JSON.stringify(this.perfilInicial)));
        });
    },
    
    // Salvar perfil
    async salvarPerfil(perfil) {
        const db = await openDB();
        const tx = db.transaction('aprendizado', 'readwrite');
        const store = tx.objectStore('aprendizado');
        store.put({ skill: 'perfilAcademico', valor: perfil });
        return tx.complete;
    },
    
    // Atualiza perfil com base na análise mais recente
    async atualizarComAnalise(texto, metricas, insights) {
        const perfil = await this.carregarPerfil();
        // Calcula novos scores usando o motor de diagnóstico
        const novosScores = TrilhasEngine.calcularScoresCompletos(texto, metricas);
        
        // Evolução suave: 70% nova análise, 30% histórico
        for (let id of Object.keys(perfil.trilhas)) {
            if (novosScores[id] !== undefined) {
                let antigo = perfil.trilhas[id] || 0;
                perfil.trilhas[id] = Math.round(antigo * 0.3 + novosScores[id] * 0.7);
            }
        }
        
        // Atualiza os níveis de gamificação baseados nas médias
        const mediaTrilhas = Object.values(perfil.trilhas).reduce((a,b) => a+b,0) / Object.keys(perfil.trilhas).length;
        perfil.niveis.escritorCientifico = this.getNivelPorScore(mediaTrilhas);
        perfil.niveis.clarezaArgumentativa = this.getNivelPorScore(perfil.trilhas.organizacao_argumentativa);
        perfil.niveis.autonomiaIntelectual = this.getNivelPorScore(perfil.trilhas.voz_autoral);
        perfil.niveis.consistenciaMetodologica = this.getNivelPorScore(perfil.trilhas.escrita_profissional);
        perfil.niveis.naturalidadeLinguistica = this.getNivelPorScore(perfil.trilhas.naturalidade_academica);
        
        // Registra evolução
        perfil.historicoEvolucao.push({
            data: Date.now(),
            scores: { ...perfil.trilhas }
        });
        if (perfil.historicoEvolucao.length > 20) perfil.historicoEvolucao.shift();
        
        // Desbloqueia trilhas automaticamente se score baixo (< 60) e ainda não ativa
        for (let id of Object.keys(perfil.trilhas)) {
            if (perfil.trilhas[id] < 60 && !perfil.trilhasAtivas.includes(id)) {
                perfil.trilhasAtivas.push(id);
            }
        }
        
        await this.salvarPerfil(perfil);
        return perfil;
    },
    
    getNivelPorScore(score) {
        if (score < 30) return 'Aprendiz';
        if (score < 50) return 'Pesquisador Iniciante';
        if (score < 70) return 'Pesquisador Sênior';
        if (score < 90) return 'Mestre';
        return 'Doutor';
    },
    
    // Obter índice de maturidade acadêmica (média geral)
    getIndiceMaturidade(perfil) {
        const scores = Object.values(perfil.trilhas);
        const media = scores.reduce((a,b) => a+b,0) / scores.length;
        return Math.round(media);
    },
    
    // Obter lista de trilhas com status detalhado
    async getTrilhasComStatus() {
        const perfil = await this.carregarPerfil();
        const trilhasLista = TrilhasData.trilhas;
        const resultado = [];
        for (let trilha of trilhasLista) {
            const score = perfil.trilhas[trilha.id] || 0;
            const ativa = perfil.trilhasAtivas.includes(trilha.id);
            const nivel = this.getNivelPorScore(score);
            resultado.push({
                ...trilha,
                score,
                ativa,
                nivel,
                precisaMelhorar: score < 60
            });
        }
        return resultado;
    },
    
    // Marcar exercício como feito para uma trilha (opcional, para evolução manual)
    async registrarProgressoExercicio(trilhaId, acertou) {
        const perfil = await this.carregarPerfil();
        if (acertou) {
            // Incrementa score da trilha em 5 pontos (máx 100)
            let novoScore = (perfil.trilhas[trilhaId] || 0) + 5;
            perfil.trilhas[trilhaId] = Math.min(100, novoScore);
            await this.salvarPerfil(perfil);
        }
        return perfil;
    }
};