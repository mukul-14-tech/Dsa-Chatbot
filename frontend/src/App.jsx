import { useState, useRef, useEffect } from "react";
import "./App.css";

const App = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I am your DSA specialist. 🧠\nAsk me about `Arrays`, `Linked Lists`, or `Complexity`.",
      sender: "bot",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { id: Date.now(), text: input, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage.text }),
      });

      if (!response.ok) throw new Error("Server Error");

      const data = await response.json();
      
      const botMessage = {
        id: Date.now() + 1,
        // Your backend returns { reply: "..." }
        text: data.reply || "No response received.",
        sender: "bot",
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text: "⚠️ Error: Could not connect to the DSA Instructor backend.", sender: "bot" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !loading) {
      handleSend();
    }
  };

  // --- SMART PARSER: Renders Code Blocks vs Text ---
  const renderMessageContent = (text) => {
    // Split by triple backticks ``` for code blocks
    const parts = text.split(/```/g);
    
    return parts.map((part, index) => {
      // Even indices are text, Odd indices are code blocks
      if (index % 2 === 1) {
        return (
          <pre key={index} className="code-block">
            <code>{part.trim()}</code>
          </pre>
        );
      } else {
        // Handle inline code `like this` within normal text
        return (
          <span key={index} className="text-content">
            {part.split(/(`[^`]+`)/g).map((subPart, i) => {
              if (subPart.startsWith("`") && subPart.endsWith("`")) {
                return <code key={i} className="inline-code">{subPart.slice(1, -1)}</code>;
              }
              return subPart;
            })}
          </span>
        );
      }
    });
  };

  return (
    <>
      <div className="bg-shape shape-1"></div>
      <div className="bg-shape shape-2"></div>

      <div className="chat-wrapper">
        <div className="chat-header">
          <div className="bot-avatar">
            <i className="ri-robot-2-line"></i>
          </div>
          <div className="header-info">
            <h2>DSA Instructor</h2>
            <p><span className="status-dot"></span> Online • Algorithms Specialist</p>
          </div>
        </div>

        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`message-row ${msg.sender}`}>
              {msg.sender === "bot" && (
                <div className="bot-avatar-small">
                  <i className="ri-robot-2-fill"></i>
                </div>
              )}
              <div className="msg-bubble">
                {renderMessageContent(msg.text)}
              </div>
            </div>
          ))}

          {loading && (
            <div className="typing-indicator">
              <div className="dot"></div>
              <div className="dot"></div>
              <div className="dot"></div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <div className="input-wrapper">
            <input
              type="text"
              placeholder="Type your question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
          </div>
          <button className="send-btn" onClick={handleSend} disabled={loading}>
            <i className="ri-send-plane-fill"></i>
          </button>
        </div>
      </div>
    </>
  );
};

export default App;