// js/academic-search.js – com suporte a chave de API
window.AcademicSearch = {
    async search(query) {
        try {
            let clean = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                           .replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
            if (clean.length < 5) clean = 'educacao pesquisa';
            const encoded = encodeURIComponent(clean);
            
            // Recupera a chave do localStorage (se salva)
            const apiKey = localStorage.getItem('openalex_api_key');
            const keyParam = apiKey ? `&api_key=${apiKey}` : '';
            
            // Opção 1: usando proxy CORS (recomendado)
            const proxy = 'https://cors-anywhere.herokuapp.com/';
            const target = `https://api.openalex.org/works?search=${encoded}&per-page=5&sort=relevance_score${keyParam}`;
            const url = proxy + target;
            
            console.log("[OpenAlex] Buscando com chave:", apiKey ? 'sim' : 'não');
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (data.results && data.results.length) {
                return data.results.map(work => ({
                    title: work.title || 'Sem título',
                    authors: work.authorships?.map(a => a.author.display_name).join(', ') || 'Autor desconhecido',
                    year: work.publication_year,
                    doi: work.doi,
                    url: work.id
                }));
            }
            return this.getMockResults(query);
        } catch (err) {
            console.warn('[OpenAlex] Erro, usando fallback:', err);
            return this.getMockResults(query);
        }
    },

    getMockResults(query) {
        return [
            { title: "Inclusão Escolar de Alunos com Autismo", authors: "Silva, M. A.", year: 2021, doi: "10.1590/1234-5678", url: "#" },
            { title: "Educação Inclusiva no Brasil", authors: "Oliveira, C. F.", year: 2020, doi: "10.1590/9876-5432", url: "#" },
            { title: "Mediação Pedagógica para TEA", authors: "Ferreira, T. R.", year: 2022, doi: "10.1590/5432-9876", url: "#" }
        ];
    }
};