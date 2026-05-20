// js/router.js
const routes = {
    home: 'screens/home.html',
    analise: 'screens/analise.html',
    reescrita: 'screens/reescrita.html',
    aprendizagem: 'screens/aprendizagem.html',
    historico: 'screens/historico.html',
    perfil: 'screens/perfil.html',
    configuracoes: 'screens/configuracoes.html'
};

async function loadScreen(screen) {
    const container = document.getElementById('page-container');
    if (!container) return;
    try {
        const response = await fetch(routes[screen]);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const html = await response.text();
        container.innerHTML = html;
        
        if (screen === 'analise') attachAnaliseEvents();
        if (screen === 'reescrita') attachRewriteEvents();
        if (screen === 'historico') {
            loadHistorico();
            setTimeout(() => {
                if (typeof UIIntegrations !== 'undefined') UIIntegrations.enhanceHistoricoScreen();
            }, 300);
        }
        if (screen === 'configuracoes') attachConfigEvents();
        if (screen === 'aprendizagem') {
            setTimeout(() => {
                if (typeof TrilhasUI !== 'undefined') TrilhasUI.render();
                else console.error("TrilhasUI não encontrado.");
            }, 100);
        }
        if (screen === 'perfil') {
            setTimeout(() => {
                if (typeof PerfilUI !== 'undefined') PerfilUI.render();
                else console.error("PerfilUI não encontrado");
            }, 100);
        }
    } catch(e) {
        console.error('Erro ao carregar tela:', e);
        container.innerHTML = `<div class="card" style="color:#f87171">❌ Erro ao carregar "${screen}".</div>`;
    }
}

// ========== HISTÓRICO ==========
async function loadHistorico() {
    const lista = await StorageAPI.listarAnalises();
    const container = document.getElementById('historico-lista');
    if (!container) return;
    if (lista.length === 0) {
        container.innerHTML = '<div class="card">📭 Nenhuma análise salva ainda. Vá em "Analisar" e faça sua primeira!</div>';
        return;
    }
    let html = `
        <div class="card" style="margin-bottom:1rem; text-align:right;">
            <button id="excluir-todos" class="btn-outline" style="background:#7f1a1a;">🗑️ Excluir todo o histórico</button>
        </div>
        <div id="lista-itens"></div>
    `;
    container.innerHTML = html;
    const itensContainer = document.getElementById('lista-itens');
    itensContainer.innerHTML = lista.map((analise) => `
        <div class="card historico-item" data-id="${analise.id}" style="margin-bottom:1rem;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
                <div style="flex:1; cursor:pointer;" data-id="${analise.id}" data-texto="${encodeURIComponent(analise.texto)}">
                    <strong>📄 ${Utils.formatDate(analise.timestamp)}</strong><br>
                    <span>Probabilidade: ${analise.probabilidade}%</span>
                    <div class="text-secondary" style="font-size:0.85rem; margin-top:8px;">“${Utils.truncate(analise.texto, 100)}”</div>
                </div>
                <button class="btn-excluir-item" data-id="${analise.id}" style="background:none; border:none; color:#f87171; font-size:1.2rem; cursor:pointer;">✖️</button>
            </div>
        </div>
    `).join('');
    
    const excluirTodos = document.getElementById('excluir-todos');
    if (excluirTodos) {
        excluirTodos.addEventListener('click', async () => {
            if (confirm('⚠️ Tem certeza? Isso apagará TODAS as análises salvas permanentemente.')) {
                await DB.deleteAllAnalises();
                Utils.showToast('Todo o histórico foi limpo!', 'success');
                loadHistorico();
            }
        });
    }
    document.querySelectorAll('.btn-excluir-item').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const id = Number(btn.dataset.id);
            if (confirm('Excluir esta análise?')) {
                await DB.deleteAnalise(id);
                Utils.showToast('Análise excluída', 'success');
                loadHistorico();
            }
        });
    });
    document.querySelectorAll('.historico-item div[data-id]').forEach(div => {
        div.addEventListener('click', () => {
            const textoOriginal = decodeURIComponent(div.dataset.texto);
            sessionStorage.setItem('recuperarTextoAnalise', textoOriginal);
            window.location.hash = 'analise';
            Utils.showToast('Carregando análise completa...', 'info');
        });
    });
}

// ========== CONFIGURAÇÕES ==========
function attachConfigEvents() {
    const salvarBtn = document.getElementById('salvar-chave');
    const testarBtn = document.getElementById('testar-chave');
    const inputChave = document.getElementById('groq-api-key');
    const statusDiv = document.getElementById('status-groq');
    const limparHistoricoBtn = document.getElementById('limpar-historico');
    
    const savedKey = localStorage.getItem('groq_api_key');

    // Salvar chave do OpenAlex
    const salvarOpenAlexBtn = document.getElementById('salvar-openalex-key');
    const openAlexInput = document.getElementById('openalex-api-key');
    const openAlexStatus = document.getElementById('openalex-key-status');
    if (salvarOpenAlexBtn && openAlexInput) {
    const savedKey = localStorage.getItem('openalex_api_key');
    if (savedKey) openAlexInput.value = savedKey;
    salvarOpenAlexBtn.onclick = () => {
        const key = openAlexInput.value.trim();
        if (key) {
            localStorage.setItem('openalex_api_key', key);
            openAlexStatus.innerHTML = '<span style="color:#10b981;">✅ Chave salva!</span>';
        } else {
            localStorage.removeItem('openalex_api_key');
            openAlexStatus.innerHTML = '<span style="color:#f97316;">⚠️ Chave removida.</span>';
        }
        setTimeout(() => { openAlexStatus.innerHTML = ''; }, 3000);
    };
    }

        // Toggle de tema
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.checked = localStorage.getItem('theme') === 'light';
        themeToggle.addEventListener('change', (e) => {
            localStorage.setItem('theme', e.target.checked ? 'light' : 'dark');
            if (e.target.checked) {
                document.body.classList.add('light-theme');
            } else {
                document.body.classList.remove('light-theme');
            }
        });
    }
    if (savedKey && inputChave) inputChave.value = savedKey;
    
    if (salvarBtn) {
        const novoSalvar = salvarBtn.cloneNode(true);
        salvarBtn.parentNode.replaceChild(novoSalvar, salvarBtn);
        novoSalvar.addEventListener('click', () => {
            const chave = inputChave.value.trim();
            if (chave && chave.startsWith('gsk_')) {
                localStorage.setItem('groq_api_key', chave);
                if (statusDiv) statusDiv.innerHTML = '<span style="color:#10b981;">✅ Chave Groq salva!</span>';
                Utils.showToast('Chave Groq salva!', 'success');
            } else if (chave === '') {
                localStorage.removeItem('groq_api_key');
                if (statusDiv) statusDiv.innerHTML = '<span style="color:#f97316;">⚠️ Chave removida.</span>';
                Utils.showToast('Chave removida', 'info');
            } else {
                if (statusDiv) statusDiv.innerHTML = '<span style="color:#f87171;">❌ Chave inválida (deve começar com gsk_)</span>';
                Utils.showToast('Chave inválida', 'error');
            }
            setTimeout(() => { if(statusDiv) statusDiv.innerHTML = ''; }, 3000);
        });
    }
    
    if (testarBtn && typeof GroqAPI !== 'undefined') {
        const novoTestar = testarBtn.cloneNode(true);
        testarBtn.parentNode.replaceChild(novoTestar, testarBtn);
        novoTestar.addEventListener('click', async () => {
            const chave = inputChave.value.trim();
            if (!chave) {
                if(statusDiv) statusDiv.innerHTML = '<span style="color:#f97316;">⚠️ Nenhuma chave inserida.</span>';
                return;
            }
            if(statusDiv) statusDiv.innerHTML = '<span>🔄 Testando Groq...</span>';
            try {
                const resultado = await GroqAPI.testarConexao(chave);
                if (resultado.success) {
                    if(statusDiv) statusDiv.innerHTML = `<span style="color:#10b981;">✅ Conexão OK! Resposta: "${resultado.message}"</span>`;
                    Utils.showToast('Chave válida!', 'success');
                } else {
                    if(statusDiv) statusDiv.innerHTML = `<span style="color:#f87171;">❌ Falha: ${resultado.error}</span>`;
                    Utils.showToast('Erro na chave', 'error');
                }
            } catch(e) {
                if(statusDiv) statusDiv.innerHTML = `<span style="color:#f87171;">❌ Erro: ${e.message}</span>`;
            }
            setTimeout(() => { if(statusDiv) statusDiv.innerHTML = ''; }, 5000);
        });
    }
    
    if (limparHistoricoBtn) {
        const novoLimpar = limparHistoricoBtn.cloneNode(true);
        limparHistoricoBtn.parentNode.replaceChild(novoLimpar, limparHistoricoBtn);
        novoLimpar.addEventListener('click', async () => {
            if(confirm('⚠️ Tem certeza? Isso apagará TODAS as análises salvas permanentemente.')) {
                await DB.deleteAllAnalises();
                Utils.showToast('Histórico limpo!', 'success');
                if(window.location.hash === '#historico') loadHistorico();
            }
        });
    }
}

// ========== REESCRITA ==========
async function attachRewriteEvents() {
    const textoOriginal = sessionStorage.getItem('reescreverTexto') || "Cole ou edite o texto acadêmico aqui.";
    const metricasOriginais = JSON.parse(sessionStorage.getItem('metricasOriginais') || 'null');
    const area = document.getElementById('reescrita-texto');
    if (area) area.value = textoOriginal;
    
    const btnReescrever = document.getElementById('btn-reescrever-acao');
    if (btnReescrever) {
        btnReescrever.onclick = async () => {
            const objetivo = document.getElementById('estilo-reescrita')?.value || 'variar_estrutura';
            const usarIA = document.getElementById('usar-ia')?.checked || false;
            let resultado;
            
            if (usarIA) {
                const apiKey = localStorage.getItem('groq_api_key');
                if (!apiKey) {
                    Utils.showToast('Configure a chave Groq em Configurações!', 'error');
                    resultado = RewriteEngine.reescreverFormativo(area.value, objetivo);
                } else {
                    Utils.showToast('🔄 Chamando IA...', 'info');
                    resultado = await RewriteEngine.reescreverComIA(area.value, objetivo, apiKey);
                }
            } else {
                resultado = RewriteEngine.reescreverFormativo(area.value, objetivo);
            }
            
            const outputDiv = document.getElementById('reescrita-output');
            if (outputDiv) {
                if (resultado.metricas && metricasOriginais) {
                    UI.renderComparativo(metricasOriginais, resultado.metricas, textoOriginal, resultado.textoReescrito);
                } else {
                    outputDiv.innerHTML = `<div class="card"><strong>🖊️ Texto reescrito:</strong><br>${resultado.textoReescrito.replace(/\n/g, '<br>')}</div>
                                           <div class="card"><strong>📚 Melhorias:</strong><br>${resultado.melhorias.join('<br>')}</div>`;
                }
            }
        };
    }
}

// ========== ANÁLISE ==========
function attachAnaliseEvents() {
    const btn = document.getElementById('btn-analyze');
    const textarea = document.getElementById('texto-analise');
    const textoRecuperado = sessionStorage.getItem('recuperarTextoAnalise');
    if (textoRecuperado && textarea) {
        textarea.value = textoRecuperado;
        sessionStorage.removeItem('recuperarTextoAnalise');
        setTimeout(() => { if (btn) btn.click(); }, 100);
    }
    if (btn) {
        btn.replaceWith(btn.cloneNode(true));
        const novoBtn = document.getElementById('btn-analyze');
        if (novoBtn) {
            novoBtn.onclick = async () => {
                const texto = textarea.value;
                if (texto.trim().length < 50) {
                    Utils.showToast('Mínimo 50 caracteres', 'error');
                    return;
                }
                const resultado = Analyzer.analisarTexto(texto);
                if (!resultado.error) {
                    await StorageAPI.salvarAnalise({
                        texto: texto.slice(0, 30000),
                        probabilidade: resultado.probabilidade,
                        metrics: resultado.metricas,
                        insights: resultado.insights,
                        classificacao: resultado.classificacao
                    });
                }
                UI.renderAnaliseResultado(resultado, texto);
                // ========== CHAMAR UI DE INTEGRAÇÕES APÓS RENDERIZAÇÃO ==========
                setTimeout(() => {
                    if (typeof UIIntegrations !== 'undefined') {
                        UIIntegrations.enhanceAnaliseScreen();
                    } else {
                        console.error("UIIntegrations não encontrado");
                    }
                }, 200);
            };
        }
    }
}

// ========== ROTEAMENTO ==========
window.addEventListener('hashchange', () => {
    let hash = window.location.hash.slice(1) || 'home';
    if (routes[hash]) loadScreen(hash);
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.route === hash);
    });
});
if (!window.location.hash) window.location.hash = 'home';
else window.dispatchEvent(new Event('hashchange'));