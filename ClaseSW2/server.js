const express = require("express");
const { createServer } = require("node:http");
const { Server } = require("socket.io");

const app = express();
const server = createServer(app);
const port = 3000;

const io = new Server(server, {
  cors: { origin: "*" }
});

const mensajes = [];

io.on("connection", (socket) => {
  socket.emit("message", mensajes);

  socket.on("message", (data) => {
    const nuevoMensaje = {
      user: data.user,
      text: data.text,
      time: data.time
    };
    mensajes.push(nuevoMensaje);
    io.emit("message", mensajes);
  });
});

app.get("/", (req, res) => {
  res.send("Servidor WebSocket corriendo 🚀");
});

server.listen(port, () => {
  console.log("Servidor corriendo en el puerto:", port);
});
