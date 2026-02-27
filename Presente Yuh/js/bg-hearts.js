document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById('heart-waterfall');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;
    const particles = [];
    function resize() { width = window.innerWidth; height = window.innerHeight; canvas.width = width; canvas.height = height; }
    window.addEventListener('resize', resize); resize();
    class Heart {
        constructor() { this.reset(true); }
        reset(randomY = false) {
            this.x = Math.random() * width; this.y = randomY ? Math.random() * height : -20;
            this.size = Math.random() * 2 + 1; this.speedY = Math.random() * 1.5 + 0.5; this.opacity = Math.random() * 0.4 + 0.1;
        }
        update() { this.y += this.speedY; this.x += Math.sin(this.y * 0.01) * 0.5; if (this.y > height) this.reset(); }
        draw() {
            ctx.fillStyle = `rgba(255, 215, 0, ${this.opacity})`; ctx.beginPath(); const s = this.size;
            ctx.moveTo(this.x, this.y);
            ctx.bezierCurveTo(this.x - s*2, this.y - s*2, this.x - s*4, this.y + s*2, this.x, this.y + s*5);
            ctx.bezierCurveTo(this.x + s*4, this.y + s*2, this.x + s*2, this.y - s*2, this.x, this.y); ctx.fill();
        }
    }
    for (let i = 0; i < 60; i++) particles.push(new Heart());
    function anim() { ctx.clearRect(0, 0, width, height); particles.forEach(p => { p.update(); p.draw(); }); requestAnimationFrame(anim); }
    anim();
});