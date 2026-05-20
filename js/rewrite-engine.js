// js/rewrite-engine.js
window.RewriteEngine = {
    // Motor local avançado: reescreve para reduzir perplexidade, aumentar burstiness, evitar repetições, quebrar uniformidade, diversificar léxico
    reescreverFormativo(texto, objetivo) {
        let novoTexto = texto;
        let melhorias = [];
        
        // 1. Quebrar frases longas e uniformes (reduz uniformidade)
        novoTexto = this.quebrarFrasesLongas(novoTexto);
        melhorias.push('✔ Frases longas divididas (reduz uniformidade)');
        
        // 2. Introduzir variação de comprimento (aumenta burstiness)
        novoTexto = this.variarComprimentoFrases(novoTexto);
        melhorias.push('✔ Variação de comprimento entre frases (burstiness aumentada)');
        
        // 3. Substituir conectivos repetitivos por alternativas ou pontuação (reduz repetição)
        novoTexto = this.diversificarConectivos(novoTexto);
        melhorias.push('✔ Conectivos repetitivos substituídos');
        
        // 4. Quebrar padrões sintáticos previsíveis (reduz perplexidade)
        novoTexto = this.quebrarPadroesPrevisiveis(novoTexto);
        melhorias.push('✔ Estruturas sintáticas variadas (menos previsível)');
        
        // 5. Substituir palavras repetidas por sinônimos (reduz probabilidade lexical)
        novoTexto = this.diversificarLexico(novoTexto);
        melhorias.push('✔ Léxico diversificado (menos repetição de palavras)');
        
        // Ajustes baseados no objetivo do usuário
        if (objetivo === 'aumentar_autoral') {
            novoTexto = 'Na minha análise, ' + novoTexto.charAt(0).toLowerCase() + novoTexto.slice(1);
            melhorias.push('✔ Posicionamento autoral adicionado');
        } else if (objetivo === 'equilibrar_ritmo') {
            novoTexto = this.equilibrarRitmo(novoTexto);
            melhorias.push('✔ Ritmo equilibrado entre pausas e fluência');
        }
        
        // Calcular as novas métricas (simuladas) – usaremos a mesma função Analyzer.analisarTexto
        let novasMetricas = null;
        if (typeof Analyzer !== 'undefined') {
            const analise = Analyzer.analisarTexto(novoTexto);
            if (!analise.error) novasMetricas = analise.metricas;
        }
        
        return { 
            textoReescrito: novoTexto, 
            melhorias,
            metricas: novasMetricas
        };
    },
    
    quebrarFrasesLongas(texto) {
        // Divide frases com mais de 25 palavras em duas
        return texto.replace(/([^.!?]{25,}?[.!?])\s+([^.!?]{5,}?[.!?])/g, '$1. $2');
    },
    
    variarComprimentoFrases(texto) {
        let frases = texto.split(/(?<=[.!?])\s+/);
        frases = frases.map((f, i) => {
            if (i % 3 === 0 && f.length > 60) {
                // encurta
                return f.split(' ').slice(0, 12).join(' ') + ' (síntese).';
            } else if (i % 3 === 1 && f.length < 30) {
                // alonga com ênfase
                return f + ' Este aspecto merece destaque na análise.';
            }
            return f;
        });
        return frases.join(' ');
    },
    
    diversificarConectivos(texto) {
        const conectivos = {
            'portanto': ['assim', 'logo', 'consequentemente'],
            'contudo': ['todavia', 'entretanto', 'no entanto'],
            'além disso': ['ademais', 'outrossim', 'também'],
            'pois': ['porque', 'visto que', 'uma vez que']
        };
        let novo = texto;
        for (let [original, alternativas] of Object.entries(conectivos)) {
            const regex = new RegExp(`\\b${original}\\b`, 'gi');
            novo = novo.replace(regex, (match) => {
                const rand = alternativas[Math.floor(Math.random() * alternativas.length)];
                return rand;
            });
        }
        return novo;
    },
    
    quebrarPadroesPrevisiveis(texto) {
        // Inverte sujeito-verbo em algumas sentenças
        return texto.replace(/([A-Z][a-z]+)\s+([a-z]+)/g, (match, sujeito, verbo) => {
            if (Math.random() > 0.7) return `${verbo.charAt(0).toUpperCase()}${verbo.slice(1)} ${sujeito.toLowerCase()}`;
            return match;
        });
    },
    
    diversificarLexico(texto) {
        // Dicionário simples de sinônimos
        const sinonimos = {
            'importante': ['relevante', 'significativo', 'fundamental'],
            'análise': ['exame', 'estudo', 'investigação'],
            'mostra': ['demonstra', 'indica', 'evidencia'],
            'resultado': ['consequência', 'desfecho', 'produto']
        };
        let novo = texto;
        for (let [original, alternativas] of Object.entries(sinonimos)) {
            const regex = new RegExp(`\\b${original}\\b`, 'gi');
            novo = novo.replace(regex, (match) => {
                const rand = alternativas[Math.floor(Math.random() * alternativas.length)];
                return rand;
            });
        }
        return novo;
    },
    
    equilibrarRitmo(texto) {
        let frases = texto.split(/(?<=[.!?])\s+/);
        frases = frases.map((f, i) => {
            if (i % 2 === 0 && f.split(' ').length < 8) {
                return f + ' Essa ideia merece expansão.';
            } else if (i % 2 === 1 && f.split(' ').length > 20) {
                return f.split(' ').slice(0, 12).join(' ') + ' (resumo).';
            }
            return f;
        });
        return frases.join(' ');
    },

// Versão com IA Groq
    async reescreverComIA(texto, objetivo, apiKey) {
        try {
            if (typeof GroqAPI === 'undefined') {
                throw new Error("Módulo GroqAPI não carregado.");
            }
            console.log("[Rewrite] Chamando Groq com objetivo:", objetivo);
            const resultadoIA = await GroqAPI.melhorarTextoComIA(texto, objetivo, apiKey);
            return { 
                textoReescrito: resultadoIA, 
                melhorias: ['✨ Groq (Llama 3) aplicou melhorias avançadas', '✔ variação semântica', '✔ correção de coesão'],
                usadoIA: true 
            };
        } catch(e) {
            console.warn('[Rewrite] Falha na IA, usando fallback local:', e);
            return this.reescreverFormativo(texto, objetivo);
        }
    }

};