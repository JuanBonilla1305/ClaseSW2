import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "./App.css";

export default function App() {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [user, setUser] = useState("");
  const [ready, setReady] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    const s = io("http://localhost:3000");
    setSocket(s);
    s.on("message", (msgs) => setMessages(msgs));
    return () => s.disconnect();
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!socket || !inputMessage.trim() || !user.trim()) return;
    const now = new Date();
    const horaLocal = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    socket.emit("message", { user, text: inputMessage.trim(), time: horaLocal });
    setInputMessage("");
  };

  const handleEnterName = (e) => {
    e.preventDefault();
    if (user.trim()) setReady(true);
  };

  return (
    <div className="chat-page">
      <div className="chat-box">
        <header className="chat-header">
          <h1>💬 Mini Chat WebSocket</h1>
          {ready && <span className="user-label">Conectado como {user}</span>}
        </header>

        {!ready ? (
          <form onSubmit={handleEnterName} className="name-form">
            <h2>Ingresa tu nombre</h2>
            <input
              className="name-input"
              placeholder="Tu nombre"
              value={user}
              onChange={(e) => setUser(e.target.value)}
            />
            <button className="enter-btn" type="submit">
              Entrar al chat
            </button>
          </form>
        ) : (
          <>
            <div ref={listRef} className="messages">
              {messages.length === 0 && (
                <div className="no-msg">Sin mensajes aún. Empieza la conversación.</div>
              )}
              {messages.map((msg, idx) => {
                const isMe = msg.user === user;
                return (
                  <div key={idx} className={`message-row ${isMe ? "me" : "other"}`}>
                    <div className={`message-bubble ${isMe ? "me-bubble" : "other-bubble"}`}>
                      <div className="msg-info">
                        <span className="msg-user">{msg.user}</span>
                        <span className="msg-time">{msg.time}</span>
                      </div>
                      <div className="msg-text">{msg.text}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="send-form">
              <input
                className="msg-input"
                placeholder="Escribe un mensaje..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
              />
              <button className="send-btn" type="submit">
                Enviar
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}


