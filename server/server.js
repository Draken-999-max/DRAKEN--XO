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

// STORE ROOMS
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
    });

    socket.join(roomId);
    socket.data.roomId = roomId;

    socket.emit("room-created", roomId);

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
    socket.to(roomId).emit("player-joined");

    console.log(`${socket.id} joined room ${roomId}`);
  });

  // SYNCHRONISE MOVES
  socket.on("make-move", ({ roomId, index, symbol }) => {
    const room = rooms.get(roomId);

    if (!room) return;

    if (!room.players.includes(socket.id)) return;

    if (!Number.isInteger(index) || index < 0 || index > 8) return;

    socket.to(roomId).emit("opponent-move", {
      index,
      symbol,
    });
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
socket.on("play-again", (roomId) => {
  const room = rooms.get(roomId);

  if (!room || !room.players.includes(socket.id)) return;

  io.to(roomId).emit("game-reset");
});
