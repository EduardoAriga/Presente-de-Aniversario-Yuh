import * as THREE from 'three';
import { getMorphTargets } from './morphing.js';

const PARTICLE_COUNT = 12000;
let material;
let particleMesh;

export function createHeartParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const target1 = new Float32Array(PARTICLE_COUNT * 3); 
    const target2 = new Float32Array(PARTICLE_COUNT * 3); 
    const randoms = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        let x, y, z;
        while(true) {
            x = (Math.random() - 0.5) * 2.5; y = (Math.random() - 0.5) * 2.5; z = (Math.random() - 0.5) * 2.5;
            const a = x*x + 2.25*z*z + y*y - 1.0;
            if (a*a*a - x*x*y*y*y - 0.1125*z*z*y*y*y < 0) break;
        }
        positions[i * 3] = x * 10; positions[i * 3 + 1] = y * 10; positions[i * 3 + 2] = z * 10;
        randoms[i] = Math.random();
    }

    getMorphTargets(PARTICLE_COUNT, target1, target2);

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aTarget1', new THREE.BufferAttribute(target1, 3));
    geometry.setAttribute('aTarget2', new THREE.BufferAttribute(target2, 3));
    geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));

    material = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 }, uMorph1: { value: 0.0 }, uMorph2: { value: 0.0 }, 
            uColor: { value: new THREE.Color(0xFFD700) }, uExplosion: { value: 0.0 }
        },
        vertexShader: `
            uniform float uTime; uniform float uMorph1; uniform float uMorph2; uniform float uExplosion;
            attribute vec3 aTarget1; attribute vec3 aTarget2; attribute float aRandom;
            varying float vAlpha; varying float vVisible;
            void main() {
                vec3 pos = mix(position, aTarget1, uMorph1); pos = mix(pos, aTarget2, uMorph2);
                vVisible = max(uMorph1, uMorph2);
                pos.y += sin(uTime * 1.5 + aRandom * 10.0) * 0.3 * (1.0 - vVisible);
                vec3 dir = normalize(pos); pos += dir * uExplosion * aRandom * 15.0;
                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                float baseSize = mix(18.0, 35.0, vVisible);
                gl_PointSize = (baseSize / -mvPosition.z) * (1.0 + aRandom * 1.5);
                gl_Position = projectionMatrix * mvPosition;
                vAlpha = 0.4 + aRandom * 0.6;
            }
        `,
        fragmentShader: `
            uniform vec3 uColor; varying float vAlpha; varying float vVisible;
            void main() {
                float dist = length(gl_PointCoord - vec2(0.5));
                float intensity = exp(-pow(dist * 3.0, 2.0)); 
                if (intensity < 0.05) discard;
                float alpha = mix(vAlpha * intensity, intensity * 1.5, vVisible);
                vec3 coreColor = vec3(1.0, 0.9, 0.6); 
                vec3 baseColor = mix(uColor, coreColor, intensity * 0.6);
                vec3 finalColor = mix(baseColor * intensity, baseColor * 2.5, vVisible); 
                gl_FragColor = vec4(finalColor, alpha);
            }
        `,
        blending: THREE.AdditiveBlending, depthTest: false, transparent: true
    });

    particleMesh = new THREE.Points(geometry, material);
    return particleMesh;
}
export function updateParticles(time) { if (material) material.uniforms.uTime.value = time; }
export function getParticleMaterial() { return material; }
export function getParticleMesh() { return particleMesh; }