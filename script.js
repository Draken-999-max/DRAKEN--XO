const socket = io("https://draken-xo.onrender.com");

socket.on("connect", () => {
  console.log("Connected to LUNA server:", socket.id);
});

const createRoomBtn = document.querySelector(".create-room");
const joinRoomBtn = document.querySelector(".join-room");

let roomId = null;
let mySymbol = null;

createRoomBtn.addEventListener("click", () => {
  socket.emit("create-room");
});

socket.on("room-error", (message) => {
  alert(message);
});

socket.on("room-created", (id) => {
  roomId = id;
  mySymbol = "O";
  currentPlayer = 0;

  updateTurnText();

  console.log("Room ID:", roomId);
  alert(`Your room ID: ${roomId}`);
});

joinRoomBtn.addEventListener("click", () => {
  const enteredRoomId = prompt("Enter room ID:");

  if (enteredRoomId) {
    socket.emit("join-room", enteredRoomId.trim().toUpperCase());
  }
});

socket.on("room-joined", (id) => {
  roomId = id;
  mySymbol = "X";

  currentPlayer = 0;

  updateTurnText();

  console.log("Joined room:", roomId);
});
socket.on("game-winner", (symbol) => {
  gameOver = true;

  winner.classList.remove("hidden");
  winnerName.textContent = `${symbol} wins`;
});
socket.on("player-joined", () => {
  console.log("Another player joined!");
});

const darkMode = document.querySelector(".dark-mode");
const lightMode = document.querySelector(".light-mode");
const time = document.querySelector(".time");
let draws = Number(localStorage.getItem("draws")) || 0;
const scoreO = document.querySelector(".player-score-0");
const scoreX = document.querySelector(".player-score-1");
const player1 = document.querySelector(".player-0");
const player2 = document.querySelector(".player-1");

const playerTurn = document.querySelector(".player-turn");
const box = document.querySelectorAll(".boxes-1");

const winner = document.querySelector(".player-winner");
const winnerName = document.querySelector(".winner-name");

let currentPlayer = 0;
let gameOver = false;

const updateTurnText = function () {
  if (!mySymbol) return;

  const currentSymbol = currentPlayer === 0 ? "O" : "X";

  playerTurn.textContent =
    currentSymbol === mySymbol ? "Your Turn" : "Opponent's Turn";
};

// SCORES
const scores = {
  O: 0,
  X: 0,
};

const updateScores = function () {
  scoreO.textContent = scores.O;
  scoreX.textContent = scores.X;
};

// RECEIVE SCORES FROM SERVER
socket.on("score-update", (updatedScores) => {
  scores.O = updatedScores.O;
  scores.X = updatedScores.X;

  updateScores();
});

updateScores();

const switchPlayer = function () {
  currentPlayer = currentPlayer === 0 ? 1 : 0;

  player1.classList.toggle("player--active");
  player2.classList.toggle("player--active");

  updateTurnText();
};

const checkWinner = function () {
  if (
    (box[0].classList.contains("symbol-O") &&
      box[1].classList.contains("symbol-O") &&
      box[2].classList.contains("symbol-O")) ||
    (box[3].classList.contains("symbol-O") &&
      box[4].classList.contains("symbol-O") &&
      box[5].classList.contains("symbol-O")) ||
    (box[6].classList.contains("symbol-O") &&
      box[7].classList.contains("symbol-O") &&
      box[8].classList.contains("symbol-O")) ||
    (box[0].classList.contains("symbol-O") &&
      box[3].classList.contains("symbol-O") &&
      box[6].classList.contains("symbol-O")) ||
    (box[1].classList.contains("symbol-O") &&
      box[4].classList.contains("symbol-O") &&
      box[7].classList.contains("symbol-O")) ||
    (box[2].classList.contains("symbol-O") &&
      box[5].classList.contains("symbol-O") &&
      box[8].classList.contains("symbol-O")) ||
    (box[0].classList.contains("symbol-O") &&
      box[4].classList.contains("symbol-O") &&
      box[8].classList.contains("symbol-O")) ||
    (box[2].classList.contains("symbol-O") &&
      box[4].classList.contains("symbol-O") &&
      box[6].classList.contains("symbol-O"))
  ) {
    console.log("O wins");
    gameOver = true;

    winner.classList.remove("hidden");
    winnerName.textContent = "O wins";
  } else if (
    (box[0].classList.contains("symbol-X") &&
      box[1].classList.contains("symbol-X") &&
      box[2].classList.contains("symbol-X")) ||
    (box[3].classList.contains("symbol-X") &&
      box[4].classList.contains("symbol-X") &&
      box[5].classList.contains("symbol-X")) ||
    (box[6].classList.contains("symbol-X") &&
      box[7].classList.contains("symbol-X") &&
      box[8].classList.contains("symbol-X")) ||
    (box[0].classList.contains("symbol-X") &&
      box[3].classList.contains("symbol-X") &&
      box[6].classList.contains("symbol-X")) ||
    (box[1].classList.contains("symbol-X") &&
      box[4].classList.contains("symbol-X") &&
      box[7].classList.contains("symbol-X")) ||
    (box[2].classList.contains("symbol-X") &&
      box[5].classList.contains("symbol-X") &&
      box[8].classList.contains("symbol-X")) ||
    (box[0].classList.contains("symbol-X") &&
      box[4].classList.contains("symbol-X") &&
      box[8].classList.contains("symbol-X")) ||
    (box[2].classList.contains("symbol-X") &&
      box[4].classList.contains("symbol-X") &&
      box[6].classList.contains("symbol-X"))
  ) {
    console.log("X wins");
    gameOver = true;

    winner.classList.remove("hidden");
    winnerName.textContent = "X wins";
  }

  const isDraw = Array.from(box).every(function (box) {
    return (
      box.classList.contains("symbol-O") || box.classList.contains("symbol-X")
    );
  });

  if (isDraw && !gameOver) {
    console.log("Draw");
    gameOver = true;
    winner.classList.remove("hidden");
    winnerName.textContent = "It's a draw!";
    draws++;

    localStorage.setItem("draws", draws);
  }
};

const applyMove = function (index, symbol) {
  if (symbol === "O") {
    box[index].classList.add(
      "symbol",
      "symbol-O",
      "symbol-O-purple",
      "symbol-O-big",
    );
  } else {
    box[index].classList.add("symbol", "symbol-X", "symbol-X-big");
  }
};

const updateGame = function () {
  checkWinner();

  if (!gameOver) {
    switchPlayer();
  }
};

box.forEach(function (box, index) {
  box.addEventListener("click", function () {
    if (gameOver || !roomId || !mySymbol) return;

    if (
      (currentPlayer === 0 && mySymbol !== "O") ||
      (currentPlayer === 1 && mySymbol !== "X")
    )
      return;

    if (
      box.classList.contains("symbol-O") ||
      box.classList.contains("symbol-X")
    )
      return;

    const symbol = mySymbol;

    applyMove(index, symbol);

    socket.emit("make-move", {
      roomId,
      index,
      symbol,
    });

    updateGame();
  });
});

socket.on("opponent-move", ({ index, symbol }) => {
  if (gameOver || !mySymbol) return;

  if (index < 0 || index >= box.length) return;

  if (
    box[index].classList.contains("symbol-O") ||
    box[index].classList.contains("symbol-X")
  )
    return;

  applyMove(index, symbol);
  updateGame();
});

document.querySelector(".X").addEventListener("click", function () {
  winner.classList.add("hidden");
});

document.querySelector(".back").addEventListener("click", function () {
  winner.classList.add("hidden");
});

function setLightMode(isLight) {
  document.body.classList.toggle("light-mode-body", isLight);

  document.querySelector("body").style.backgroundColor = isLight
    ? "#aab894"
    : "#08070c";

  lightMode.classList.toggle("active", isLight);
  darkMode.classList.toggle("active", !isLight);
}

darkMode.addEventListener("click", function () {
  setLightMode(false);
});

lightMode.addEventListener("click", function () {
  setLightMode(true);
});

const playAgainBtn = document.querySelector(".play-again");

const resetGame = function () {
  box.forEach((cell) => {
    cell.classList.remove(
      "symbol",
      "symbol-O",
      "symbol-X",
      "symbol-O-purple",
      "symbol-O-big",
      "symbol-X-big",
    );
  });

  currentPlayer = 0;
  gameOver = false;

  player1.classList.add("player--active");
  player2.classList.remove("player--active");

  winner.classList.add("hidden");

  updateTurnText();
};

playAgainBtn.addEventListener("click", () => {
  if (!roomId) return;

  socket.emit("play-again", roomId);
});

socket.on("game-reset", () => {
  resetGame();
});
