gsap.registerPlugin(ScrollTrigger);

document.addEventListener("DOMContentLoaded", () => {
    const preloader = document.getElementById('preloader');
    const btnEnter = document.getElementById('btn-enter');
    const loadingText = document.getElementById('loading-text');
    const mainContent = document.getElementById('main-content');
    const bgMusic = document.getElementById('bg-music');

    window.onload = () => {
        setTimeout(() => {
            loadingText.classList.add('hidden');
            btnEnter.classList.remove('hidden');
        }, 1500);
    };

    btnEnter.addEventListener('click', () => {
        bgMusic.volume = 0.5;
        bgMusic.play().catch(e => console.log("Áudio bloqueado:", e));
        preloader.classList.add('fade-out');
        mainContent.classList.remove('hidden');
        iniciarAnimacoes();
    });

    function iniciarAnimacoes() {
        gsap.to(".glow-text", { opacity: 1, y: 0, duration: 2, ease: "power4.out" });

        const sections = document.querySelectorAll("section:not(.hero)");
        sections.forEach(sec => {
            gsap.from(sec, {
                opacity: 0, y: 50, duration: 1,
                scrollTrigger: { trigger: sec, start: "top 80%", toggleActions: "play none none reverse" }
            });
        });

        // Cole o seu texto personalizado aqui dentro, entre as crases
        const letter = `Feliz aniversário!\n\nHoje celebramos mais um ano da sua vida. Que este novo ciclo seja repleto de alegrias, sonhos realizados e momentos inesquecíveis.\n\nAproveite muito o seu dia!\n\nCom carinho,\nEduardo.`;
        
        let i = 0; let typeWriterStarted = false;
        const textTarget = document.getElementById("typewriter-text");

        function typeWriter() {
            if (i < letter.length) {
                textTarget.innerHTML += letter.charAt(i) === '\n' ? '<br>' : letter.charAt(i);
                i++; setTimeout(typeWriter, 20);
            }
        }

        ScrollTrigger.create({ trigger: ".letter-section", start: "top 60%", onEnter: () => {
            if (!typeWriterStarted) { typeWriterStarted = true; typeWriter(); }
        }});

        if(typeof updateCounter === "function") updateCounter();
        if(typeof renderQuiz === "function") renderQuiz();
    }
});