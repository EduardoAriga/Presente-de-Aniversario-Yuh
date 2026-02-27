function updateCounter() {
    const startDate = new Date(2024, 9, 16, 22, 27, 0); 
    const target = document.getElementById("counter-grid");
    if (!target) return;
    function calculate() {
        const now = new Date(); const diff = now - startDate;
        if (diff < 0) { target.innerHTML = `<div class="counter-val">Aguardando...</div>`; return; }
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / 1000 / 60) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        target.innerHTML = `
            <div class="counter-card"><div class="counter-val">${days}</div><div class="counter-label">Dias</div></div>
            <div class="counter-card"><div class="counter-val">${hours}</div><div class="counter-label">Horas</div></div>
            <div class="counter-card"><div class="counter-val">${minutes}</div><div class="counter-label">Min</div></div>
            <div class="counter-card"><div class="counter-val">${seconds}</div><div class="counter-label">Seg</div></div>
        `;
    }
    calculate(); setInterval(calculate, 1000);
}