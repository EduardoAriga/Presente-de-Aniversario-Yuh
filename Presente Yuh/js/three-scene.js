import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { createHeartParticles, updateParticles } from './particles.js';

export const sceneState = { rotationSpeed: 0.1 };

export async function initScene() {
    const container = document.getElementById('webgl-container');
    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000); 
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    
    const aspect = window.innerWidth / window.innerHeight;
    const camera = new THREE.PerspectiveCamera(45, aspect, 1, 1000);
    camera.position.z = aspect < 1 ? 80 : 50; 

    const particleSystem = createHeartParticles();
    scene.add(particleSystem);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85));

    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        particleSystem.rotation.y += sceneState.rotationSpeed * clock.getDelta() * 5.0;
        updateParticles(clock.getElapsedTime());
        composer.render();
    }
    animate();

    window.addEventListener('resize', () => {
        const newAspect = window.innerWidth / window.innerHeight;
        camera.aspect = newAspect;
        camera.position.z = newAspect < 1 ? 80 : 50; 
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        composer.setSize(window.innerWidth, window.innerHeight);
    });

    return { scene, camera, particleSystem };
}