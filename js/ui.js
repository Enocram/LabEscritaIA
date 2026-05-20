// js/ui.js
window.UI = {
    renderAnaliseResultado(data, textoOriginal) {
        window._ultimoResultadoAnalise = data;
        const container = document.getElementById('analise-resultado');
        if (!container) return;
        if (data.error) {
            container.innerHTML = `<div class="card">${data.error}</div>`;
            return;
        }
        
        const html = `
            <div class="card">
                <div class="probability-meter">${data.probabilidade}%</div>
                <div>${data.classificacao}</div>
                <canvas id="gaugeCanvas" width="300" height="160"></canvas>
                <canvas id="radarCanvas" width="240" height="200"></canvas>
                <div class="grid-2">
                    ${data.insights.map(i => `<div class="glass-card"><strong>⚠️ ${i.tipo}</strong><br>${i.sugestao}</div>`).join('')}
                </div>
                <h3>📝 Texto analisado com grifos de risco:</h3>
                <div class="texto-grifado" style="background:#0a0a12; padding:1rem; border-radius:1rem; max-height:300px; overflow:auto; font-family:monospace; white-space:pre-wrap;">
                    ${data.textoGrifado || data.textoOriginal}
                </div>
                <button id="btn-reescrever" class="btn" style="margin-top:1rem;">✍️ Reescrita assistida</button>
            </div>
        `;
        container.innerHTML = html;
        
        // Desenhar gráficos
        setTimeout(() => {
            const gaugeCtx = document.getElementById('gaugeCanvas')?.getContext('2d');
            if (gaugeCtx) Charts.drawGauge(gaugeCtx, data.probabilidade, 300, 160);
            const radarCtx = document.getElementById('radarCanvas')?.getContext('2d');
            if (radarCtx) {
                const metrics = [data.metricas.perplexidade, data.metricas.burstiness, data.metricas.repeticao, data.metricas.uniformidade, data.metricas.probabilidadeLexical];
                Charts.drawRadar(radarCtx, metrics, []);
            }
        }, 50);
        
        // Botão reescrever: salva o texto e as métricas originais para o comparativo
        const btn = document.getElementById('btn-reescrever');
        if (btn) {
            btn.addEventListener('click', () => {
                sessionStorage.setItem('reescreverTexto', data.textoOriginal);
                sessionStorage.setItem('metricasOriginais', JSON.stringify(data.metricas));
                window.location.hash = 'reescrita';
            });
        }
    },
    
    renderComparativo(originalMetrics, newMetrics, originalText, newText) {
        const container = document.getElementById('reescrita-output');
        if (!container) return;
        
        // Calcular a melhoria geral (redução da artificialidade)
        const probOriginal = (originalMetrics.perplexidade * 0.35 + (1-originalMetrics.burstiness)*0.25 + originalMetrics.repeticao*0.2 + originalMetrics.uniformidade*0.1 + originalMetrics.probabilidadeLexical*0.1);
        const probNew = (newMetrics.perplexidade * 0.35 + (1-newMetrics.burstiness)*0.25 + newMetrics.repeticao*0.2 + newMetrics.uniformidade*0.1 + newMetrics.probabilidadeLexical*0.1);
        const reducaoPercentual = Math.max(0, Math.min(100, Math.round((probOriginal - probNew) * 100)));
        
        const html = `
            <div class="card">
                <h3>📊 Comparativo de métricas</h3>
                <div style="display:flex; flex-wrap:wrap; gap:20px; justify-content:center;">
                    <div><canvas id="radarOriginal" width="200" height="200"></canvas><p style="text-align:center">Texto original</p></div>
                    <div><canvas id="radarReescrito" width="200" height="200"></canvas><p style="text-align:center">Texto reescrito</p></div>
                </div>
                <div style="text-align:center; margin-top:10px;">
                    <canvas id="gaugeCompare" width="400" height="200"></canvas>
                    <p>Redução da artificialidade: <strong>${reducaoPercentual}%</strong></p>
                </div>
            </div>
            <div class="card">
                <strong>🖊️ Texto reescrito (com melhorias):</strong>
                <div class="texto-reescrito" style="background:#0a0a12; padding:1rem; border-radius:1rem; margin-top:10px; white-space:pre-wrap;">${newText}</div>
            </div>
        `;
        container.innerHTML = html;
        
        // Desenhar radares
        setTimeout(() => {
            const ctxOrig = document.getElementById('radarOriginal')?.getContext('2d');
            const ctxNew = document.getElementById('radarReescrito')?.getContext('2d');
            const gaugeCtx = document.getElementById('gaugeCompare')?.getContext('2d');
            if (ctxOrig) {
                const origArr = [originalMetrics.perplexidade, originalMetrics.burstiness, originalMetrics.repeticao, originalMetrics.uniformidade, originalMetrics.probabilidadeLexical];
                Charts.drawRadar(ctxOrig, origArr, []);
            }
            if (ctxNew) {
                const newArr = [newMetrics.perplexidade, newMetrics.burstiness, newMetrics.repeticao, newMetrics.uniformidade, newMetrics.probabilidadeLexical];
                Charts.drawRadar(ctxNew, newArr, []);
            }
            if (gaugeCtx) {
                Charts.drawGauge(gaugeCtx, reducaoPercentual, 400, 200);
            }
        }, 100);
    }
};