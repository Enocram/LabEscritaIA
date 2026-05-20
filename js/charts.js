// js/charts.js
window.Charts = {
    drawGauge(ctx, value, width, height) {
        const cx = width/2;
        const cy = height - 30;
        const radius = Math.min(width, height*0.6) * 0.7;
        const startAngle = 0.8 * Math.PI;
        const endAngle = 2.2 * Math.PI;
        const fullArc = endAngle - startAngle;
        const currentAngle = startAngle + (value / 100) * fullArc;
        
        ctx.clearRect(0, 0, width, height);
        // Fundo (cinza)
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.strokeStyle = '#2d2d3a';
        ctx.lineWidth = Math.max(12, radius * 0.12);
        ctx.stroke();
        // Parte colorida (azul)
        if (value > 0) {
            ctx.beginPath();
            ctx.arc(cx, cy, radius, startAngle, currentAngle);
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = Math.max(12, radius * 0.12);
            ctx.stroke();
        }
        // Texto central
        ctx.fillStyle = 'white';
        ctx.font = `bold ${Math.floor(radius * 0.35)}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${value}%`, cx, cy - 5);
    },
    
    drawRadar(ctx, metrics, labels) {
        const angles = [0, 72, 144, 216, 288].map(d => d * Math.PI / 180);
        const radius = 80;
        const cx = 100;
        const cy = 90;
        ctx.clearRect(0, 0, 200, 200);
        // linhas de grade
        for (let i = 0; i < 5; i++) {
            let ang = angles[i];
            let x = cx + radius * Math.cos(ang);
            let y = cy + radius * Math.sin(ang);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(x, y);
            ctx.strokeStyle = '#333';
            ctx.stroke();
        }
        let points = metrics.map((v, i) => {
            let r = radius * Math.min(1, Math.max(0, v));
            return { x: cx + r * Math.cos(angles[i]), y: cy + r * Math.sin(angles[i]) };
        });
        ctx.beginPath();
        points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.closePath();
        ctx.fillStyle = 'rgba(59,130,246,0.3)';
        ctx.fill();
        ctx.strokeStyle = '#8b5cf6';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
};