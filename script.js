const board = document.getElementById("gameBoard");
const scoreEl = document.getElementById("score");
const overlay = document.getElementById("overlay");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const speedButtons = document.querySelectorAll(".speed-btn");

const boardSize = 20;
const cells = [];
const speedOptions = {
  slow: 160,
  normal: 120,
  fast: 80,
};
let snake = [];
let direction = "RIGHT";
let nextDirection = "RIGHT";
let food = { x: 10, y: 10 };
let gameLoop;
let score = 0;
let gameOver = false;
let currentSpeed = "normal";

function createBoard() {
  board.innerHTML = "";
  cells.length = 0;

  for (let i = 0; i < boardSize * boardSize; i += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    board.appendChild(cell);
    cells.push(cell);
  }
}

function updateScore() {
  scoreEl.textContent = score;
}

function placeFood() {
  let candidate;
  do {
    candidate = {
      x: Math.floor(Math.random() * boardSize),
      y: Math.floor(Math.random() * boardSize),
    };
  } while (snake.some((segment) => segment.x === candidate.x && segment.y === candidate.y));

  food = candidate;
}

function draw() {
  cells.forEach((cell) => cell.className = "cell");

  snake.forEach((segment, index) => {
    const cellIndex = segment.y * boardSize + segment.x;
    const cell = cells[cellIndex];
    cell.classList.add(index === 0 ? "snake-head" : "snake-body");
  });

  const foodIndex = food.y * boardSize + food.x;
  cells[foodIndex].classList.add("food");
}

function updateSpeedButtons() {
  speedButtons.forEach((button) => {
    const isActive = button.dataset.speed === currentSpeed;
    button.classList.toggle("active", isActive);
  });
}

function setSpeed(speedKey) {
  if (!speedOptions[speedKey]) return;

  currentSpeed = speedKey;
  updateSpeedButtons();

  if (gameLoop && !gameOver) {
    clearInterval(gameLoop);
    gameLoop = setInterval(step, speedOptions[currentSpeed]);
  }
}

function showOverlay(message, buttonText) {
  overlay.hidden = false;
  overlay.querySelector("h2").textContent = message;
  startButton.textContent = buttonText;
}

function resetGameState() {
  score = 0;
  updateScore();
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = "RIGHT";
  nextDirection = "RIGHT";
  gameOver = false;
  placeFood();
  draw();
}

function endGame() {
  gameOver = true;
  clearInterval(gameLoop);
  showOverlay(`Game over! Score: ${score}`, "Play Again");
}

function step() {
  if (gameOver) return;

  direction = nextDirection;
  const head = { ...snake[0] };

  switch (direction) {
    case "UP":
      head.y -= 1;
      break;
    case "DOWN":
      head.y += 1;
      break;
    case "LEFT":
      head.x -= 1;
      break;
    case "RIGHT":
      head.x += 1;
      break;
  }

  const hitWall = head.x < 0 || head.x >= boardSize || head.y < 0 || head.y >= boardSize;
  const hitSelf = snake.some((segment) => segment.x === head.x && segment.y === head.y);

  if (hitWall || hitSelf) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 1;
    updateScore();
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function startGame() {
  clearInterval(gameLoop);
  score = 0;
  updateScore();
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = "RIGHT";
  nextDirection = "RIGHT";
  gameOver = false;
  placeFood();
  draw();
  overlay.hidden = true;
  gameLoop = setInterval(step, speedOptions[currentSpeed]);
}

function handleKey(event) {
  const key = event.key;
  const newDirection = {
    ArrowUp: "UP",
    ArrowDown: "DOWN",
    ArrowLeft: "LEFT",
    ArrowRight: "RIGHT",
  }[key];

  if (!newDirection) return;

  event.preventDefault();

  const opposite = {
    UP: "DOWN",
    DOWN: "UP",
    LEFT: "RIGHT",
    RIGHT: "LEFT",
  }[direction];

  if (newDirection !== opposite) {
    nextDirection = newDirection;
  }
}

function handleDirectionInput(newDirection) {
  const opposite = {
    UP: "DOWN",
    DOWN: "UP",
    LEFT: "RIGHT",
    RIGHT: "LEFT",
  }[direction];

  if (newDirection !== opposite) {
    nextDirection = newDirection;
  }
}

// Touch / on-screen control wiring
const controlButtons = document.querySelectorAll('.control-btn');
controlButtons.forEach((btn) => {
  const dir = btn.dataset.dir;
  // pointerdown works for mouse and touch
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handleDirectionInput(dir);
  });
  // also support click for browsers that map touch to click
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    handleDirectionInput(dir);
  });
});

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);
document.addEventListener("keydown", handleKey);

speedButtons.forEach((button) => {
  button.addEventListener("click", () => setSpeed(button.dataset.speed));
});

createBoard();
updateSpeedButtons();
resetGameState();
showOverlay("Press Start", "Start Game");
