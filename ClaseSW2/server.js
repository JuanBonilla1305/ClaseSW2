const express = require("express");
const { createServer } = require("node:http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");

const app = express();
const server = createServer(app);
const port = 3000;

// --- CONEXIÓN A MONGODB ATLAS ---
const MONGO_URI = "mongodb+srv://juanbonilla3_db_user:2006Juan@arquitectura.oo2hexb.mongodb.net/?appName=ARQUITECTURA";

mongoose.connect(MONGO_URI)
  .then(() => console.log("Conectado a MongoDB Atlas ✅"))
  .catch(err => console.error("Error de conexión:", err));

// Esquema para persistencia (Texto, Imagen y Audio)
const MessageSchema = new mongoose.Schema({
  user: String,
  text: String,
  image: String,
  audio: String,
  time: String,
  timestamp: { type: Date, default: Date.now }
});

const Message = mongoose.model("Message", MessageSchema);

// --- CONFIGURACIÓN DE SOCKET.IO ---
const io = new Server(server, {
  cors: { origin: "*" },
  maxHttpBufferSize: 1e7 // 10MB para fotos y audios
});

io.on("connection", async (socket) => {
  console.log("Usuario conectado al chat");

  // Cargar historial al conectar
  try {
    const historial = await Message.find().sort({ timestamp: 1 }).limit(100);
    socket.emit("message", historial);
  } catch (error) {
    console.error("Error cargando historial:", error);
  }

  // Recibir y guardar mensajes
  socket.on("message", async (data) => {
    try {
      const nuevoMensaje = new Message({
        user: data.user,
        text: data.text || "",
        image: data.image || "",
        audio: data.audio || "",
        time: data.time
      });
      await nuevoMensaje.save();

      const todos = await Message.find().sort({ timestamp: 1 }).limit(100);
      io.emit("message", todos);
    } catch (error) {
      console.error("Error procesando mensaje:", error);
    }
  });
});

app.get("/", (req, res) => res.send("Servidor de Juan Esteban OK 🚀"));

server.listen(port, () => console.log(`Backend en puerto ${port}`));