const questions = [
    { q: "Quando e nosso aniversario de namoro?", options: ["16/Outubro/2025", "16/Setembro/2025", "16/Outubro/2024", "16/Setembro/2024"], ans: 2 },
    { q: "Qual é o nome dos nossos futuros filhos?", options: ["Matteo e Luanna", "Aurora e Rodrigo", "Cecilia e Beijamin ", "Luana e Mateo"], ans: 0 },
    { q: "Qual é o nosso meme interno ?", options: ["222222233331111", "So mais 1 Minutinho", "fraquinho", "Broxaaa"], ans: 1 },
    { q: "Qual é minha data de nascimento?", options: ["19/Março/2008", "15/Abril/2009", "17/Março/2008", "15/Março/2009"], ans: 3 },
    { q: "Qual é o apelido mais carinhoso que te dei?", options: ["Princesa", "Girassol", "Yuh", "Bem"], ans: 2 }
];

let currentQuestion = 0; let score = 0;

function renderQuiz() {
    const qText = document.getElementById('question-text');
    const opts = document.getElementById('options-container');
    if (currentQuestion >= questions.length) { checkFinalScore(); return; }
    
    const q = questions[currentQuestion];
    qText.innerText = q.q;
    
    const letters = ['A', 'B', 'C', 'D']; // Letrinhas premium
    
    opts.innerHTML = q.options.map((opt, index) => 
        `<button class="quiz-btn" onclick="answerQuiz(${index}, this)">
            <span class="quiz-letter">${letters[index]}</span>
            <span class="quiz-text">${opt}</span>
        </button>`
    ).join('');
}

window.answerQuiz = function(index, btnElement) {
    const isCorrect = index === questions[currentQuestion].ans;
    
    // Desativa todos os botões após clique
    const buttons = document.querySelectorAll('.quiz-btn');
    buttons.forEach(b => b.style.pointerEvents = 'none');

    if (isCorrect) {
        btnElement.classList.add('correct');
        score++;
    } else {
        btnElement.classList.add('wrong');
        buttons[questions[currentQuestion].ans].classList.add('correct'); // Mostra a certa
    }

    setTimeout(() => {
        currentQuestion++;
        renderQuiz();
    }, 1500); // Pausa para ver a cor antes de pular
};

function checkFinalScore() {
    const container = document.getElementById('quiz-container');
    const feedback = document.getElementById('quiz-feedback');
    const btn = document.getElementById('btn-universe');
    
    container.style.display = 'none';
    if (score >= questions.length - 1) { // Tolera 1 erro
        feedback.innerHTML = "<h3 style='color: var(--gold); font-size: 1.5rem;'>Você tem a chave do meu coração! 💛</h3>";
        btn.classList.remove('hidden');
        gsap.fromTo(btn, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: "back.out" });
    } else {
        feedback.innerHTML = `<h3>Quase lá... Vamos tentar de novo?</h3><button class='btn-premium' style='margin-top:20px;' onclick='location.reload()'>Refazer Quiz</button>`;
    }
}