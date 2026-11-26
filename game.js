const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const messageEl = document.getElementById("message");

const SIZE = 20;
const CELLS = canvas.width / SIZE;
const SPEED = 110;

let snake, dir, nextDir, food, score, timer, running;
let best = Number(localStorage.getItem("snakeBest")) || 0;
bestEl.textContent = best;

function reset() {
  clearInterval(timer);
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  dir = { x: 1, y: 0 };
  nextDir = dir;
  score = 0;
  running = false;
  scoreEl.textContent = 0;
  messageEl.textContent = "Press any arrow key or WASD to start";
  placeFood();
  draw();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * CELLS),
      y: Math.floor(Math.random() * CELLS),
    };
  } while (snake.some(s => s.x === food.x && s.y === food.y));
}

function start() {
  if (running) return;
  running = true;
  messageEl.textContent = "";
  timer = setInterval(tick, SPEED);
}

function setDirection(x, y) {
  // Block reversing straight into yourself
  if (x === -dir.x && y === -dir.y) return;
  nextDir = { x, y };
  start();
}

function tick() {
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  const hitWall = head.x < 0 || head.y < 0 || head.x >= CELLS || head.y >= CELLS;
  const hitSelf = snake.some(s => s.x === head.x && s.y === head.y);

  if (hitWall || hitSelf) return gameOver();

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function gameOver() {
  clearInterval(timer);
  running = false;
  if (score > best) {
    best = score;
    bestEl.textContent = best;
    localStorage.setItem("snakeBest", best);
  }
  messageEl.textContent = `Game over! Score: ${score}. Press Restart or an arrow key.`;
  // Prepare a fresh board but keep the message visible
  const msg = messageEl.textContent;
  reset();
  messageEl.textContent = msg;
}

function draw() {
  ctx.fillStyle = "#1f2937";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Food
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(food.x * SIZE + 2, food.y * SIZE + 2, SIZE - 4, SIZE - 4);

  // Snake
  snake.forEach((part, i) => {
    ctx.fillStyle = i === 0 ? "#34d399" : "#10b981";
    ctx.fillRect(part.x * SIZE + 1, part.y * SIZE + 1, SIZE - 2, SIZE - 2);
  });
}

document.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (["arrowup", "w"].includes(k)) setDirection(0, -1);
  else if (["arrowdown", "s"].includes(k)) setDirection(0, 1);
  else if (["arrowleft", "a"].includes(k)) setDirection(-1, 0);
  else if (["arrowright", "d"].includes(k)) setDirection(1, 0);
  else return;
  e.preventDefault();
});

document.querySelectorAll("[data-dir]").forEach(btn => {
  btn.addEventListener("click", () => {
    const d = btn.dataset.dir;
    if (d === "up") setDirection(0, -1);
    if (d === "down") setDirection(0, 1);
    if (d === "left") setDirection(-1, 0);
    if (d === "right") setDirection(1, 0);
  });
});

document.getElementById("restartBtn").addEventListener("click", reset);

reset();