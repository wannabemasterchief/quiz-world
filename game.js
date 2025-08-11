const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

//ui elements
const introScreen = document.getElementById('intro-screen');
const startBtn = document.getElementById('start-btn');
const gameInfo = document.getElementById('game-info');
const quizContainer = document.getElementById('quiz-container');
const questionEl = document.getElementById('question');
const answerBtns = document.querySelectorAll('.answer-btn');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const levelEl = document.getElementById('level');

let currentLevel = 0;
let score = 0;
let lives = 3;
let quizActive = false;

const player = {
    x: 50,
    y: 280,
    width: 100,
    height: 100,
    speed: 5,
    dx: 0,
    sprite: new Image(),
    frameX: 0,
    gameFrame: 0,
    staggerFrames: 5,
    numFrames: 8,
    spriteWidth: 128,
    spriteHeight: 128,
    movingLeft: false
};

const portal = {
    x: 650,
    y: 280,
    width: 80,
    height: 80,
    sprite: new Image()
};

const images = {
    player: 'run.png',
    portal: 'portal.png',
    backgrounds: {
        forest: 'forest-bg.png',
        space: 'space-bg.png',
        underwater: 'underwater-bg.png'
    }
};
let imagesLoaded = 0;
let totalImages = 2;

// Audio 
const introMusic = new Audio('music.mp3');
introMusic.loop = true;
introMusic.volume = 0.5; // 50% volume
const correctSound = new Audio('correct.mp3');
const incorrectSound = new Audio('incorrect.mp3');

// Levels 
const levels = [
    {
        name: "The Forest",
        background: images.backgrounds.forest,
        quizData: [
            { question: "What is the main component of Earth's atmosphere?", answers: { a: "Oxygen", b: "Nitrogen", c: "Carbon Dioxide" }, correct: "b" },
            { question: "Which is the largest mammal?", answers: { a: "Elephant", b: "Blue Whale", c: "Giraffe" }, correct: "b" },
            { question: "What do bees primarily collect from flowers?", answers: { a: "Pollen", b: "Nectar", c: "Water" }, correct: "b" }
        ]
    },
    {
        name: "Outer Space",
        background: images.backgrounds.space,
        quizData: [
            { question: "What is the name of the galaxy we live in?", answers: { a: "Andromeda", b: "Triangulum", c: "Milky Way" }, correct: "c" },
            { question: "Which planet is known for its rings?", answers: { a: "Jupiter", b: "Saturn", c: "Uranus" }, correct: "b" },
            { question: "What is a light-year?", answers: { a: "A unit of time", b: "A unit of distance", c: "A unit of speed" }, correct: "b" }
        ]
    },
    {
        name: "Underwater World",
        background: images.backgrounds.underwater,
        quizData: [
            { question: "What is the largest coral reef system in the world?", answers: { a: "Great Barrier Reef", b: "Belize Barrier Reef", c: "Red Sea Coral Reef" }, correct: "a" },
            { question: "Which creature is known for changing its color?", answers: { a: "Dolphin", b: "Shark", c: "Octopus" }, correct: "c" },
            { question: "What gas do fish breathe underwater?", answers: { a: "Oxygen", b: "Carbon Dioxide", c: "Nitrogen" }, correct: "a" }
        ]
    }
];
let currentQuiz = 0;

function startGame() {
    introMusic.pause();
    introMusic.currentTime = 0;
    
    introScreen.classList.add('hidden');
    gameInfo.classList.remove('hidden');
    canvas.classList.remove('hidden');
    quizContainer.classList.remove('hidden');
    init();
}

function init() {
    loadLevel(currentLevel);
    loadImages();
}

function loadImages() {
    player.sprite.src = images.player;
    portal.sprite.src = images.portal;

    player.sprite.onload = imageLoaded;
    portal.sprite.onload = imageLoaded;
}

function imageLoaded() {
    imagesLoaded++;
    if (imagesLoaded >= totalImages) {
        gameLoop();
    }
}

function loadLevel(levelIndex) {
    const level = levels[levelIndex];
    currentQuiz = 0;
    lives = 3;
    score = 0;
    updateUI();

    canvas.style.backgroundImage = `url(${level.background})`;

    player.x = 50;
    player.y = 280;
}

// game Loop 
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function update() {
    if (quizActive) return;

    player.x += player.dx;

    if (player.dx !== 0) {
        player.gameFrame++;
        if (player.gameFrame % player.staggerFrames === 0) {
            if (player.frameX < player.numFrames - 1) player.frameX++;
            else player.frameX = 0;
        }
    } else {
        player.frameX = 0;
    }

    if (
        player.x < portal.x + portal.width &&
        player.x + player.width > portal.x &&
        player.y < portal.y + portal.height &&
        player.y + player.height > portal.y
    ) {
        startQuiz();
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(portal.sprite, portal.x, portal.y, portal.width, portal.height);

    ctx.save();
    if (player.movingLeft) {
        ctx.scale(-1, 1);
        ctx.drawImage(player.sprite, player.frameX * player.spriteWidth, 0, player.spriteWidth, player.spriteHeight, -player.x - player.width, player.y, player.width, player.height);
    } else {
        ctx.drawImage(player.sprite, player.frameX * player.spriteWidth, 0, player.spriteWidth, player.spriteHeight, player.x, player.y, player.width, player.height);
    }
    ctx.restore();
}

function updateUI() {
    scoreEl.textContent = score;
    livesEl.textContent = lives;
    levelEl.textContent = levels[currentLevel].name;
}

// controls
function moveRight() {
    player.dx = player.speed;
    player.movingLeft = false;
}

function moveLeft() {
    player.dx = -player.speed;
    player.movingLeft = true;
}

function stopMove() {
    player.dx = 0;
}

document.addEventListener('keydown', (e) => {
    if (quizActive) return;
    if (e.key === 'ArrowRight' || e.key === 'd') moveRight();
    if (e.key === 'ArrowLeft' || e.key === 'a') moveLeft();
});

document.addEventListener('keyup', (e) => {
    if ((e.key === 'ArrowRight' || e.key === 'd') || (e.key === 'ArrowLeft' || e.key === 'a')) {
        stopMove();
    }
});

// quiz 
function startQuiz() {
    if (quizActive) return;
    quizActive = true;
    player.dx = 0;

    const level = levels[currentLevel];
    if (currentQuiz >= level.quizData.length) {
        levelComplete();
        return;
    }
    loadQuiz(level.quizData[currentQuiz]);
    quizContainer.classList.add('visible');
}

function loadQuiz(data) {
    questionEl.innerText = data.question;
    answerBtns.forEach(btn => {
        const answerId = btn.id;
        btn.innerText = data.answers[answerId];
        btn.className = 'answer-btn';
        btn.disabled = false;
    });
}

function selectAnswer(e) {
    const selectedBtn = e.target;
    const level = levels[currentLevel];
    const correct = level.quizData[currentQuiz].correct === selectedBtn.id;

    if (correct) {
        selectedBtn.classList.add('correct');
        correctSound.play();
        score += 10;
    } else {
        selectedBtn.classList.add('incorrect');
        incorrectSound.play();
        lives--;
    }
    
    updateUI();
    answerBtns.forEach(btn => btn.disabled = true);

    setTimeout(() => {
        quizContainer.classList.remove('visible');
        player.x -= 30;
        
        if (lives <= 0) {
            gameOver();
            return;
        }

        currentQuiz++;
        if (currentQuiz >= level.quizData.length) {
            levelComplete();
        } else {
            quizActive = false;
        }
    }, 1500);
}

function levelComplete() {
    currentLevel++;
    if (currentLevel >= levels.length) {
        gameWon();
    } else {
        alert("Level Complete! Moving to the next level.");
        loadLevel(currentLevel);
        quizActive = false;
    }
}

function gameOver() {
    alert("Game Over! Restarting level.");
    loadLevel(currentLevel);
    quizActive = false;
}

function gameWon() {
    alert("Congratulations! You have completed all levels!");
    currentLevel = 0;
    loadLevel(currentLevel);
    quizActive = false;
}

answerBtns.forEach(btn => btn.addEventListener('click', selectAnswer));
startBtn.addEventListener('click', startGame);

// intro music
function startIntroMusic() {
    introMusic.play().catch(err => {
        console.log('Audio autoplay blocked. Music will start after user interaction.');
    });
}

document.addEventListener('DOMContentLoaded', () => {
    startIntroMusic();
});

// Also try to start music on first user interaction if autoplay was blocked
document.addEventListener('click', () => {
    if (introMusic.paused && !introScreen.classList.contains('hidden')) {
        startIntroMusic();
    }
}, { once: true });
