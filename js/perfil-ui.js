// js/perfil-ui.js
window.PerfilUI = {
    async render() {
        console.log("[PerfilUI] Renderizando...");
        const containerPerfil = document.querySelector('.perfil-stats-container');
        if (!containerPerfil) return;

        // Funções auxiliares de download
        function downloadBlob(content, filename, mimeType = 'text/plain') {
            const blob = new Blob([content], { type: mimeType });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            link.click();
            URL.revokeObjectURL(link.href);
        }

        async function exportarHistoricoJSON() {
            try {
                const analises = await StorageAPI.listarAnalises();
                const json = JSON.stringify(analises, null, 2);
                downloadBlob(json, `historico_labescrita_${Date.now()}.json`, 'application/json');
                Utils.showToast('Histórico exportado com sucesso!', 'success');
            } catch(e) {
                Utils.showToast('Erro ao exportar: ' + e.message, 'error');
            }
        }

        async function exportarRelatorioPedagogico() {
            try {
                const perfil = await LearningEngine.carregarPerfil();
                let trilhas = [];
                if (typeof LearningEngine.getTrilhasComStatus !== 'undefined') {
                    trilhas = await LearningEngine.getTrilhasComStatus();
                } else {
                    const trilhasData = window.TrilhasData?.trilhas || [];
                    trilhas = trilhasData.map(t => ({
                        ...t,
                        score: perfil.trilhas[t.id] || 0,
                        nivel: perfil.niveis?.escritorCientifico || 'Aprendiz'
                    }));
                }
                let relatorio = `RELATÓRIO PEDAGÓGICO – LABESCRITAIA\n`;
                relatorio += `Data: ${new Date().toLocaleString()}\n`;
                relatorio += `Índice de Maturidade: ${LearningEngine.getIndiceMaturidade(perfil)}%\n`;
                relatorio += `Nível do Escritor: ${perfil.niveis?.escritorCientifico || 'Aprendiz'}\n\n`;
                relatorio += `Trilhas:\n`;
                for (let t of trilhas) {
                    relatorio += `- ${t.icone} ${t.nome}: ${t.score}% (${t.nivel})\n`;
                }
                downloadBlob(relatorio, `relatorio_pedagogico_${Date.now()}.txt`);
                Utils.showToast('Relatório exportado!', 'success');
            } catch(e) {
                Utils.showToast('Erro ao exportar relatório: ' + e.message, 'error');
            }
        }

        // Verifica módulos
        if (typeof StorageAPI === 'undefined' || typeof LearningEngine === 'undefined') {
            containerPerfil.innerHTML = '<div class="card" style="color:#f87171;">❌ Módulos necessários não carregados. Recarregue a página.</div>';
            return;
        }

        try {
            const analises = await StorageAPI.listarAnalises();
            const total = analises.length;
            document.getElementById('total-analises').innerText = total;

            // Streak (dias consecutivos)
            let streak = 0;
            if (total > 0) {
                const sorted = [...analises].sort((a,b) => b.timestamp - a.timestamp);
                const hoje = new Date();
                hoje.setHours(0,0,0,0);
                let lastDate = new Date(sorted[0].timestamp);
                lastDate.setHours(0,0,0,0);
                const diff = Math.floor((hoje - lastDate) / (1000*60*60*24));
                if (diff === 0) streak = 1;
                else if (diff === 1) streak = 2;
                else streak = 0;
            }
            document.getElementById('streak').innerText = streak;

            const perfil = await LearningEngine.carregarPerfil();
            document.getElementById('nivel-atual').innerText = perfil.niveis?.escritorCientifico || 'Aprendiz';

            let badgesCount = 0;
            if (typeof Missions !== 'undefined') {
                await Missions.verificarMissoes();
                const conquistas = await Missions.getConquistas();
                badgesCount = conquistas.length;
            }
            document.getElementById('badges').innerText = badgesCount;

            // Botões de exportação
            const exportJson = document.getElementById('exportar-historico-json');
            if (exportJson) exportJson.onclick = exportarHistoricoJSON;
            const exportRel = document.getElementById('exportar-relatorio');
            if (exportRel) exportRel.onclick = exportarRelatorioPedagogico;

            // Botão sincronização (opcional)
            const syncBtn = document.getElementById('sync-cloud');
            const syncStatus = document.getElementById('sync-status');
            if (syncBtn) {
                syncBtn.onclick = async () => {
                    if (typeof CloudSync === 'undefined' || !CloudSync.initialized) {
                        syncStatus.innerHTML = '<span style="color:#f97316;">⚠️ Sincronização não configurada (Supabase).</span>';
                        setTimeout(() => { syncStatus.innerHTML = ''; }, 3000);
                        return;
                    }
                    syncStatus.innerHTML = '<span>🔄 Sincronizando...</span>';
                    try {
                        await CloudSync.syncTudo();
                        syncStatus.innerHTML = '<span style="color:#10b981;">✅ Sincronizado!</span>';
                    } catch(e) {
                        syncStatus.innerHTML = `<span style="color:#f87171;">❌ Erro: ${e.message}</span>`;
                    }
                    setTimeout(() => { syncStatus.innerHTML = ''; }, 3000);
                };
            }

            console.log("[PerfilUI] Renderizado com sucesso.");
        } catch(err) {
            console.error("[PerfilUI] Erro:", err);
            containerPerfil.innerHTML = `<div class="card" style="color:#f87171;">❌ Erro: ${err.message}</div>`;
        }
    }
};