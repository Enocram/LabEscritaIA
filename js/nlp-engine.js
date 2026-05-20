// js/nlp-engine.js
window.NLP = {
    tokenize(text) { return text.toLowerCase().match(/\b[\wáéíóúâêôãõç]+\b/g) || []; },
    sentencas(text) { return text.split(/[.!?]+/).filter(s => s.trim().length > 0); },
    bigramas(tokens) { const bg = []; for(let i=0;i<tokens.length-1;i++) bg.push(tokens[i]+' '+tokens[i+1]); return bg; },
    conectivos: ['portanto','assim','então','contudo','todavia','porém','além disso','logo','pois','consequentemente'],
    
    calcularPerplexidade(texto) {
        const tokens = this.tokenize(texto);
        if(tokens.length<5) return 0.85;
        // estimativa: quão previsível? repetição de trigramas simples
        const bigramasSet = new Set(this.bigramas(tokens));
        const repeticaoBigrama = (tokens.length-1 - bigramasSet.size) / (tokens.length-1);
        return Math.min(0.95, 0.3 + repeticaoBigrama * 0.6);
    },
    calcularBurstiness(texto) {
        const frases = this.sentencas(texto);
        if(frases.length<3) return 0.5;
        const comprimentos = frases.map(f => f.split(/\s+/).length);
        const mean = comprimentos.reduce((a,b)=>a+b,0)/comprimentos.length;
        const variance = comprimentos.map(l=>Math.pow(l-mean,2)).reduce((a,b)=>a+b,0)/comprimentos.length;
        const std = Math.sqrt(variance);
        const burst = std / (mean+1);
        return Math.min(0.98, burst*0.8);
    },
    calcularRepeticao(texto) {
        const tokens = this.tokenize(texto);
        const conectivosCount = this.conectivos.filter(c => texto.includes(c)).length;
        const sentencas = this.sentencas(texto);
        let repetEstrutural = 0;
        for(let i=0;i<sentencas.length-1;i++) {
            if(sentencas[i].length === sentencas[i+1].length) repetEstrutural+=0.1;
        }
        let score = Math.min(0.9, (conectivosCount/10) + (repetEstrutural/sentencas.length));
        return score;
    },
    calcularUniformidade(texto) {
        const paragrafos = texto.split(/\n+/).filter(p=>p.trim().length>20);
        if(paragrafos.length<2) return 0.5;
        let similaridades=0;
        for(let i=0;i<paragrafos.length-1;i++) {
            const set1 = new Set(this.tokenize(paragrafos[i]));
            const set2 = new Set(this.tokenize(paragrafos[i+1]));
            const inter = [...set1].filter(x=>set2.has(x)).length;
            const uniao = set1.size+set2.size - inter;
            similaridades += inter/(uniao+0.001);
        }
        const mediaSim = similaridades/(paragrafos.length-1);
        return Math.min(0.95, mediaSim);
    },
    calcularProbLexical(texto) {
        const tokens = this.tokenize(texto);
        const bigramasArray = this.bigramas(tokens);
        const freq = new Map();
        bigramasArray.forEach(b=>freq.set(b, (freq.get(b)||0)+1));
        let repetidos = 0;
        for(let v of freq.values()) if(v>1) repetidos+=v-1;
        const score = Math.min(0.9, repetidos/(bigramasArray.length+1));
        return score;
    }
};