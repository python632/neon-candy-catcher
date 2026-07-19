const canvas = document.getElementById("pongCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const gameOverMessage = document.getElementById("game-over-message");

let score = 0;
let collisionSparks = []; 
let popups = []; // Popup text ko track karne ke liye
let isGameOver = false;
let fallingItems = [];
const itemTypes = ["🍧", "🍨", "🍦", "🥧", "🧁", "🍰", "🎂", "🍮", "🍭", "🍬", "🍫", "🍿", "🍩", "🍪", "🌰", "🥜", "⭐"]; 
let ball = { x: 400, y: 250, dx: 6, dy: 6, radius: 25, color: "#FF6B6B" };
let paddle = { x: 440, y: 450, width: 200, height: 20, color: ["#4ECDC4", "#FF6B6B"] };
const candyColors = ["#FF6B6B", "#FFE66D", "#4ECDC4", "#C7F464", "#FF9F68"];

function draw() {
    if (isGameOver) return; 

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // --- Items Falling Logic ---
    if (Math.random() < 0.03) { 
        fallingItems.push({
            x: Math.random() * (canvas.width - 50) + 25,
            y: 0,
            text: itemTypes[Math.floor(Math.random() * itemTypes.length)],
            speed: 2 + Math.random() * 2
        });
    }

    ctx.font = "40px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle"; 

    for (let i = 0; i < fallingItems.length; i++) {
        let item = fallingItems[i];
        item.y += item.speed;

        ctx.shadowBlur = 15;
        ctx.shadowColor = "#FF6B6B"; 
        ctx.fillText(item.text, item.x, item.y);
        ctx.shadowBlur = 0;
        ctx.fillText(item.text, item.x, item.y); 

        // Catch Logic
        if (item.y > paddle.y && item.y < paddle.y + paddle.height && 
            item.x > paddle.x - 20 && item.x < paddle.x + paddle.width + 20) {
            
            if (item.text === "⭐") {
                paddle.width += 100;
                setTimeout(() => paddle.width -= 100, 5000);
            } else {
                score += 5; 
                scoreElement.innerText = score;
                // Popup Trigger
                popups.push({ x: item.x, y: item.y, text: "+5", life: 20 });
            }
            fallingItems.splice(i, 1);
            i--;
        } else if (item.y > canvas.height) {
            fallingItems.splice(i, 1);
            i--;
        }
    }

    // Popup Text Render Logic
    ctx.font = "20px Arial";
    ctx.fillStyle = "yellow";
    for (let i = 0; i < popups.length; i++) {
        let p = popups[i];
        p.y -= 2; // Upward float
        p.life--;
        ctx.globalAlpha = p.life / 20; // Fade effect
        ctx.fillText(p.text, p.x, p.y);
        if (p.life <= 0) { popups.splice(i, 1); i--; }
    }
    ctx.globalAlpha = 1.0;
    
    // Draw Candy, Paddle, Physics (same as previous)
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = ball.color;
    ctx.shadowBlur = 20;
    ctx.shadowColor = ball.color;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius - 8, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius - 15, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();

    drawSparkles();

    ctx.beginPath();
    let gradient = ctx.createLinearGradient(paddle.x, 0, paddle.x + paddle.width, 0);
    gradient.addColorStop(0, paddle.color[0]);
    gradient.addColorStop(1, paddle.color[1]);
    ctx.fillStyle = gradient;
    ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 10);
    ctx.fill();
    ctx.strokeStyle = "rgb(10, 99, 134)"; 
    ctx.lineWidth = 4;        
    ctx.stroke();             
    
    ball.x += ball.dx;
    ball.y += ball.dy;
    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) ball.dx *= -1;
    if (ball.y - ball.radius < 0) ball.dy *= -1;
    if (ball.y + ball.radius > paddle.y && ball.x > paddle.x && ball.x < paddle.x + paddle.width) {
        ball.dy *= -1;
        score++;
        scoreElement.innerText = score;
        ball.color = candyColors[Math.floor(Math.random() * candyColors.length)];
        for (let i = 0; i < 15; i++) {
            collisionSparks.push({
                x: ball.x, y: paddle.y,
                dx: (Math.random() - 0.5) * 8, dy: (Math.random() - 0.5) * 8,
                life: 30, color: candyColors[Math.floor(Math.random() * candyColors.length)]
            });
        }
    }

    for (let i = 0; i < collisionSparks.length; i++) {
        let s = collisionSparks[i];
        s.x += s.dx; s.y += s.dy; s.life--;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
        if (s.life <= 0) { collisionSparks.splice(i, 1); i--; }
    }

    if (ball.y > canvas.height) {
        isGameOver = true; 
        gameOverMessage.style.display = "block";
    }

    requestAnimationFrame(draw);
}

function retryGame() {
    isGameOver = false; score = 0; fallingItems = []; popups = [];
    scoreElement.innerText = score;
    ball.x = 400; ball.y = 250;
    gameOverMessage.style.display = "none";
    draw();
}

function exitGame() { window.close(); canvas.style.display = "none"; }

function drawSparkles() {
    ctx.fillStyle = "white";
    for (let i = 0; i < 5; i++) {
        let sparkleX = ball.x + (Math.random() - 0.5) * (ball.radius * 2);
        let sparkleY = ball.y + (Math.random() - 0.5) * (ball.radius * 2);
        ctx.beginPath();
        ctx.arc(sparkleX, sparkleY, Math.random() * 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

document.addEventListener("mousemove", (e) => {
    let rect = canvas.getBoundingClientRect();
    paddle.x = Math.max(0, Math.min(e.clientX - rect.left - paddle.width / 2, canvas.width - paddle.width));
});

draw();