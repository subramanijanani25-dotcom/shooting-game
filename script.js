
// =====================================
// SKULL SHOOTER GAME
// HTML5 CANVAS + JAVASCRIPT
// =====================================

// 1. GET HTML ELEMENTS

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScore");
const killsDisplay = document.getElementById("kills");

const healthBar = document.getElementById("healthBar");
const healthText = document.getElementById("healthText");

const levelDisplay = document.getElementById("level");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayLabel = document.getElementById("overlayLabel");
const overlayDescription = document.getElementById("overlayDescription");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");


// 2. GAME VARIABLES

let score = 0;
let kills = 0;
let health = 100;
let level = 1;

let gameRunning = false;
let gameOver = false;

let animationId = null;
let lastTime = 0;
let enemyTimer = 0;

let highScore = Number(localStorage.getItem("skullHighScore")) || 0;

highScoreDisplay.textContent = highScore;


// 3. PLAYER OBJECT

const player = {
    x: 450,
    y: 420,
    width: 42,
    height: 42,
    speed: 330,
    color: "#00e5ff"
};


// 4. GAME OBJECT ARRAYS

let bullets = [];
let enemies = [];
let particles = [];


// 5. KEYBOARD INPUT

const keys = {};

document.addEventListener("keydown", function(event) {

    keys[event.key.toLowerCase()] = true;

    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(event.key.toLowerCase())) {
        event.preventDefault();
    }

    if (event.code === "Space") {
        shoot();
    }

    if (event.key === "Escape" && !gameOver) {
        togglePause();
    }
});

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});


// 6. PLAYER MOVEMENT

function movePlayer(deltaTime) {

    const distance = player.speed * deltaTime;

    if (keys["arrowleft"] || keys["a"]) {
        player.x -= distance;
    }

    if (keys["arrowright"] || keys["d"]) {
        player.x += distance;
    }

    if (keys["arrowup"] || keys["w"]) {
        player.y -= distance;
    }

    if (keys["arrowdown"] || keys["s"]) {
        player.y += distance;
    }

    // Keep player inside the canvas

    player.x = Math.max(25, Math.min(canvas.width - 25, player.x));

    player.y = Math.max(25, Math.min(canvas.height - 25, player.y));
}


// 7. SHOOTING FUNCTION

function shoot() {

    if (!gameRunning || gameOver) return;

    bullets.push({
        x: player.x,
        y: player.y - 25,
        speed: 520,
        radius: 5
    });

    playSound(650, 0.05);
}


// 8. CREATE ENEMIES

function createEnemy() {

    const x = 35 + Math.random() * (canvas.width - 70);

    enemies.push({
        x: x,
        y: -30,
        radius: 21,
        speed: 90 + level * 12,
        rotation: 0,
        phase: Math.random() * Math.PI * 2
    });
}


// 9. DRAW BACKGROUND

function drawBackground(time) {

    // Background color

    ctx.fillStyle = "#080d1b";

    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid effect

    ctx.strokeStyle = "rgba(0, 229, 255, 0.07)";
    ctx.lineWidth = 1;

    for (let x = 0; x < canvas.width; x += 45) {

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += 45) {

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Moving stars

    for (let i = 0; i < 45; i++) {

        let x = (i * 97) % canvas.width;

        let y = (i * 53 + time * 0.015) % canvas.height;

        ctx.fillStyle = "rgba(255,255,255,0.4)";

        ctx.fillRect(x, y, 2, 2);
    }
}


// 10. DRAW PLAYER

function drawPlayer(time) {

    ctx.save();

    ctx.translate(player.x, player.y);

    // Glow effect

    ctx.shadowBlur = 20;
    ctx.shadowColor = player.color;

    // Player body

    ctx.fillStyle = "#00e5ff";

    ctx.beginPath();

    ctx.moveTo(0, -24);
    ctx.lineTo(20, 18);
    ctx.lineTo(0, 10);
    ctx.lineTo(-20, 18);

    ctx.closePath();

    ctx.fill();

    // Inner design

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.arc(0, -3, 5 + Math.sin(time * 0.008) * 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}


// 11. DRAW SKULL ENEMIES

function drawEnemies(time) {

    enemies.forEach(enemy => {

        ctx.save();

        ctx.translate(enemy.x, enemy.y);

        enemy.rotation += 0.005;

        ctx.rotate(Math.sin(time * 0.002 + enemy.phase) * 0.1);

        // Skull glow

        ctx.shadowBlur = 18;
        ctx.shadowColor = "#b45cff";

        // Skull head

        ctx.fillStyle = "#d9d9e8";

        ctx.beginPath();

        ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);

        ctx.fill();

        // Skull jaw

        ctx.shadowBlur = 0;

        ctx.fillStyle = "#aeb0c8";

        ctx.fillRect(-11, 12, 22, 10);

        // Eyes

        ctx.fillStyle = "#9b39ff";

        ctx.beginPath();
        ctx.arc(-8, -4, 5, 0, Math.PI * 2);
        ctx.arc(8, -4, 5, 0, Math.PI * 2);
        ctx.fill();

        // Nose

        ctx.fillStyle = "#303044";

        ctx.beginPath();
        ctx.moveTo(0, 3);
        ctx.lineTo(-3, 9);
        ctx.lineTo(3, 9);
        ctx.closePath();
        ctx.fill();

        // Teeth

        ctx.fillStyle = "#303044";

        for (let i = -7; i <= 7; i += 7) {
            ctx.fillRect(i - 1, 14, 2, 7);
        }

        ctx.restore();
    });
}


// 12. DRAW BULLETS

function drawBullets() {

    bullets.forEach(bullet => {

        ctx.save();

        ctx.shadowBlur = 15;
        ctx.shadowColor = "#00e5ff";

        ctx.fillStyle = "#00e5ff";

        ctx.beginPath();

        ctx.arc(
            bullet.x,
            bullet.y,
            bullet.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
    });
}


// 13. CREATE EXPLOSION PARTICLES

function createExplosion(x, y) {

    for (let i = 0; i < 12; i++) {

        const angle = Math.random() * Math.PI * 2;

        const speed = 60 + Math.random() * 150;

        particles.push({

            x: x,
            y: y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            life: 0.5,
            maxLife: 0.5
        });
    }
}


// 14. DRAW PARTICLES

function drawParticles(deltaTime) {

    particles.forEach(particle => {

        particle.x += particle.vx * deltaTime;
        particle.y += particle.vy * deltaTime;

        particle.life -= deltaTime;

        ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);

        ctx.fillStyle = "#b45cff";

        ctx.beginPath();

        ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);

        ctx.fill();

    });

    ctx.globalAlpha = 1;

    particles = particles.filter(p => p.life > 0);
}


// 15. UPDATE BULLETS

function updateBullets(deltaTime) {

    bullets.forEach(bullet => {

        bullet.y -= bullet.speed * deltaTime;

    });

    bullets = bullets.filter(bullet => bullet.y > -10);
}


// 16. UPDATE ENEMIES

function updateEnemies(deltaTime, time) {

    enemies.forEach(enemy => {

        enemy.y += enemy.speed * deltaTime;

        enemy.x += Math.sin(time * 0.002 + enemy.phase) * 20 * deltaTime;

    });

}


// 17. COLLISION DETECTION

function checkCollisions() {

    bullets.forEach((bullet, bulletIndex) => {

        enemies.forEach((enemy, enemyIndex) => {

            const dx = bullet.x - enemy.x;
            const dy = bullet.y - enemy.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < enemy.radius + bullet.radius) {

                // Remove bullet

                bullets.splice(bulletIndex, 1);

                // Create explosion

                createExplosion(enemy.x, enemy.y);

                // Remove enemy

                enemies.splice(enemyIndex, 1);

                // Update score

                score += 10;

                kills++;

                scoreDisplay.textContent = String(score).padStart(4, "0");

                killsDisplay.textContent = String(kills).padStart(2, "0");

                // Level progression

                level = Math.floor(score / 100) + 1;

                levelDisplay.textContent = String(level).padStart(2, "0");

                playSound(250, 0.12);

                return;
            }

        });

    });

}


// 18. CHECK ENEMY REACHING PLAYER

function checkEnemyDamage() {

    enemies = enemies.filter(enemy => {

        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        // Enemy touches player

        if (distance < 38) {

            health -= 15;

            health = Math.max(0, health);

            updateHealth();

            createExplosion(enemy.x, enemy.y);

            playSound(100, 0.2);

            if (health <= 0) {
                endGame();
            }

            return false;
        }

        // Enemy escapes the screen

        if (enemy.y > canvas.height + 30) {

            health -= 10;

            health = Math.max(0, health);

            updateHealth();

            if (health <= 0) {
                endGame();
            }

            return false;
        }

        return true;

    });

}


// 19. UPDATE HEALTH

function updateHealth() {

    healthBar.style.width = health + "%";

    healthText.textContent = health + "%";

    if (health <= 30) {

        healthBar.style.background = "#ff4268";

        healthText.style.color = "#ff4268";

    } else {

        healthBar.style.background =
            "linear-gradient(90deg, #24e69a, #00e5ff)";

        healthText.style.color = "#5ef2a0";
    }
}


// 20. ENEMY GENERATION

function spawnEnemies(deltaTime) {

    enemyTimer += deltaTime;

    const spawnInterval = Math.max(0.35, 1.3 - level * 0.06);

    if (enemyTimer >= spawnInterval) {

        createEnemy();

        enemyTimer = 0;
    }
}


// 21. UPDATE HIGH SCORE

function updateHighScore() {

    if (score > highScore) {

        highScore = score;

        localStorage.setItem("skullHighScore", highScore);
    }

    highScoreDisplay.textContent = highScore;
}


// 22. GAME LOOP

function gameLoop(timestamp) {

    if (!gameRunning) return;

    let deltaTime = lastTime === 0
        ? 0
        : Math.min((timestamp - lastTime) / 1000, 0.05);

    lastTime = timestamp;

    // Draw background

    drawBackground(timestamp);

    // Update game

    movePlayer(deltaTime);

    spawnEnemies(deltaTime);

    updateBullets(deltaTime);

    updateEnemies(deltaTime, timestamp);

    checkCollisions();

    if (gameRunning) {
        checkEnemyDamage();
    }

    drawParticles(deltaTime);

    // Draw objects

    drawBullets();

    drawEnemies(timestamp);

    drawPlayer(timestamp);

    updateHighScore();

    // Continue animation

    if (gameRunning) {

        animationId = requestAnimationFrame(gameLoop);
    }
}


// 23. START GAME

function startGame() {

    resetGameData();

    gameRunning = true;

    gameOver = false;

    overlay.classList.add("hidden");

    pauseBtn.textContent = "PAUSE";

    lastTime = 0;

    cancelAnimationFrame(animationId);

    animationId = requestAnimationFrame(gameLoop);
}


// 24. RESET GAME DATA

function resetGameData() {

    score = 0;
    kills = 0;
    health = 100;
    level = 1;

    bullets = [];
    enemies = [];
    particles = [];

    enemyTimer = 0;

    player.x = canvas.width / 2;
    player.y = canvas.height - 80;

    scoreDisplay.textContent = "0000";
    killsDisplay.textContent = "00";
    levelDisplay.textContent = "01";

    updateHealth();

    updateHighScore();
}


// 25. PAUSE GAME

function togglePause() {

    if (gameOver) return;

    if (gameRunning) {

        gameRunning = false;

        cancelAnimationFrame(animationId);

        pauseBtn.textContent = "RESUME";

        overlayTitle.textContent = "GAME PAUSED";

        overlayLabel.textContent = "MISSION ON HOLD";

        overlayDescription.textContent =
            "Your mission is paused. Resume when you are ready.";

        startBtn.textContent = "RESUME GAME →";

        overlay.classList.remove("hidden");

    } else if (score >= 0 && !gameOver) {

        // Resume the existing game without resetting it

        gameRunning = true;

        lastTime = 0;

        overlay.classList.add("hidden");

        pauseBtn.textContent = "PAUSE";

        animationId = requestAnimationFrame(gameLoop);
    }
}


// 26. GAME OVER

function endGame() {

    gameRunning = false;

    gameOver = true;

    cancelAnimationFrame(animationId);

    updateHighScore();

    overlayTitle.textContent = "GAME OVER";

    overlayLabel.textContent = "MISSION FAILED";

    overlayDescription.textContent =
        "Final Score: " + score +
        " | Enemies Eliminated: " + kills;

    startBtn.textContent = "PLAY AGAIN →";

    overlay.classList.remove("hidden");

    pauseBtn.textContent = "PAUSE";
}


// 27. RESTART GAME

function restartGame() {

    startGame();
}


// 28. SIMPLE SOUND EFFECT

let audioContext;

function playSound(frequency, duration) {

    try {

        audioContext = audioContext ||
            new (window.AudioContext || window.webkitAudioContext)();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();

        const gain = audioContext.createGain();

        oscillator.connect(gain);

        gain.connect(audioContext.destination);

        oscillator.type = "square";

        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.08, audioContext.currentTime);

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.start();

        oscillator.stop(audioContext.currentTime + duration);

    } catch (error) {

        console.log("Audio is not available.");

    }
}


// 29. BUTTON EVENT HANDLERS

startBtn.addEventListener("click", function() {

    if (gameRunning) return;

    startGame();

});

pauseBtn.addEventListener("click", togglePause);

restartBtn.addEventListener("click", restartGame);


// 30. INITIAL SCREEN

drawBackground(0);

drawPlayer(0);

drawEnemies(0);

updateHighScore();
