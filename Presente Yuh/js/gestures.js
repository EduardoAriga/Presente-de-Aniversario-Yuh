import { startCinematicSequence } from './morphing.js';
import { sceneState } from './three-scene.js';

let isSlideshowRunning = false;

// COLOQUE O NOME DAS SUAS FOTOS AQUI!
const photos = ['assets/foto1.jpg', 'assets/foto2.jpg', 'assets/foto3.jpg', 'assets/foto4.jpg', 'assets/foto5.jpg', 'assets/foto6.jpg', 'assets/foto7.jpg', 'assets/foto8.jpg', 'assets/foto9.jpg', 'assets/foto10.jpg']; 

export function initGestures(controllers) {
    const videoElement = document.querySelector('.input_video');
    const { particleSystem } = controllers;
    let isHeartExpanded = false;

    // IA MediaPipe Hands
    try {
        const hands = new Hands({locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`});
        hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.7, minTrackingConfidence: 0.7 });

        hands.onResults((results) => {
            if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) return;
            const landmarks = results.multiHandLandmarks[0];
            const getDist = (p1, p2) => Math.hypot(p1.x - p2.x, p1.y - p2.y);
            
            const pinchDist = getDist(landmarks[4], landmarks[8]); 
            const handOpenDist = getDist(landmarks[0], landmarks[12]); 

            if (pinchDist < 0.05 && isHeartExpanded && !isSlideshowRunning) {
                startSlideshow();
            } else if (handOpenDist > 0.4 && !isHeartExpanded && !isSlideshowRunning) {
                gsap.to(particleSystem.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.5 });
                isHeartExpanded = true;
            } else if (handOpenDist < 0.2 && isHeartExpanded && !isSlideshowRunning) {
                gsap.to(particleSystem.scale, { x: 1.0, y: 1.0, z: 1.0, duration: 0.5 });
                isHeartExpanded = false;
            }
        });

        const camera = new Camera(videoElement, { onFrame: async () => { await hands.send({image: videoElement}); }, width: 320, height: 240 });
        camera.start().catch(() => console.log("Câmera IA ignorada."));
    } catch (e) { console.log("MediaPipe offline."); }

    // Interação de Mouse/Touch
    let isDragging = false; let previousX = 0;
    const handleStart = (x) => { isDragging = true; previousX = x; sceneState.rotationSpeed = 0; };
    const handleMove = (x) => { if (!isDragging) return; sceneState.rotationSpeed = (x - previousX) * 0.01; previousX = x; };
    const handleEnd = () => { isDragging = false; gsap.to(sceneState, { rotationSpeed: 0.1, duration: 2 }); };
    
    window.addEventListener('mousedown', (e) => handleStart(e.clientX));
    window.addEventListener('mousemove', (e) => handleMove(e.clientX));
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchstart', (e) => handleStart(e.touches[0].clientX));
    window.addEventListener('touchmove', (e) => handleMove(e.touches[0].clientX));
    window.addEventListener('touchend', handleEnd);
}

function startSlideshow() {
    isSlideshowRunning = true;
    const container = document.getElementById('slideshow-container');
    const imgEl = document.getElementById('current-photo');
    const bgOverlay = document.getElementById('slideshow-bg');
    let index = 0;

    bgOverlay.classList.add('active');
    container.classList.remove('hidden');

    function showNext() {
        if (index >= photos.length) {
            gsap.to(container, { opacity: 0, duration: 1, onComplete: () => {
                container.classList.add('hidden');
                bgOverlay.classList.remove('active');
                startCinematicSequence();
            }});
            return;
        }
        imgEl.src = photos[index];
        gsap.fromTo(container, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 1.5 });
        gsap.to(container, { opacity: 0, delay: 4, duration: 1.5, onComplete: () => { index++; showNext(); }});
    }
    showNext();
}