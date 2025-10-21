const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const currentPlayerSpan = document.getElementById('currentPlayer');
const restartBtn = document.getElementById('restartBtn');
const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const scoreTieEl = document.getElementById('scoreTie');
const playerX = document.getElementById('playerX');
const playerO = document.getElementById('playerO');

let board = ["","","","","","","","",""];
let currentPlayer = "X";
let isGameActive = true;
let scores = { X: 0, O: 0, tie: 0 };

const winningConditions = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function updatePlayerHighlight() {
  playerX.classList.toggle("active", currentPlayer === "X");
  playerO.classList.toggle("active", currentPlayer === "O");
}

function handleResultValidation() {
  let roundWon = false;
  let winCombo = null;

  for (let condition of winningConditions) {
    const [a,b,c] = condition;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      roundWon = true;
      winCombo = condition;
      break;
    }
  }

  if (roundWon) {
    isGameActive = false;
    const winner = board[winCombo[0]];
    statusText.textContent = `Jogador ${winner} venceu! 🎉`;
    scores[winner]++;
    updateScoreboard();
    highlightWinningCells(winCombo);
    return;
  }

  if (!board.includes("")) {
    isGameActive = false;
    statusText.textContent = "Empate! 🤝";
    scores.tie++;
    updateScoreboard();
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  currentPlayerSpan.textContent = currentPlayer;
  updatePlayerHighlight();
}

function highlightWinningCells(indices) {
  indices.forEach(i => cells[i].classList.add('win'));
}

function handleCellClick(e) {
  const cell = e.target;
  const index = cell.dataset.index;

  if (board[index] !== "" || !isGameActive) return;

  board[index] = currentPlayer;
  cell.textContent = currentPlayer;
  cell.classList.add(currentPlayer === "X" ? "x" : "o");

  handleResultValidation();
}

function restartGame() {
  board = ["","","","","","","","",""];
  isGameActive = true;
  currentPlayer = "X";
  cells.forEach(c => {
    c.textContent = "";
    c.classList.remove("x", "o", "win");
  });
  currentPlayerSpan.textContent = currentPlayer;
  statusText.textContent = `Vez de: `;
  updatePlayerHighlight();
}

function updateScoreboard() {
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreTieEl.textContent = scores.tie;
}

cells.forEach(cell => cell.addEventListener("click", handleCellClick));
restartBtn.addEventListener("click", restartGame);

updatePlayerHighlight();
updateScoreboard();
