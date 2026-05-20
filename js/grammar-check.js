// js/grammar-check.js
window.GrammarCheck = {
    async check(text) {
        if (!window.APP_CONFIG?.ENABLE_GRAMMAR_CHECK) return [];
        try {
            const params = new URLSearchParams({
                text: text,
                language: 'pt-BR',
                enabledOnly: 'false'
            });
            const response = await fetch(`${window.APP_CONFIG.LANGUAGETOOL_URL}?${params}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            return data.matches.map(match => ({
                message: match.message,
                offset: match.offset,
                length: match.length,
                replacements: match.replacements?.map(r => r.value) || [],
                rule: match.rule?.id
            }));
        } catch (err) {
            console.warn('[GrammarCheck] Erro:', err);
            return [];
        }
    }
};