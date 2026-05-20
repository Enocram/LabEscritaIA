// js/trilhas-ui.js
window.TrilhasUI = {
    async render() {
        console.log("[TrilhasUI] Renderizando...");
        const statusDiv = document.getElementById('status-carga');
        const maturidadeSpan = document.getElementById('maturidade-valor');
        const nivelSpan = document.getElementById('nivel-escritor');
        const autonomiaSpan = document.getElementById('autonomia');
        const container = document.getElementById('lista-trilhas');
        
        function logStatus(msg, isError = false) {
            console.log(msg);
            if (statusDiv) {
                statusDiv.innerHTML += `<div style="color: ${isError ? '#f87171' : '#10b981'}">${msg}</div>`;
            }
        }
        
        logStatus("🔍 Iniciando carregamento das trilhas...");
        
        // Verificar se os módulos existem
        if (typeof LearningEngine === 'undefined' || typeof TrilhasData === 'undefined') {
            logStatus("⚠️ Módulos não carregados. Usando fallback.", true);
            // Fallback com dados mock
            const mockTrilhas = [
                { id: 'pensamento', nome: 'Pensamento Científico', icone: '🔬', cor: '#3b82f6', problema: 'Falta problema de pesquisa', microaula: 'Uma pesquisa começa com uma pergunta...', exemplo: '❌ Tema vago ✅ Problema claro', exercicio: 'Reescreva como pergunta', score: 45 },
                { id: 'voz', nome: 'Voz Acadêmica Autoral', icone: '🎙️', cor: '#10b981', problema: 'Dependência de citação', microaula: 'Sua voz é o fio condutor...', exemplo: '❌ Apenas citação ✅ Com análise', exercicio: 'Adicione comentário crítico', score: 30 }
            ];
            maturidadeSpan.innerText = '28%';
            nivelSpan.innerText = 'Aprendiz';
            autonomiaSpan.innerText = 'Baixa';
            container.innerHTML = mockTrilhas.map(t => `
                <div class="card" style="border-left: 4px solid ${t.cor};">
                    <h3>${t.icone} ${t.nome} <span class="metric-badge">${t.score}%</span></h3>
                    <div class="progress-bar"><div style="width:${t.score}%; background:${t.cor}; height:8px; border-radius:12px;"></div></div>
                    <p><strong>Problema:</strong> ${t.problema}</p>
                    <details><summary>📖 Microaula + Exercício</summary><p>${t.microaula}</p><p><strong>Exemplo:</strong> ${t.exemplo}</p><p><strong>Exercício:</strong> ${t.exercicio}</p></details>
                </div>
            `).join('');
            return;
        }
        
        try {
            let perfil = await LearningEngine.carregarPerfil();
            if (!perfil || Object.keys(perfil.trilhas || {}).length === 0) {
                await LearningEngine.salvarPerfil(LearningEngine.perfilInicial);
                perfil = await LearningEngine.carregarPerfil();
            }
            const maturidade = LearningEngine.getIndiceMaturidade(perfil);
            maturidadeSpan.innerText = `${maturidade}%`;
            nivelSpan.innerText = perfil.niveis?.escritorCientifico || 'Aprendiz';
            autonomiaSpan.innerText = perfil.niveis?.autonomiaIntelectual || 'Iniciante';
            const trilhasStatus = await LearningEngine.getTrilhasComStatus();
            container.innerHTML = trilhasStatus.map(trilha => `
                <div class="card ${trilha.ativa ? 'ativa' : 'inativa'}" style="border-left: 4px solid ${trilha.cor};">
                    <div style="display:flex; justify-content:space-between;"><h3>${trilha.icone} ${trilha.nome}</h3><span class="metric-badge">${trilha.score}%</span></div>
                    <div class="progress-bar" style="background:#2d2d3a; border-radius:12px; margin:0.5rem 0;"><div style="width:${trilha.score}%; background:${trilha.cor}; height:8px; border-radius:12px;"></div></div>
                    <p><strong>Problema:</strong> ${trilha.problema}</p>
                    <details><summary>📖 Abrir microaula + exercício</summary><p><strong>Microaula:</strong> ${trilha.microaula}</p><p><strong>Exemplo:</strong> ${trilha.exemplo}</p><p><strong>Exercício:</strong> ${trilha.exercicio}</p></details>
                </div>
            `).join('');
            logStatus("✅ Renderizado com sucesso.");
        } catch(e) {
            logStatus(`❌ Erro: ${e.message}`, true);
            container.innerHTML = `<div class="card">Erro: ${e.message}</div>`;
        }
    }
};