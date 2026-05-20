// js/tts.js – Leitura em voz alta
window.TTS = {
    speak(text, voice = 'pt-BR') {
        if (!window.APP_CONFIG?.ENABLE_TTS) return;
        if (window.APP_CONFIG.TTS_ENGINE === 'web-speech' && 'speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = voice;
            utterance.rate = 0.9;
            window.speechSynthesis.cancel(); // para evitar sobreposição
            window.speechSynthesis.speak(utterance);
        } else {
            console.warn('[TTS] Engine não suportada');
        }
    },
    
    // Lê o feedback de uma análise (insights)
    readFeedback(insights) {
        if (!insights || insights.length === 0) return;
        let message = 'Feedback da sua análise: ';
        for (let i of insights) {
            message += i.tipo + '. ' + i.sugestao + ' ';
        }
        this.speak(message);
    }
};