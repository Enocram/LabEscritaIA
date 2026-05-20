// js/ui-integrations.js
window.UIIntegrations = {
    enhanceAnaliseScreen() {
        console.log("[UI] enhanceAnaliseScreen chamado");
        const container = document.getElementById('analise-resultado');
        if (!container) return;
        if (document.getElementById('grammar-btn-custom')) return;
        
        // 1. Botão gramática
        const grammarBtn = this.createButton('🔍 Verificar gramática', 'grammar-btn-custom', async () => {
            const texto = document.getElementById('texto-analise')?.value;
            if (!texto) return Utils.showToast('Cole um texto primeiro', 'error');
            Utils.showToast('Verificando gramática...', 'info');
            const erros = await GrammarCheck.check(texto);
            this.showGrammarErrors(texto, erros);
        });
        
        // 2. Botão artigos (OpenAlex)
        const searchArticlesBtn = this.createButton('📚 Buscar artigos relacionados', 'articles-btn-custom', async () => {
            const texto = document.getElementById('texto-analise')?.value;
            if (!texto) return Utils.showToast('Cole um texto primeiro', 'error');
            Utils.showToast('Buscando artigos...', 'info');
            // Extrai palavras-chave (substitui por termos mais amplos se nenhum resultado)
            let query = texto.slice(0, 200);
            let resultados = await AcademicSearch.search(query);
            if (resultados.length === 0) {
                // Tenta com termos genéricos
                const termos = query.split(' ').filter(w => w.length > 5).slice(0, 3).join(' ');
                if (termos) resultados = await AcademicSearch.search(termos);
            }
            this.showArticles(resultados);
        });
        
        const btnContainer = document.createElement('div');
        btnContainer.style.display = 'flex';
        btnContainer.style.gap = '0.5rem';
        btnContainer.style.flexWrap = 'wrap';
        btnContainer.appendChild(grammarBtn);
        btnContainer.appendChild(searchArticlesBtn);
        
        const reescreverBtn = document.getElementById('btn-reescrever');
        if (reescreverBtn) reescreverBtn.insertAdjacentElement('afterend', btnContainer);
        else container.insertBefore(btnContainer, container.firstChild);
        
        // 3. Botão TTS
        const textoGrifadoDiv = document.querySelector('.texto-grifado');
        if (textoGrifadoDiv && !document.getElementById('tts-btn-custom')) {
            const ttsBtn = this.createButton('🔊 Ouvir feedback', 'tts-btn-custom', () => {
                const insightsDiv = document.querySelector('.grid-2');
                let textoParaLer = '';
                if (insightsDiv) textoParaLer = insightsDiv.innerText;
                if (textoGrifadoDiv) textoParaLer += ' ' + textoGrifadoDiv.innerText;
                if (textoParaLer) TTS.speak(textoParaLer);
                else Utils.showToast('Nada para ler', 'info');
            });
            textoGrifadoDiv.insertAdjacentElement('afterend', ttsBtn);
        }
        
        // 4. Card de métricas linguísticas com substantivos/verbos clicáveis
        if (window._ultimoResultadoAnalise && window._ultimoResultadoAnalise.linguistics && !document.getElementById('ling-card')) {
            const ling = window._ultimoResultadoAnalise.linguistics;
            const cardLing = document.createElement('div');
            cardLing.id = 'ling-card';
            cardLing.className = 'card';
            cardLing.innerHTML = `
                <h4>📊 Métricas linguísticas avançadas</h4>
                <ul>
                    <li>Diversidade lexical: ${(ling.lexicalDiversity * 100).toFixed(1)}%</li>
                    <li>Complexidade média: ${ling.avgComplexity.toFixed(1)} palavras/frase</li>
                    <li><span class="clickable-words" data-type="substantivos">📌 Substantivos detectados: ${ling.posDistribution.substantivos}</span></li>
                    <li><span class="clickable-words" data-type="verbos">🔧 Verbos detectados: ${ling.posDistribution.verbos}</span></li>
                </ul>
            `;
            const target = document.querySelector('.grid-2');
            if (target) target.insertAdjacentElement('afterend', cardLing);
            else container.appendChild(cardLing);
            
            // Adiciona eventos de clique
            document.querySelectorAll('.clickable-words').forEach(el => {
                el.style.cursor = 'pointer';
                el.style.textDecoration = 'underline';
                el.addEventListener('click', () => {
                    const type = el.dataset.type;
                    const texto = document.getElementById('texto-analise')?.value || '';
                    const palavras = NLP.tokenize(texto);
                    // Simples detecção de substantivos/verbos (pode ser melhorado)
                    let lista = [];
                    if (type === 'substantivos') {
                        lista = [...new Set(palavras.filter(p => p.match(/(ção|são|dade|mento|ismo|eiro|eira)$/i)))];
                    } else {
                        lista = [...new Set(palavras.filter(p => p.match(/(ar|er|ir|ando|endo|indo)$/i)))];
                    }
                    this.showModal(`📋 ${type === 'substantivos' ? 'Substantivos' : 'Verbos'} detectados`, lista.join(', '), 'Fechar');
                });
            });
        }
    },
    
    enhanceHistoricoScreen() {
        console.log("[UI] enhanceHistoricoScreen chamado");
        const container = document.getElementById('historico-lista');
        if (!container || document.getElementById('busca-semantica')) return;
        
        const searchDiv = document.createElement('div');
        searchDiv.className = 'card';
        searchDiv.innerHTML = `
            <h3>🔍 Busca semântica em análises anteriores</h3>
            <input type="text" id="busca-semantica" placeholder="Digite uma ideia, conceito ou frase..." style="width:100%">
            <button id="btn-busca-semantica" class="btn-outline">Buscar similares</button>
            <div id="resultado-semantico"></div>
        `;
        container.insertAdjacentElement('afterbegin', searchDiv);
        
        const btn = document.getElementById('btn-busca-semantica');
        const input = document.getElementById('busca-semantica');
        const resultadoDiv = document.getElementById('resultado-semantico');
        btn.onclick = async () => {
            const query = input.value.trim();
            if (!query) return Utils.showToast('Digite um termo', 'error');
            Utils.showToast('Buscando...', 'info');
            const similares = await VectorDB.searchSimilar(query, 3);
            if (!similares.length) {
                resultadoDiv.innerHTML = '<p>Nenhuma análise similar encontrada. Faça mais análises para gerar embeddings.</p>';
                return;
            }
            let html = '<ul style="list-style:none; padding:0;">';
            for (let doc of similares) {
                html += `<li style="margin-bottom:1rem; padding:0.5rem; background:#1e1e2a; border-radius:8px;">
                            <strong>Score: ${(doc.score * 100).toFixed(1)}%</strong><br>
                            <em>“${doc.text.substring(0, 200)}…”</em><br>
                            <button class="btn-outline" data-id="${doc.id}" style="margin-top:0.5rem;">📖 Carregar análise</button>
                         </li>`;
            }
            html += '</ul>';
            resultadoDiv.innerHTML = html;
            // Adiciona eventos para carregar análise
            resultadoDiv.querySelectorAll('button[data-id]').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const id = parseInt(btn.dataset.id);
                    const db = await openDB();
                    const store = db.transaction('analises', 'readonly').objectStore('analises');
                    const req = store.get(id);
                    req.onsuccess = () => {
                        const analise = req.result;
                        if (analise && analise.texto) {
                            sessionStorage.setItem('recuperarTextoAnalise', analise.texto);
                            window.location.hash = 'analise';
                            Utils.showToast('Carregando análise similar...', 'info');
                        }
                    };
                });
            });
        };
    },
    
    // Utilitários
    createButton(text, id, onClick) {
        const btn = document.createElement('button');
        btn.id = id;
        btn.textContent = text;
        btn.className = 'btn-outline';
        btn.style.margin = '0.5rem 0.5rem 0 0';
        btn.onclick = onClick;
        return btn;
    },
    
    showGrammarErrors(texto, erros) {
        if (!erros || erros.length === 0) {
            Utils.showToast('✅ Nenhum erro gramatical encontrado', 'success');
            return;
        }
        // Destaca os erros no texto original (textarea)
        const textarea = document.getElementById('texto-analise');
        if (!textarea) return;
        let textoDestacado = texto;
        // Ordena erros por offset decrescente para não bagunçar índices
        const sorted = [...erros].sort((a,b) => b.offset - a.offset);
        for (let err of sorted) {
            const before = textoDestacado.substring(0, err.offset);
            const erroText = textoDestacado.substring(err.offset, err.offset + err.length);
            const after = textoDestacado.substring(err.offset + err.length);
            textoDestacado = before + `<mark style="background:#ff4444; color:white; border-radius:3px;">${erroText}</mark>` + after;
        }
        // Substitui o conteúdo do textarea por uma div com o texto destacado (readonly)
        const container = document.createElement('div');
        container.innerHTML = `<div style="background:#0a0a12; padding:1rem; border-radius:1rem; max-height:300px; overflow:auto;">${textoDestacado.replace(/\n/g, '<br>')}</div>`;
        textarea.style.display = 'none';
        textarea.insertAdjacentElement('afterend', container);
        
        // Modal com explicação dos erros (não fecha automático)
        let modal = document.getElementById('grammar-modal');
        if (modal) modal.remove();
        modal = document.createElement('div');
        modal.id = 'grammar-modal';
        modal.style.cssText = `position:fixed; top:20%; left:50%; transform:translateX(-50%); width:80%; max-width:600px; background:#1e1e2a; border-radius:1rem; padding:1rem; z-index:10000; box-shadow:0 0 20px rgba(0,0,0,0.5); border:1px solid #3b82f6;`;
        modal.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #2d2d3a; margin-bottom:0.5rem;">
                <h3 style="margin:0;">🔍 Erros gramaticais</h3>
                <button id="close-modal-btn" style="background:none; border:none; color:#f87171; font-size:1.5rem; cursor:pointer;">✖️</button>
            </div>
            <div style="max-height: 400px; overflow: auto;">
                <ul>
                    ${erros.slice(0, 10).map(e => `<li><strong>${e.message}</strong><br>Sugestões: ${e.replacements.join(', ') || 'sem sugestões'}</li>`).join('')}
                </ul>
                ${erros.length > 10 ? `<p>... e mais ${erros.length-10} erros.</p>` : ''}
            </div>
            <button id="reset-text-btn" class="btn-outline" style="margin-top:1rem;">Voltar ao texto original</button>
        `;
        document.body.appendChild(modal);
        
        document.getElementById('close-modal-btn').onclick = () => modal.remove();
        document.getElementById('reset-text-btn').onclick = () => {
            textarea.style.display = 'block';
            container.remove();
            modal.remove();
        };
    },
    
    showArticles(resultados) {
        let modal = document.getElementById('articles-modal');
        if (modal) modal.remove();
        modal = document.createElement('div');
        modal.id = 'articles-modal';
        modal.style.cssText = `position:fixed; top:15%; left:50%; transform:translateX(-50%); width:80%; max-width:700px; background:#1e1e2a; border-radius:1rem; padding:1rem; z-index:10000; box-shadow:0 0 20px rgba(0,0,0,0.5); border:1px solid #3b82f6;`;
        modal.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #2d2d3a; margin-bottom:0.5rem;">
                <h3 style="margin:0;">📖 Artigos relacionados (OpenAlex)</h3>
                <button id="close-articles-btn" style="background:none; border:none; color:#f87171; font-size:1.5rem; cursor:pointer;">✖️</button>
            </div>
            <div style="max-height: 500px; overflow: auto;">
                ${resultados.length === 0 ? '<p>Nenhum artigo encontrado. Tente com termos mais específicos.</p>' : 
                  resultados.map(art => `<div style="margin-bottom:1rem; border-bottom:1px solid #2d2d3a; padding-bottom:0.5rem;">
                    <strong>${art.title}</strong><br>
                    ${art.authors || 'Autor(es) não informado'} (${art.year || 'ano não informado'})<br>
                    ${art.doi ? `<a href="https://doi.org/${art.doi}" target="_blank" style="color:#3b82f6;">🔗 DOI</a>` : ''}
                    </div>`).join('')}
            </div>
        `;
        document.body.appendChild(modal);
        document.getElementById('close-articles-btn').onclick = () => modal.remove();
    },
    
    showModal(title, content, closeText) {
        let modal = document.getElementById('generic-modal');
        if (modal) modal.remove();
        modal = document.createElement('div');
        modal.id = 'generic-modal';
        modal.style.cssText = `position:fixed; top:30%; left:50%; transform:translateX(-50%); width:70%; max-width:500px; background:#1e1e2a; border-radius:1rem; padding:1rem; z-index:10000; box-shadow:0 0 20px rgba(0,0,0,0.5); border:1px solid #3b82f6;`;
        modal.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #2d2d3a; margin-bottom:0.5rem;">
                <h3 style="margin:0;">${title}</h3>
                <button id="close-generic-btn" style="background:none; border:none; color:#f87171; font-size:1.5rem; cursor:pointer;">✖️</button>
            </div>
            <div style="max-height: 300px; overflow: auto;">
                <p>${content}</p>
            </div>
            <button class="btn-outline" id="close-generic-ok" style="margin-top:1rem;">${closeText}</button>
        `;
        document.body.appendChild(modal);
        const close = () => modal.remove();
        document.getElementById('close-generic-btn').onclick = close;
        document.getElementById('close-generic-ok').onclick = close;
    }
};