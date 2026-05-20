// js/utils.js
window.Utils = {
    debounce(fn, delay) { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); }; },
    showToast(msg, type='info') { 
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = msg;
        toast.style.cssText = `position:fixed; bottom:20px; left:50%; transform:translateX(-50%); background:#1e1e2a; color:#fff; padding:8px 20px; border-radius:40px; z-index:9999; backdrop-filter:blur(8px); border-left:4px solid ${type==='error'?'#f87171':'#10b981'}; font-size:0.9rem;`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    },
    formatDate(date) { return new Date(date).toLocaleString(); },
    truncate(text, len=100) { return text.length > len ? text.slice(0,len)+'...' : text; }
};