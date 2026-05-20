// js/groq-api.js
window.GroqAPI = {
    // Modelos ativos (maio/2026) – escolha um:
    MODEL: 'llama-3.3-70b-versatile',  // alternativas: 'mixtral-8x7b-32768', 'gemma2-9b-it'
    
    async callGroq(prompt, apiKey) {
        console.log("[Groq] Chamando modelo:", this.MODEL);
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: this.MODEL,
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7,
                max_tokens: 800
            })
        });
        if (!response.ok) {
            const error = await response.text();
            console.error("[Groq] Erro HTTP:", response.status, error);
            throw new Error(`Groq API error: ${response.status} - ${error}`);
        }
        const data = await response.json();
        return data.choices[0].message.content;
    },
    
    async melhorarTextoComIA(textoOriginal, objetivo, apiKey) {
        let prompt = '';
        switch(objetivo) {
            case 'variar_estrutura':
                prompt = `Reescreva o texto acadêmico abaixo variando a estrutura sintática, usando diferentes conectores e inversões. Mantenha o tom formal. Texto: "${textoOriginal}"`;
                break;
            case 'aumentar_autoral':
                prompt = `Reescreva o texto acadêmico abaixo adicionando posicionamento autoral (ex: "argumento que", "sugiro que", "na minha análise"). Não mude os fatos. Texto: "${textoOriginal}"`;
                break;
            case 'equilibrar_ritmo':
                prompt = `Reescreva o texto alternando frases curtas e longas para melhorar o ritmo. Texto: "${textoOriginal}"`;
                break;
            default:
                prompt = `Reescreva o texto acadêmico melhorando clareza e coesão, evitando repetições. Texto: "${textoOriginal}"`;
        }
        return await this.callGroq(prompt, apiKey);
    },
    
    async testarConexao(apiKey) {
        try {
            const resultado = await this.callGroq("Diga apenas 'conexão ok'", apiKey);
            return { success: true, message: resultado };
        } catch(e) {
            console.error("[Groq] Falha no teste:", e);
            return { success: false, error: e.message };
        }
    }
};
console.log("[GroqAPI] Carregado com sucesso - modelo:", GroqAPI.MODEL);