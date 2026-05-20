// js/linguistics.js – Estende o NLP existente (não invasivo)
window.Linguistics = {
    // Calcula diversidade lexical (type-token ratio)
    lexicalDiversity(text) {
        const tokens = NLP.tokenize(text);
        if (tokens.length === 0) return 0;
        const unique = new Set(tokens);
        return unique.size / tokens.length;
    },
    
    // Complexidade média de sentenças (palavras por sentença)
    avgSentenceComplexity(text) {
        const sentencas = NLP.sentencas(text);
        if (sentencas.length === 0) return 0;
        let totalPalavras = 0;
        for (let s of sentencas) totalPalavras += NLP.tokenize(s).length;
        return totalPalavras / sentencas.length;
    },
    
    // Frequência de classes gramaticais (simulado)
    posDistribution(text) {
        const palavras = NLP.tokenize(text);
        let substantivos = 0, verbos = 0;
        for (let p of palavras) {
            if (p.match(/(ção|são|dade|mento)$/i)) substantivos++;
            if (p.match(/(ar|er|ir)$/i)) verbos++;
        }
        return { substantivos, verbos, total: palavras.length };
    }
};

// Extensão NÃO INVASIVA – preserva o this do Analyzer
if (typeof Analyzer !== 'undefined') {
    const originalAnalisarTexto = Analyzer.analisarTexto;
    Analyzer.analisarTexto = function(texto) {
        // Chama a função original com o contexto correto (this = Analyzer)
        const resultado = originalAnalisarTexto.call(this, texto);
        if (resultado && !resultado.error) {
            resultado.linguistics = {
                lexicalDiversity: Linguistics.lexicalDiversity(texto),
                avgComplexity: Linguistics.avgSentenceComplexity(texto),
                posDistribution: Linguistics.posDistribution(texto)
            };
        }
        return resultado;
    };
}