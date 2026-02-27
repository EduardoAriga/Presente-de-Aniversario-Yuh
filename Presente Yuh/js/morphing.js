import { getParticleMaterial, getParticleMesh } from './particles.js';
import { sceneState } from './three-scene.js';

function textToCoordinates(text, count, scale = 0.1) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = 600; canvas.height = 200;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 55px Helvetica';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const pixels = [];
    for (let y = 0; y < canvas.height; y += 2) {
        for (let x = 0; x < canvas.width; x += 2) {
            const index = (y * canvas.width + x) * 4;
            if (imgData[index] > 128) pixels.push({ x: (x - canvas.width / 2) * scale, y: -(y - canvas.height / 2) * scale, z: (Math.random() - 0.5) * 2 });
        }
    }
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const p = pixels[i % pixels.length] || {x:0, y:0, z:0};
        positions[i * 3] = p.x; positions[i * 3 + 1] = p.y; positions[i * 3 + 2] = p.z;
    }
    return positions;
}

export function getMorphTargets(count, buffer1, buffer2) {
    const t1 = textToCoordinates("EU TE AMO", count, 0.14);
    const t2 = textToCoordinates("PARA SEMPRE", count, 0.10);
    for(let i=0; i < count * 3; i++){ buffer1[i] = t1[i]; buffer2[i] = t2[i]; }
}

export function startCinematicSequence() {
    const mat = getParticleMaterial();
    const mesh = getParticleMesh(); 
    const btn = document.getElementById('btn-restart');
    const hint = document.getElementById('gesture-hint');
    if(hint) hint.classList.add('hidden');
    
    const tl = gsap.timeline();
    const currentY = mesh.rotation.y;
    const targetY = Math.round(currentY / (Math.PI * 2)) * (Math.PI * 2);
    
    gsap.to(mesh.rotation, { y: targetY, duration: 1.5, ease: "power2.inOut" });
    gsap.to(sceneState, { rotationSpeed: 0, duration: 1.5, ease: "power2.inOut" });

    tl.to(mat.uniforms.uExplosion, { value: 1.5, duration: 0.5, ease: "power2.in" })
      .to(mat.uniforms.uExplosion, { value: 0.0, duration: 1.5, ease: "power2.out" })
      .to(mat.uniforms.uMorph1, { value: 1.0, duration: 2.0, ease: "power3.inOut" }, "-=1.5")
      .to({}, { duration: 3.5 }) 
      .to(mat.uniforms.uExplosion, { value: 2.0, duration: 0.5, ease: "power2.in" })
      .to(mat.uniforms.uExplosion, { value: 0.0, duration: 1.5, ease: "power2.out" })
      .to(mat.uniforms.uMorph2, { value: 1.0, duration: 2.0, ease: "power3.inOut" }, "-=1.5")
      .to({}, { duration: 4.0 })
      .to(mat.uniforms.uExplosion, { value: 15.0, duration: 4.0, ease: "power2.in" }) 
      .to(mesh.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 2.0, ease: "power1.inOut" }, "-=2.0") 
      .to({}, { duration: 1.5 }) 
      .call(() => {
          btn.classList.remove('hidden');
          gsap.fromTo(btn, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 });
      });

    btn.onclick = () => {
        btn.classList.add('hidden');
        gsap.to(mesh.scale, { x: 1, y: 1, z: 1, duration: 2, ease: "power2.out" }); 
        gsap.to(sceneState, { rotationSpeed: 0.1, duration: 2 });
        gsap.to(mat.uniforms.uExplosion, { value: 0, duration: 2 });
        gsap.to(mat.uniforms.uMorph1, { value: 0, duration: 2 });
        gsap.to(mat.uniforms.uMorph2, { value: 0, duration: 2 });
        if(hint) hint.classList.remove('hidden');
    };
}