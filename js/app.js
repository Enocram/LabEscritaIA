// js/app.js
document.addEventListener('DOMContentLoaded', async()=>{
    await openDB();
    Onboarding.start();
    
    // Registrar Service Worker apenas se estiver em contexto seguro (http ou https)
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
        try {
            const registration = await navigator.serviceWorker.register('/service-worker.js');
            console.log('Service Worker registrado com sucesso:', registration);
        } catch(error) {
            console.log('Service Worker falhou:', error);
        }
    } else {
        console.log('Service Worker não suportado ou protocolo não seguro (use http:// ou https://)');
    }
    
    window.addEventListener('online',()=>{
        document.getElementById('offline-indicator')?.classList.add('hidden');
        document.getElementById('online-indicator')?.classList.remove('hidden');
        Utils.showToast('Conectado novamente!', 'success');
    });
    window.addEventListener('offline',()=>{
        document.getElementById('offline-indicator')?.classList.remove('hidden');
        document.getElementById('online-indicator')?.classList.add('hidden');
        Utils.showToast('Modo offline - análises salvas localmente', 'info');
    });
    
    if(!window.location.hash) window.location.hash = 'home';
    else window.dispatchEvent(new Event('hashchange'));

    // Inicializa extensões profissionais (não bloqueantes)
    if (typeof CloudSync !== 'undefined') CloudSync.init();
    if (typeof Missions !== 'undefined') Missions.verificarMissoes().catch(console.warn);
});

    // ========== TEMA CLARO / ESCURO ==========
    function aplicarTema() {
        const isLight = localStorage.getItem('theme') === 'light';
        if (isLight) {
            document.body.classList.add('light-theme');
        } else {
            document.body.classList.remove('light-theme');
        }
    }
    aplicarTema();
    // O toggle será ligado no attachConfigEvents (configurações)