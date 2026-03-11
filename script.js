const SIZE = 15;
const CELL = 40;
const PADDING = 20;

const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
let currentPlayer = 1; // 1: 黑棋, 2: 白棋
let gameOver = false;

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restart");

function drawBoard() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#6b4b2d";
  ctx.lineWidth = 1;

  for (let i = 0; i < SIZE; i += 1) {
    const pos = PADDING + i * CELL;

    ctx.beginPath();
    ctx.moveTo(PADDING, pos);
    ctx.lineTo(PADDING + CELL * (SIZE - 1), pos);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pos, PADDING);
    ctx.lineTo(pos, PADDING + CELL * (SIZE - 1));
    ctx.stroke();
  }

  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (board[r][c] !== 0) {
        drawStone(r, c, board[r][c]);
      }
    }
  }
}

function drawStone(row, col, player) {
  const x = PADDING + col * CELL;
  const y = PADDING + row * CELL;

  ctx.beginPath();
  ctx.arc(x, y, 16, 0, Math.PI * 2);

  if (player === 1) {
    const gradient = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, 16);
    gradient.addColorStop(0, "#555");
    gradient.addColorStop(1, "#111");
    ctx.fillStyle = gradient;
  } else {
    const gradient = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, 16);
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(1, "#ddd");
    ctx.fillStyle = gradient;
  }

  ctx.fill();
}

function checkWin(row, col, player) {
  const directions = [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ];

  for (const [dr, dc] of directions) {
    let count = 1;

    count += countDirection(row, col, dr, dc, player);
    count += countDirection(row, col, -dr, -dc, player);

    if (count >= 5) {
      return true;
    }
  }

  return false;
}

function countDirection(row, col, dr, dc, player) {
  let r = row + dr;
  let c = col + dc;
  let count = 0;

  while (r >= 0 && r < SIZE && c >= 0 && c < SIZE && board[r][c] === player) {
    count += 1;
    r += dr;
    c += dc;
  }

  return count;
}

function getBoardPosition(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;

  const col = Math.round((x - PADDING) / CELL);
  const row = Math.round((y - PADDING) / CELL);

  if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) {
    return null;
  }

  return { row, col };
}

function updateStatus(message) {
  statusEl.textContent = message;
}

canvas.addEventListener("click", (event) => {
  if (gameOver) return;

  const pos = getBoardPosition(event);
  if (!pos) return;

  const { row, col } = pos;
  if (board[row][col] !== 0) return;

  board[row][col] = currentPlayer;
  drawBoard();

  const playerText = currentPlayer === 1 ? "黑棋" : "白棋";

  if (checkWin(row, col, currentPlayer)) {
    gameOver = true;
    updateStatus(`游戏结束：${playerText}获胜！`);
    return;
  }

  currentPlayer = currentPlayer === 1 ? 2 : 1;
  updateStatus(`当前回合：${currentPlayer === 1 ? "黑棋" : "白棋"}`);
});

restartBtn.addEventListener("click", () => {
  for (let r = 0; r < SIZE; r += 1) {
    board[r].fill(0);
  }

  currentPlayer = 1;
  gameOver = false;
  updateStatus("当前回合：黑棋");
  drawBoard();
});

drawBoard();
