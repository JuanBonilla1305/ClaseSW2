import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "./App.css";

export default function App() {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [user, setUser] = useState("");
  const [ready, setReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  const listRef = useRef(null);
  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);

  useEffect(() => {
    // CAMBIA ESTA URL por la de tu túnel del puerto 3000 si cambia el ID
    const s = io("https://9c5tf6wd-3000.use2.devtunnels.ms");
    setSocket(s);
    s.on("message", (msgs) => setMessages(msgs));
    return () => s.disconnect();
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages]);

  // --- LÓGICA DE AUDIO ---
  const startRecording = async () => {
    if (!navigator.mediaDevices) return alert("Conexión no segura para audio.");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];
      mediaRecorder.current.ondataavailable = (e) => audioChunks.current.push(e.data);
      mediaRecorder.current.onstop = () => {
        const audioBlob = new Blob(audioChunks.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          socket.emit("message", { user, audio: reader.result, time: getTime() });
        };
        stream.getTracks().forEach(t => t.stop());
      };
      mediaRecorder.current.start();
      setIsRecording(true);
    } catch (e) { console.error(e); }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
    }
  };

  const getTime = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;
    socket.emit("message", { user, text: inputMessage.trim(), time: getTime() });
    setInputMessage("");
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => socket.emit("message", { user, image: reader.result, time: getTime() });
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="chat-container">
      {!ready ? (
        <div className="login-card">
          <h2>💬 Operación Pijao Chat</h2>
          <form onSubmit={(e) => { e.preventDefault(); if(user) setReady(true); }} className="login-form">
            <input placeholder="Tu nombre..." value={user} onChange={(e) => setUser(e.target.value)} autoFocus />
            <button type="submit">Entrar</button>
          </form>
        </div>
      ) : (
        <div className="chat-window">
          <header className="chat-header">
            <div className="status-dot"></div>
            <h1>Sala General - {user}</h1>
          </header>

          <div ref={listRef} className="messages-area">
            {messages.map((msg, idx) => {
              const isMe = msg.user === user;
              return (
                <div key={idx} className={`message-wrapper ${isMe ? "me" : "other"}`}>
                  <div className="message-content">
                    {!isMe && <span className="sender-name">{msg.user}</span>}
                    <div className="bubble">
                      {msg.text && <p>{msg.text}</p>}
                      {msg.image && <img src={msg.image} className="chat-img" alt="pic" />}
                      {msg.audio && <audio controls src={msg.audio} className="chat-audio" />}
                      <span className="timestamp">{msg.time}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="input-area">
            <label className="icon-btn">
              📷 <input type="file" accept="image/*" onChange={handleImage} style={{display:"none"}}/>
            </label>
            <input 
              placeholder={isRecording ? "Grabando..." : "Mensaje..."} 
              value={inputMessage} 
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={isRecording}
            />
            <button 
              type="button" 
              className={`mic-btn ${isRecording ? "active" : ""}`}
              onMouseDown={startRecording} onMouseUp={stopRecording}
              onTouchStart={startRecording} onTouchEnd={stopRecording}
            > 🎤 </button>
            <button type="submit" disabled={!inputMessage.trim()}> 🚀 </button>
          </form>
        </div>
      )}
    </div>
  );
}