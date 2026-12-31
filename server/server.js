const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const rooms = new Map();

app.get("/", (req, res) => {
  res.send("LUNA: XO API is running!");
});

app.get("/api/status", (req, res) => {
  res.json({
    status: "online",
    project: "LUNA: XO",
  });
});

io.on("connection", (socket) => {
  console.log("Player connected:", socket.id);

  // CREATE ROOM
  socket.on("create-room", () => {
    let roomId;

    do {
      roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    } while (rooms.has(roomId));

    rooms.set(roomId, {
      players: [socket.id],
      started: false,
      board: Array(9).fill(null),
      currentTurn: "O",
      gameOver: false,
      scores: {
        O: 0,
        X: 0,
      },
    });

    socket.join(roomId);
    socket.data.roomId = roomId;

    socket.emit("room-created", roomId);
    socket.emit("score-update", rooms.get(roomId).scores);

    console.log(`Room created: ${roomId}`);
  });

  // JOIN ROOM
  socket.on("join-room", (roomId) => {
    roomId = roomId.trim().toUpperCase();

    const room = rooms.get(roomId);

    if (!room) {
      socket.emit("room-error", "Room does not exist.");
      return;
    }

    if (room.players.length >= 2 || room.started) {
      socket.emit("room-error", "Room is already full.");
      return;
    }

    room.players.push(socket.id);
    room.started = true;

    socket.join(roomId);
    socket.data.roomId = roomId;

    socket.emit("room-joined", roomId);
    socket.emit("score-update", room.scores);

    socket.to(roomId).emit("player-joined");
  });

  // MAKE MOVE
  socket.on("make-move", ({ roomId, index, symbol }) => {
    const room = rooms.get(roomId);

    if (!room || !room.players.includes(socket.id)) return;
    if (!room.started || room.gameOver) return;

    if (!Number.isInteger(index) || index < 0 || index > 8) return;

    const playerIndex = room.players.indexOf(socket.id);
    const expectedSymbol = playerIndex === 0 ? "O" : "X";

    if (symbol !== expectedSymbol) return;
    if (symbol !== room.currentTurn) return;
    if (room.board[index] !== null) return;

    room.board[index] = symbol;

    // Send the move to the opponent
    socket.to(roomId).emit("opponent-move", {
      index,
      symbol,
    });

    // CHECK WINNER
    const winningCombinations = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    const winner = winningCombinations.some(([a, b, c]) => {
      return (
        room.board[a] &&
        room.board[a] === room.board[b] &&
        room.board[a] === room.board[c]
      );
    });

    if (winner) {
      room.gameOver = true;
      room.scores[symbol]++;

      io.to(roomId).emit("score-update", {
        O: room.scores.O,
        X: room.scores.X,
      });

      io.to(roomId).emit("game-winner", symbol);

      console.log(`${symbol} won in room ${roomId}`);
      console.log("Updated scores:", room.scores);

      return;
    }

    // CHECK DRAW
    if (room.board.every((cell) => cell !== null)) {
      room.gameOver = true;
      return;
    }

    // SWITCH TURN
    room.currentTurn = symbol === "O" ? "X" : "O";
  });

  // PLAY AGAIN
  socket.on("play-again", (roomId) => {
    const room = rooms.get(roomId);

    if (!room || !room.players.includes(socket.id)) return;

    room.board = Array(9).fill(null);
    room.currentTurn = "O";
    room.gameOver = false;

    io.to(roomId).emit("game-reset");
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    const roomId = socket.data.roomId;

    if (roomId) {
      rooms.delete(roomId);
      io.to(roomId).emit("player-left");
    }

    console.log("Player disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("LUNA backend running on port 3000");
});
