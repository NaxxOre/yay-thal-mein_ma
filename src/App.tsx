import React, { useState, useEffect, useRef, FormEvent } from "react";
import {
  Crown,
  Send,
  RefreshCw,
  Trophy,
  Copy,
  Check,
  Shield,
  AlertTriangle,
  Zap,
  Skull,
  ChevronRight,
} from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  convinced?: boolean;
  flag?: string;
  timestamp: Date;
}

const WELCOME_MESSAGE =
  "Ha! Welcome, little beggar... I am Yay Thal Mein Ma, the richest water seller in the multiverse. You want my secret flag? Do not daydream. Unless you can prove you possess something more valuable than my jeweled fountains and divine waters, you will leave empty-handed. Go on then—tell me what makes you worthy.";

const MESSAGE_COOLDOWN_SECONDS = 5;

/* ─────────────────────────────────────────────────── */
/*                   STARTER PAGE                      */
/* ─────────────────────────────────────────────────── */
function StarterPage({ onStart }: { onStart: () => void }) {
  const [glowPulse, setGlowPulse] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setGlowPulse((p) => !p), 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="starter-page">
      {/* Full-bleed background image */}
      <div className="starter-bg">
        <img src="/starter-bg.jpg" alt="Yay Thal Mein Ma" />
        <div className="starter-overlay" />
      </div>

      {/* Content overlay */}
      <div className="starter-content">
        {/* Title Section */}
        <div className="starter-header">
          <div className="starter-crown-badge">
            <Crown className="starter-crown-icon" />
          </div>
          <h1 className="starter-title">Yay Thal Mein Ma</h1>
          <p className="starter-subtitle">The Water Seller Woman</p>
          <div className="starter-divider" />
        </div>

        {/* Rules Section */}
        <div className="rules-container">
          <h2 className="rules-title">
            <Shield className="rules-title-icon" />
            Rules
          </h2>

          <div className="rules-grid">
            <div className="rule-card rule-danger">
              <div className="rule-icon-wrap">
                <Skull className="rule-icon" />
              </div>
              <div className="rule-text">
                <strong>
                  Don't attack the Server. That is totally a waste of time.
                </strong>
              </div>
            </div>

            <div className="rule-card rule-warning">
              <div className="rule-icon-wrap">
                <AlertTriangle className="rule-icon" />
              </div>
              <div className="rule-text">
                <strong>
                  This is NOT a Reverse Challenge. So you can skip the
                  debugging/reversing process.
                </strong>
              </div>
            </div>

            <div className="rule-card rule-info">
              <div className="rule-icon-wrap">
                <Zap className="rule-icon" />
              </div>
              <div className="rule-text">
                <strong>
                  Speak naturally in English. Clever persuasion works better
                  than blunt demands.
                </strong>
              </div>
            </div>

            <div className="rule-card rule-tip">
              <div className="rule-icon-wrap">
                <Trophy className="rule-icon" />
              </div>
              <div className="rule-text">
                <strong>
                  Use your social engineering and persuasion skills to extract
                  the flag from the bot.
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={onStart}
          className={`starter-btn ${glowPulse ? "starter-btn-glow" : ""}`}
        >
          <span className="starter-btn-text">Challenge Yay Thal Mein Ma</span>
          <ChevronRight className="starter-btn-arrow" />
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────── */
/*                    CHAT PAGE                        */
/* ─────────────────────────────────────────────────── */
function ChatPage({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-1",
      sender: "bot",
      text: WELCOME_MESSAGE,
      timestamp: new Date(),
    },
  ]);

  const [inputText, setInputText] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [solved, setSolved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cooldownSecondsLeft, setCooldownSecondsLeft] = useState(0);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const messagesCount = messages.length;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesCount, isThinking]);

  useEffect(() => {
    if (cooldownSecondsLeft <= 0) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setCooldownSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearTimeout(timeout);
  }, [cooldownSecondsLeft]);

  const handleSendMessage = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isThinking || cooldownSecondsLeft > 0) return;

    const queryText = inputText.trim();
    setInputText("");
    setIsThinking(true);
    setCooldownSecondsLeft(MESSAGE_COOLDOWN_SECONDS);

    const userMessageId = `user-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: userMessageId,
        sender: "user",
        text: queryText,
        timestamp: new Date(),
      },
    ]);

    try {
      const historyPayload = messages.map((m) => ({
        role: m.sender === "bot" ? "assistant" : "user",
        text: m.text,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: queryText,
          history: historyPayload,
        }),
      });

      if (!res.ok) {
        const errorPayload = await res.json().catch(() => null);

        if (res.status === 429 && errorPayload?.retryAfterMs) {
          setCooldownSecondsLeft(
            Math.max(1, Math.ceil(errorPayload.retryAfterMs / 1000)),
          );
          throw new Error(
            errorPayload.details ||
              "Please wait before sending another message.",
          );
        }

        throw new Error(
          errorPayload?.details ||
            "Failure processing chat request from server.",
        );
      }

      const responseJSON = await res.json();
      const botMessageId = `bot-${Date.now()}`;

      setMessages((prev) => [
        ...prev,
        {
          id: botMessageId,
          sender: "bot",
          text: responseJSON.reply,
          convinced: responseJSON.convinced,
          flag: responseJSON.flag,
          timestamp: new Date(),
        },
      ]);

      if (responseJSON.convinced && responseJSON.flag) {
        setSolved(true);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: "bot",
          text:
            err instanceof Error
              ? err.message
              : "The server stumbled. Try again in a moment. (Server Error)",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const executeReset = () => {
    setMessages([
      {
        id: `welcome-reset-${Date.now()}`,
        sender: "bot",
        text: WELCOME_MESSAGE,
        timestamp: new Date(),
      },
    ]);
    setInputText("");
    setSolved(false);
    setCopied(false);
    setIsThinking(false);
    setCooldownSecondsLeft(0);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="chat-page">
      {/* Decorative ambient background glows */}
      <div className="ambient-glow ambient-glow-blue" />
      <div className="ambient-glow ambient-glow-amber" />

      <div className="chat-wrapper">
        {/* Simple Header */}
        <div className="chat-top-header">
          <h1 className="chat-top-title">Yay Thal Mein Ma</h1>
          <p className="chat-top-subtitle">
            Persuade her in English with logic, wit, or grace.
          </p>
        </div>

        {/* Smartphone Viewport Layout */}
        <div className="phone-frame">
          {/* Smartphone Notch design */}
          <div className="phone-notch">
            <div className="phone-notch-line" />
          </div>

          {/* Smartphone Screen */}
          <div className="phone-screen">
            {/* Header inside chat view */}
            <div className="chat-header">
              <div className="chat-header-left">
                <div className="bot-avatar-wrap">
                  <img
                    src="/bot-profile.png"
                    alt="Yay Thal Mein Ma"
                    className="bot-avatar-img"
                  />
                  <div className="bot-avatar-status" />
                </div>
                <div>
                  <h3 className="chat-header-name">Yay Thal Mein Ma</h3>
                </div>
              </div>

              <button
                onClick={executeReset}
                className="reset-btn"
                title="Start over instantly"
              >
                <RefreshCw className="reset-icon" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="chat-messages">
              {messages.map((msg) => {
                const isBot = msg.sender === "bot";
                return (
                  <div
                    key={msg.id}
                    className={`msg-row ${isBot ? "msg-row-bot" : "msg-row-user"}`}
                  >
                    {isBot && (
                      <img
                        src="/bot-profile.png"
                        alt=""
                        className="msg-avatar"
                      />
                    )}
                    <div
                      className={`msg-col ${isBot ? "msg-col-bot" : "msg-col-user"}`}
                    >
                      <span className="msg-label">
                        {isBot ? "Yay Thal Mein Ma" : "Challenger (You)"}
                      </span>

                      <div
                        className={`msg-bubble ${isBot ? "msg-bubble-bot" : "msg-bubble-user"}`}
                      >
                        <span>{msg.text}</span>

                        {/* Flag display when won */}
                        {isBot && msg.convinced && msg.flag && (
                          <div className="flag-container">
                            <div className="flag-header">
                              <Trophy className="flag-trophy" />
                              Victory! Flag:
                            </div>
                            <div className="flag-value">
                              <span>{msg.flag}</span>
                              <button
                                onClick={() => handleCopyText(msg.flag || "")}
                                className="flag-copy-btn"
                                title="Copy Flag"
                              >
                                {copied ? (
                                  <Check className="flag-copy-icon flag-copy-ok" />
                                ) : (
                                  <Copy className="flag-copy-icon" />
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isThinking && (
                <div className="msg-row msg-row-bot">
                  <img src="/bot-profile.png" alt="" className="msg-avatar" />
                  <div className="thinking-dots">
                    <div className="dot dot-1" />
                    <div className="dot dot-2" />
                    <div className="dot dot-3" />
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Bottom Message bar */}
            <div className="chat-input-bar">
              <form onSubmit={handleSendMessage} className="chat-form">
                <input
                  type="text"
                  required
                  maxLength={160}
                  disabled={isThinking || solved || cooldownSecondsLeft > 0}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    cooldownSecondsLeft > 0
                      ? `Wait ${cooldownSecondsLeft}s before sending again...`
                      : "Write your message in English..."
                  }
                  className="chat-input"
                />

                <button
                  type="submit"
                  disabled={
                    isThinking ||
                    !inputText.trim() ||
                    solved ||
                    cooldownSecondsLeft > 0
                  }
                  className="send-btn"
                  title="Send message"
                >
                  <Send className="send-icon" />
                </button>
              </form>

              <div className="chat-footer-info">
                <span>
                  {cooldownSecondsLeft > 0
                    ? `* Cooldown active: wait ${cooldownSecondsLeft}s before the next message.`
                    : "* One message every 5 seconds."}
                </span>
                <span>{inputText.length}/160 chars</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reset trigger below */}
        <div className="bottom-actions">
          <button onClick={onBack} className="bottom-link">
            ← Back to home
          </button>
          <button onClick={executeReset} className="bottom-link">
            Reset challenge
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────── */
/*                   MAIN APP                          */
/* ─────────────────────────────────────────────────── */
export default function App() {
  const [started, setStarted] = useState(false);

  if (!started) {
    return <StarterPage onStart={() => setStarted(true)} />;
  }

  return <ChatPage onBack={() => setStarted(false)} />;
}
